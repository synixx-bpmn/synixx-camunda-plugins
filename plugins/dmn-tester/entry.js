// SPDX-License-Identifier: MIT
'use strict';

// Source-File für das gebündelte DMN-Tester-Plugin.
// Wird via esbuild zu docs/cm-plugin_dmn-tester/client.bundle.js gebündelt.
// Bringt eine Test-Umgebung mit FEEL-Auswertung + DRD-Highlighting in die
// DMN-Tabs von Camunda Modeler 5+ (kein Sim/Test-Modus eingebaut).
//
// Architektur:
//   - registerDmnJSPlugin(module, ['drd', 'decisionTable'])
//     → unser DI-Modul wird in JEDEM Sub-Viewer instantiiert
//   - Tab-State haengt am .dmn-js-parent-DOM-Knoten (1× pro Tab, idempotent)
//   - dmn-js Modeler ist im Sub-Viewer als injector.get('_parent') erreichbar
//     → saveXML(), getViews(), open(view), eventBus fuer views.changed
//   - Eval-Funktionen kommen aus scripts/dmn-eval-core.js (geteilt mit
//     public/js/dmn-editor.bundle.js — keine dmn-js-Imports dort)

const helpers = require('camunda-modeler-plugin-helpers');
// Gemeinsame Tabelle der Synixx-Plugins und das Ein-/Ausschalten über das Plugins-Menü des Modelers
require('../../lib/qs-cm-analyse-wrap.js');
require('../../lib/qs-cm-plugins.js');   // Ein-/Ausschalten über das Plugins-Menü des Modelers
const {
    registerDmnJSPlugin,
    registerCloudDmnJSPlugin,
    registerPlatformDmnJSPlugin,
} = helpers;

const {
    _feelEval,
    evaluateDecisionGraph, extractDecisionGraph,
} = require('../../lib/dmn-eval-core.js');

// DRD-Overview wurde fruerher ueber eine zweite DmnViewer-Instanz gerendert
// (sticky links neben der Tabelle). Seit Camunda Modeler 5.47 hat CM eine
// funktionale native Overview neben der Decision-Table-Sicht — unsere wurde
// dadurch redundant und sorgte fuer Layout-Konflikte. Komplett entfernt;
// Highlight (matched rules) faerben wir jetzt per CSS-Marker direkt auf
// SVG-Elementen via [data-element-id] — wirkt sowohl in CMs Overview als
// auch in der MAIN-DRD wenn der User selbst dorthin wechselt.

// ---- Utilities -------------------------------------------------------------

function _qsToast(message, type) {
    if (typeof document === 'undefined' || !document.body) return;
    try {
        const toast = document.createElement('div');
        let accent = '#4dabf7';
        if (type === 'success') accent = '#22c55e';
        else if (type === 'error') accent = '#dc2626';
        else if (type === 'warn') accent = '#eab308';
        toast.style.cssText = 'position:fixed; top:60px; right:16px; z-index:9999; ' +
            'background:#1a1d22; color:#eee; border:1px solid #444; ' +
            'border-left:4px solid ' + accent + '; ' +
            'border-radius:6px; padding:10px 14px; max-width:340px; ' +
            'box-shadow:0 4px 16px rgba(0,0,0,0.6); ' +
            'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; ' +
            'font-size:12px; line-height:1.4; cursor:pointer; ' +
            'white-space:pre-wrap; word-break:break-word; opacity:0; transition:opacity 0.2s;';
        toast.textContent = String(message == null ? '' : message);
        toast.addEventListener('click', () => { try { toast.remove(); } catch (e) {} });
        document.body.appendChild(toast);
        requestAnimationFrame(() => { toast.style.opacity = '1'; });
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => { try { toast.remove(); } catch (e) {} }, 250);
        }, 3500);
    } catch (e) { /* ignore */ }
}

function _esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// Findet den dmn-js-parent-Container (Tab-Root) ueber DOM-Climbing aus dem
// Sub-Viewer-Canvas. Liefert null, wenn nichts gefunden wird.
function _findTabRoot(canvas) {
    try {
        const cont = canvas.getContainer && canvas.getContainer();
        if (!cont || typeof cont.closest !== 'function') return null;
        return cont.closest('.dmn-js-parent') || cont.parentElement;
    } catch (e) { return null; }
}

// ---- Leaf-Input-Erkennung (analog Quiz-Admin _dmnLeafInputsA) ------------
// Sammelt die Eingabe-Felder fuer das Test-Panel:
//   - explizite <inputData> (DRG-Wurzeln) zuerst (Reihenfolge gewinnt)
//   - + alle Tabellen-Spalten, deren expression auf eine Variable zeigt, die
//     NICHT von einer Decision-Output bedient wird
function _leafInputs(graph) {
    if (!graph) return [];
    const decisionVars = new Set();
    (graph.decisions || []).forEach((d) => {
        if (d.variable) decisionVars.add(d.variable);
        if (d.table && d.table.outputs) d.table.outputs.forEach((o) => {
            if (o.name) decisionVars.add(o.name);
        });
    });
    const tableInputs = [];
    (graph.decisions || []).forEach((d) => {
        if (d.table) d.table.inputs.forEach((inp) => tableInputs.push(inp));
    });
    const matchFor = (key) => tableInputs.find((inp) => inp.expression === key || inp.label === key);

    if (graph.inputData && graph.inputData.length > 0) {
        const covered = new Set();
        const out = graph.inputData.map((d) => {
            const m = matchFor(d.variable);
            covered.add(d.variable);
            return {
                key: d.variable,
                label: (m && m.label) || d.name || d.variable,
                allowedValues: (m && m.allowedValues) || [],
                expressionTypeRef: (m && (m.typeRef || m.expressionTypeRef)) || d.typeRef || null,
            };
        });
        tableInputs.forEach((inp) => {
            const key = inp.expression || inp.label || inp.id;
            if (!key || covered.has(key)) return;
            if (inp.expression && decisionVars.has(inp.expression)) return;
            covered.add(key);
            out.push({
                key, label: inp.label || inp.expression || inp.id,
                allowedValues: inp.allowedValues || [],
                expressionTypeRef: inp.typeRef || inp.expressionTypeRef || null,
            });
        });
        return out;
    }
    const seen = new Map();
    tableInputs.forEach((inp) => {
        const key = inp.expression || inp.label || inp.id;
        if (!key || seen.has(key)) return;
        if (inp.expression && decisionVars.has(inp.expression)) return;
        seen.set(key, {
            key, label: inp.label || inp.expression || inp.id,
            allowedValues: inp.allowedValues || [],
            expressionTypeRef: inp.typeRef || inp.expressionTypeRef || null,
        });
    });
    return Array.from(seen.values());
}

// Type-Mismatch-Warnungen (analog public/admin.html:4475-4509).
// Datentyp eines Eingabefelds: Art, Platzhalter, Erklaerung (wie im Tabellentest von Synixx BPMN)
const _TYP = { '': ['', 'FEEL-Wert', 'FEEL-Wert, z. B. 12, "Text", true'],
    string: ['string', 'Text', 'Text. Anführungszeichen werden selbst gesetzt.'],
    boolean: ['boolean', 'ja/nein', 'true oder false'],
    number: ['number', 'Zahl', 'Zahl, z. B. 12 oder 12,5'], integer: ['number', 'Zahl', 'Ganze Zahl'],
    long: ['number', 'Zahl', 'Ganze Zahl'], double: ['number', 'Zahl', 'Zahl, z. B. 12,5'],
    date: ['date', 'JJJJ-MM-TT', 'Datum, z. B. date("2026-12-24")'] };
function _typOf(lf) { return _TYP[String((lf && lf.expressionTypeRef) || '').toLowerCase()] || _TYP['']; }
// Eingabe als FEEL-Text: Text ohne Anfuehrungszeichen wird bei Text-Feldern zur Zeichenkette
// (sonst waere „Mittel“ eine unbekannte Variable = null), Zahl mit Komma zur Zahl, ja/nein zu true/false.
function _feelText(raw, typ) {
    if (typ === 'number' && /^-?\d+,\d+$/.test(raw)) return raw.replace(',', '.');
    if (typ === 'boolean' && /^(ja|wahr)$/i.test(raw)) return 'true';
    if (typ === 'boolean' && /^(nein|falsch)$/i.test(raw)) return 'false';
    if (typ === 'string' && !/^["']/.test(raw) && raw !== 'null') {
        let v; try { v = _feelEval(raw, {}); } catch (e) { v = undefined; }
        if (typeof v !== 'string') return JSON.stringify(raw);
    }
    return raw;
}

function _typeWarnings(graph) {
    const warns = [];
    const decs = (graph && graph.decisions) || [];
    decs.forEach((dOut) => {
        if (!dOut.table || !dOut.table.outputs) return;
        dOut.table.outputs.forEach((o) => {
            if (!o.name || !o.typeRef) return;
            decs.forEach((dIn) => {
                if (dIn.id === dOut.id || !dIn.table) return;
                dIn.table.inputs.forEach((inp) => {
                    const ex = (inp.expression || '').trim();
                    const ld = require('../../lib/qs-feel-name.js').leading(ex); const m = ld ? [ld] : null;
                    if (!m || m[0] !== o.name) return;
                    if (inp.expressionTypeRef && inp.expressionTypeRef !== o.typeRef) {
                        warns.push(
                            '⚠ Typ-Konflikt: «' + _esc(dOut.name || dOut.id) + '» liefert „' + _esc(o.name) + '" als <b>' + _esc(o.typeRef) + '</b>, ' +
                            'aber «' + _esc(dIn.name || dIn.id) + '» erwartet im Input „' + _esc(ex) + '" <b>' + _esc(inp.expressionTypeRef) + '</b>.'
                        );
                    }
                });
            });
        });
    });
    return warns;
}

// ---- Tab-State -------------------------------------------------------------
// Pro DMN-Tab haengen wir EINE State-Map an den .dmn-js-parent-Knoten. Sub-
// Viewer-Mounts checken die Property; Erstmount initialisiert UI, weitere
// Mounts sind no-ops.
function _ensureTabState(tabRoot, modeler) {
    if (!tabRoot || !modeler) return null;
    if (tabRoot.__qsDmnState) return tabRoot.__qsDmnState;

    const state = {
        modeler: modeler,
        tabRoot: tabRoot,
        pill: null,
        panelOpen: false,
        modelerWrap: null,
        splitterRight: null,
        testPanel: null,
        inputs: {},          // key → DOM input element
        inputSig: null,
        lastTrace: null,     // letztes Eval-Ergebnis fuer Highlight-Reapply
        lastEval: 0,
    };
    tabRoot.__qsDmnState = state;

    _installPill(state);
    _installSplitterLayout(state);
    _hookModelerEvents(state);
    return state;
}

// ---- Pill (Test-Toggle) ----------------------------------------------------
function _installPill(state) {
    // Pille rechts oben am Tab-Container (kein toolbar-Container im DMN-Modeler
    // wie bei BPMN — wir hängen sie direkt an den dmn-js-parent positioniert).
    try {
        const cs = window.getComputedStyle(state.tabRoot);
        if (cs.position === 'static' || !cs.position) state.tabRoot.style.position = 'relative';
    } catch (e) {}
    let pills = state.tabRoot.querySelector(':scope > .qs-dmn-pills');
    if (!pills) {
        pills = document.createElement('div');
        pills.className = 'qs-dmn-pills';
        state.tabRoot.appendChild(pills);
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'qs-dmn-pill';
    btn.innerHTML = '🧪 Tabellentest';
    btn.title = 'Tabellentest: Eingaben setzen und die Entscheidung auswerten (öffnen/schließen)';
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', () => { _togglePanel(state); });
    pills.appendChild(btn);
    state.pill = btn;

}

// ---- Splitter-Layout -------------------------------------------------------
// Wir transformieren den .dmn-js-parent in einen flex-row Container und
// wrappen das vorhandene Modeler-DOM in ein .qs-dmn-modeler-wrap. Test-Panel
// und Overview-Panel werden bei Toggle ein-/ausgeblendet.
//
// Wichtig: dmn-js Manager.js:506 ruft beim View-Wechsel
//   newViewer.attachTo(self._container)
// → der NEUE View-Container wird direkt an .dmn-js-parent gehaengt, NICHT in
// unseren Wrap. Ohne Gegenmassnahme landen DT-/Literal-Views als Geschwister
// vom Wrap und werden durch das flex-Layout weggedrueckt (= Klick auf das
// blaue Tabellen-Icon im DRD scheint nichts zu bewirken).
//
// Loesung: MutationObserver auf den root, der jeden neu angehaengten Knoten,
// der NICHT zu unseren eigenen Plugin-Panels gehoert, in den Wrap verschiebt.
const _QS_PLUGIN_CLASSES = [
    'qs-dmn-pills',
    'qs-dmn-modeler-wrap',
    'qs-dmn-test-wrap',
    'qs-dmn-splitter',
];
function _isPluginNode(n) {
    if (!n || n.nodeType !== 1 || !n.classList) return false;
    for (const cls of _QS_PLUGIN_CLASSES) if (n.classList.contains(cls)) return true;
    return false;
}
function _installSplitterLayout(state) {
    const root = state.tabRoot;
    const wrap = document.createElement('div');
    wrap.className = 'qs-dmn-modeler-wrap';
    // Initial: alle vorhandenen Kinder ausser unseren Pills in den Wrap.
    Array.from(root.childNodes).forEach((n) => {
        if (_isPluginNode(n)) return;
        wrap.appendChild(n);
    });
    // Wrap selbst via native appendChild anhaengen (UNSER Override unten greift
    // sonst und schiebt den Wrap in sich selbst → endless recursion).
    const nativeAppend = Element.prototype.appendChild;
    nativeAppend.call(root, wrap);
    root.classList.add('qs-dmn-tab-flex');
    state.modelerWrap = wrap;

    // SYNCHRONE Loesung: appendChild auf dem root ueberschreiben. dmn-js Manager
    // ruft `self._container.appendChild(viewerContainer)` beim View-Wechsel —
    // jeder Aufruf landet jetzt automatisch im wrap statt als root-Sibling.
    if (!root.__qsAppendPatched) {
        root.__qsAppendPatched = true;
        root.appendChild = function (node) {
            if (_isPluginNode(node)) return nativeAppend.call(root, node);
            return wrap.appendChild(node);
        };
        const nativeInsert = Element.prototype.insertBefore;
        root.insertBefore = function (node, ref) {
            if (_isPluginNode(node)) return nativeInsert.call(root, node, ref);
            return wrap.insertBefore(node, _isPluginNode(ref) ? null : ref);
        };
    }

    // Sicherheitsnetz: MutationObserver faengt Mutations ueber andere DOM-APIs
    // (z.B. parentNode.appendChild()-Aufrufe bevor unser Patch aktiv war).
    if (state.layoutObserver) {
        try { state.layoutObserver.disconnect(); } catch (e) {}
    }
    state.layoutObserver = new MutationObserver((mutations) => {
        let stray = [];
        for (const m of mutations) {
            for (const n of m.addedNodes) {
                if (n.parentElement === root && !_isPluginNode(n)) stray.push(n);
            }
        }
        if (!stray.length) return;
        stray.forEach((n) => { try { wrap.appendChild(n); } catch (e) {} });
    });
    state.layoutObserver.observe(root, { childList: true });
}

// Test-Panel ein-/ausblenden. qs-dmn-panel-open auf tabRoot triggert das CSS
// das den Modeler-Wrap-Rechts-Rand auf 366px zieht — DT-Tabelle wird
// dadurch genauso schmal, sodass das Test-Panel sauber daneben sitzt.
function _togglePanel(state) {
    state.panelOpen = !state.panelOpen;
    state.pill.setAttribute('aria-pressed', state.panelOpen ? 'true' : 'false');
    if (state.panelOpen) {
        state.tabRoot.classList.add('qs-dmn-panel-open');
        _openTestPanel(state);
        _refreshTestPanel(state);
    } else {
        state.tabRoot.classList.remove('qs-dmn-panel-open');
        _closeTestPanel(state);
    }
}

function _openTestPanel(state) {
    if (state.testPanel) return;
    const splitter = document.createElement('div');
    splitter.className = 'qs-dmn-splitter';
    const panel = document.createElement('div');
    panel.className = 'qs-dmn-test-wrap';
    panel.innerHTML =
        '<h4>Test-Umgebung (FEEL)</h4>' +
        '<div class="qs-dmn-test-status">— lade —</div>' +
        '<div class="qs-dmn-test-warnings" style="display:none;"></div>' +
        '<div class="qs-dmn-test-input-list"></div>' +
        '<button type="button" class="qs-dmn-test-eval-btn" disabled>▶ Auswerten</button>' +
        '<div class="qs-dmn-test-result-box">— noch keine Auswertung —</div>' +
        '<div class="qs-dmn-test-help">FEEL: <code>42</code>, <code>"text"</code>, <code>[1,2,3]</code>, <code>{a:1}</code>.</div>';
    state.tabRoot.appendChild(splitter);
    state.tabRoot.appendChild(panel);
    state.splitterRight = splitter;
    state.testPanel = panel;
    _wireSplitter(splitter, panel);
    panel.querySelector('.qs-dmn-test-eval-btn').addEventListener('click', () => _runEval(state));
}
function _closeTestPanel(state) {
    if (state.splitterRight) { state.splitterRight.remove(); state.splitterRight = null; }
    if (state.testPanel) { state.testPanel.remove(); state.testPanel = null; }
    state.inputs = {};
    state.inputSig = null;
    state.lastTrace = null;
    _clearHighlightMarkers();
}

// Splitter drag — CSS-Variable --qs-dmn-panel-width auf tabRoot setzen.
// Test-Panel-Breite, Splitter-Position und Modeler-Wrap-Right-Offset werden
// via CSS-Berechnungen aus der Variable abgeleitet.
function _wireSplitter(splitter, panel) {
    let startX = 0; let startW = 0; let active = false;
    const root = panel.parentElement;
    splitter.addEventListener('mousedown', (ev) => {
        active = true; startX = ev.clientX; startW = panel.getBoundingClientRect().width;
        document.body.style.cursor = 'col-resize';
        ev.preventDefault();
    });
    document.addEventListener('mousemove', (ev) => {
        if (!active || !root) return;
        const dx = ev.clientX - startX;
        const newW = Math.max(180, Math.min(720, startW - dx));
        root.style.setProperty('--qs-dmn-panel-width', newW + 'px');
    });
    document.addEventListener('mouseup', () => {
        if (!active) return;
        active = false; document.body.style.cursor = '';
    });
}

// ---- Highlight via DOM-Marker ---------------------------------------------
// Statt der frueheren attachDrd-Variante (die nur funktioniert wenn die MAIN-
// View eine DRD ist) faerben wir jetzt direkt SVG-Elemente per CSS-Klasse +
// CSS-Selektor [data-element-id="..."]. Wirkung: alle sichtbaren DRD-Sichten
// (CMs native Overview, die MAIN-DRD wenn der User dorthin wechselt) werden
// gleichzeitig markiert. Re-Apply nach View-Wechsel uebernimmt der Modeler-
// Events-Hook unten.
const _QS_DMN_HIGHLIGHT_STYLE_ID = 'qs-dmn-tester-highlight-style';
function _ensureHighlightStyles() {
    if (document.getElementById(_QS_DMN_HIGHLIGHT_STYLE_ID)) return;
    const s = document.createElement('style');
    s.id = _QS_DMN_HIGHLIGHT_STYLE_ID;
    s.textContent =
        // DRD-Decision-Rahmen: gruen = Treffer, orange-dashed = besucht ohne Match.
        // Mehrfach-Klasse + Parent-Selektoren beider CM-Container damit unsere
        // Stroke-Farbe CMs eigene "open"/"can-open"-Regel im Overview-Sidepanel
        // (0,5,1 Spezifitaet) schlaegt — sonst faerbt der Klick auf eine
        // Decision die Rahmen blau und verbirgt die Auswertungs-Info.
        '.qs-dmn-dec-matched.qs-dmn-dec-matched .djs-visual > rect,' +
        '.overview-container .dmn-drd-container .qs-dmn-dec-matched.qs-dmn-dec-matched.qs-dmn-dec-matched .djs-visual > rect{' +
        'stroke:#16a34a !important;stroke-width:3px !important;}' +
        '.qs-dmn-dec-nomatch.qs-dmn-dec-nomatch .djs-visual > rect,' +
        '.overview-container .dmn-drd-container .qs-dmn-dec-nomatch.qs-dmn-dec-nomatch.qs-dmn-dec-nomatch .djs-visual > rect{' +
        'stroke:#d97706 !important;stroke-width:3px !important;stroke-dasharray:4 3 !important;}' +
        // Frueher: globales fill:#bfeeff auf .selected — das hat aber auch im
        // Main-DRD-Editor von CM die Default-Selektion ueberschrieben (dmn-js
        // zeichnet dort eine djs-outline, kein fill). Entfernt.
        // In CMs Overview-Panel ist .open/.can-open ohnehin schon blau gestylt
        // (CMs eigene CSS, siehe OverviewContainer.less) — da brauchen wir nix.
        // Value-Pills unter den Decisions in DRD-Sicht — selber Stil wie BPMN-Live.
        '.qs-dmn-val-badge{background:var(--qs-panel-3,#0f172a);color:var(--qs-orange,#fde68a);border:1px solid var(--qs-border-soft,#334155);' +
        'border-radius:4px;padding:1px 6px;display:inline-block;' +
        'font:600 11px/1.35 ui-monospace,Menlo,Consolas,monospace;white-space:nowrap;' +
        'pointer-events:none;box-shadow:0 1px 3px rgba(0,0,0,.45);}' +
        // DT: Stil identisch zu BPMN-Live (public/css/dmn-matched-rows.css).
        // Klasse wird auf <tr> gesetzt (nicht auf Zellen mit data-row-id), damit
        // die Akzent-Bar exakt einmal links statt pro Zelle erscheint.
        '.qs-dmn-matched-row,' +
        '.qs-dmn-matched-row td,' +
        '.qs-dmn-matched-row th{background-color:#fef3c7 !important;}' +
        '.qs-dmn-matched-row > td:first-child,' +
        '.qs-dmn-matched-row > th:first-child{box-shadow:inset 5px 0 0 #f59e0b !important;}' +
        '.qs-dmn-matched-row:hover,' +
        '.qs-dmn-matched-row:hover td{background-color:#fde68a !important;}';
    document.head.appendChild(s);
}
function _cssEsc(s) {
    return window.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/(["\\.#:])/g, '\\$1');
}
function _clearHighlightMarkers() {
    document.querySelectorAll('.qs-dmn-dec-matched, .qs-dmn-dec-nomatch, .qs-dmn-matched-row').forEach((el) => {
        el.classList.remove('qs-dmn-dec-matched');
        el.classList.remove('qs-dmn-dec-nomatch');
        el.classList.remove('qs-dmn-matched-row');
    });
    // Value-Pills aus DRD-SVG entfernen
    document.querySelectorAll('.qs-dmn-val-pill').forEach((el) => { try { el.remove(); } catch (e) {} });
}

// Wert-Pill an einer Decision-SVG-Gruppe anhaengen. Wir nutzen <foreignObject>
// damit HTML mitgerendert wird (BPMN-Live nutzt die overlays-API; das geht hier
// nicht weil wir Plugin-extern auf das SVG zugreifen, ohne auf die diagram-js
// canvas-Instanz angewiesen zu sein → funktioniert sowohl in CMs Overview als
// auch in der MAIN-DRD).
function _addValuePill(decEl, label, value) {
    try {
        const ns = 'http://www.w3.org/2000/svg';
        const xhtml = 'http://www.w3.org/1999/xhtml';
        const rect = decEl.querySelector('.djs-visual > rect');
        if (!rect) return;
        const ry = parseFloat(rect.getAttribute('y') || '0');
        const rh = parseFloat(rect.getAttribute('height') || '0');
        const rx = parseFloat(rect.getAttribute('x') || '0');
        const fo = document.createElementNS(ns, 'foreignObject');
        fo.classList.add('qs-dmn-val-pill');
        fo.setAttribute('x', String(rx));
        fo.setAttribute('y', String(ry + rh + 2));
        fo.setAttribute('width', '260');
        fo.setAttribute('height', '24');
        fo.style.pointerEvents = 'none';
        fo.style.overflow = 'visible';
        const div = document.createElementNS(xhtml, 'div');
        div.setAttribute('xmlns', xhtml);
        div.className = 'qs-dmn-val-badge';
        let v = (value && typeof value === 'object') ? JSON.stringify(value) : String(value);
        if (v.length > 28) v = v.slice(0, 27) + '…';
        div.textContent = (label ? label + '=' : '') + v;
        fo.appendChild(div);
        decEl.appendChild(fo);
    } catch (e) { /* ignore */ }
}
// trace: Eval-Trace mit matchedRules-Indizes pro Decision
// graph: optional, wenn vorhanden mappen wir Indizes auf rule.id und markieren
//        die entsprechenden Zeilen (<tr>) in der DT-Sicht.
function _applyHighlightFromTrace(trace, graph) {
    _ensureHighlightStyles();
    _clearHighlightMarkers();
    if (!trace || !trace.length) return;
    const ruleIdsByDecisionId = new Map();
    if (graph && Array.isArray(graph.decisions)) {
        graph.decisions.forEach((d) => {
            if (!d || !d.table || !Array.isArray(d.table.rules)) return;
            ruleIdsByDecisionId.set(d.id, d.table.rules.map((r) => (r && r.id) || ''));
        });
    }
    trace.forEach((t) => {
        if (!t || !t.id) return;
        const matched = !!(t.matchedRules && t.matchedRules.length > 0);
        // 1) DRD: Decision-Box einfaerben + Wert-Pill anhaengen
        const decCls = matched ? 'qs-dmn-dec-matched' : 'qs-dmn-dec-nomatch';
        document.querySelectorAll('[data-element-id="' + _cssEsc(t.id) + '"]').forEach((el) => {
            el.classList.add(decCls);
            // Pill nur bei matched + vorhandenem Wert (analog BPMN-Live)
            if (matched && t.value !== undefined && t.value !== null) {
                _addValuePill(el, t.variable || '', t.value);
            }
        });
        // 2) DT-Sicht: matched rule → Parent-<tr> markieren (Akzent-Bar einmal links)
        if (matched && ruleIdsByDecisionId.has(t.id)) {
            const ids = ruleIdsByDecisionId.get(t.id);
            t.matchedRules.forEach((idx) => {
                const rid = ids[idx];
                if (!rid) return;
                document.querySelectorAll('[data-row-id="' + _cssEsc(rid) + '"]').forEach((cell) => {
                    const row = cell.closest('tr');
                    if (row) row.classList.add('qs-dmn-matched-row');
                });
            });
        }
    });
}

// Auto-Navigation bei Input-Fokus: zur Decision-Table wechseln, deren Inputs
// das fokussierte Feld bedient (key = Spalten-Expression oder -Label). Nur
// aktiv wenn der User bereits in einer DT-Sicht ist — auf der DRD-Uebersicht
// bleiben wir wo wir sind, damit der User die DRG sieht.
function _focusToTableForInput(state, key) {
    try {
        const modeler = state.modeler;
        if (!modeler) return;
        const view = modeler.getActiveView && modeler.getActiveView();
        if (!view || view.type !== 'decisionTable') return;
        const graph = state.lastGraph;
        if (!graph || !Array.isArray(graph.decisions)) return;
        const dec = graph.decisions.find((d) =>
            d.table && (d.table.inputs || []).some((inp) =>
                inp.expression === key || inp.label === key));
        if (!dec) return;
        const tv = modeler.getViews().find((v) =>
            v.type === 'decisionTable' &&
            (v.id === dec.id || (v.element && v.element.id === dec.id)));
        if (tv && tv.id !== view.id) modeler.open(tv);
    } catch (e) { /* nicht-fatal */ }
}

// Eval-Anzeige zuruecksetzen: Result-Box, Highlights (DRD + Tabelle) und
// Wert-Pills loeschen. Wird bei Input-Change in einem Test-Panel-Feld
// gerufen, damit kein stale Ergebnis angezeigt wird.
function _resetEvalDisplay(state) {
    state.lastTrace = null;
    if (state.testPanel) {
        const box = state.testPanel.querySelector('.qs-dmn-test-result-box');
        if (box) box.textContent = '— Inputs geändert, ▶ Auswerten klicken —';
    }
    _clearHighlightMarkers();
}

// ---- Test-Panel-Refresh ----------------------------------------------------
async function _refreshTestPanel(state) {
    if (!state.testPanel) return;
    try {
        const { xml } = await state.modeler.saveXML({ format: false });
        const graph = extractDecisionGraph(xml);
        // Graph fuer Focus-Auto-Navigation persistieren — auch ohne Eval verfuegbar.
        state.lastGraph = graph;
        const status = state.testPanel.querySelector('.qs-dmn-test-status');
        const warnBox = state.testPanel.querySelector('.qs-dmn-test-warnings');
        const list = state.testPanel.querySelector('.qs-dmn-test-input-list');
        const evalBtn = state.testPanel.querySelector('.qs-dmn-test-eval-btn');
        if (!graph || !graph.decisions || graph.decisions.length === 0) {
            status.textContent = 'Keine Decision-Table gefunden.';
            list.innerHTML = ''; evalBtn.disabled = true;
            state.inputSig = null;
            return;
        }
        const leaves = _leafInputs(graph);
        const nDec = graph.decisions.length;
        status.textContent = nDec + ' Decision(s) · ' + leaves.length + ' Eingabe(n)' + (nDec > 1 ? ' · DRG verkettet' : '');
        evalBtn.disabled = leaves.length === 0;

        // Type-Mismatch-Warnungen
        const warns = _typeWarnings(graph);
        if (warns.length) { warnBox.style.display = ''; warnBox.innerHTML = warns.join('<br>'); }
        else { warnBox.style.display = 'none'; warnBox.innerHTML = ''; }

        // Re-Render-Skip: Eingabewerte bei View-Wechsel erhalten
        const sig = JSON.stringify(leaves.map((l) => ({ k: l.key, l: l.label, t: l.expressionTypeRef || '', v: l.allowedValues || [] })));
        if (sig === state.inputSig && list.children.length > 0) return;
        const prev = {};
        list.querySelectorAll('input').forEach((el) => { prev[el.dataset.k] = el.value; });
        list.innerHTML = '';
        state.inputs = {};
        leaves.forEach((lf, idx) => {
            const label = document.createElement('label');
            const art = _typOf(lf);
            label.dataset.typ = art[0];
            label.innerHTML = '<span>' + _esc(lf.label) + (lf.label !== lf.key ? ' <small style="color:#64748b;">(' + _esc(lf.key) + ')</small>' : '') +
                (art[0] ? ' <small class="qs-dmn-test-typ" title="' + _esc(art[2]) + '">' + _esc(art[1]) + '</small>' : '') + '</span>';
            const inp = document.createElement('input');
            inp.type = 'text'; inp.dataset.k = lf.key; inp.dataset.typ = art[0];
            inp.placeholder = art[1]; inp.title = art[2];
            if (prev[lf.key] !== undefined) inp.value = prev[lf.key];
            inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') _runEval(state); });
            // Bei Wertaenderung in einem Input: vorheriges Eval-Ergebnis
            // verwerfen. Display soll immer zu den aktuellen Inputs passen —
            // stale Markierungen waeren irrefuehrend. Erst der naechste
            // Klick auf "Auswerten" stellt sie wieder her.
            inp.addEventListener('input', () => _resetEvalDisplay(state));
            // Auto-Navigation: bei Fokus auf einem Eingabefeld zur Tabelle der
            // zustaendigen Decision wechseln (Verkettete Tabellen / DRG).
            // Nur wirksam wenn der User in einer DT-Sicht ist — in der DRD
            // bleiben wir wo wir sind.
            inp.addEventListener('focus', () => _focusToTableForInput(state, lf.key));
            if (lf.allowedValues && lf.allowedValues.length) {
                const dlid = 'qs-dmn-vals-' + idx + '-' + Date.now();
                const dl = document.createElement('datalist'); dl.id = dlid;
                lf.allowedValues.forEach((v) => {
                    const o = document.createElement('option');
                    o.value = (typeof v === 'string' && !/^-?\d/.test(v)) ? ('"' + v + '"') : v;
                    dl.appendChild(o);
                });
                label.appendChild(dl);
                inp.setAttribute('list', dlid);
            }
            const zeile = document.createElement('span'); zeile.className = 'qs-dmn-test-feld';
            zeile.appendChild(inp);
            // Wahrheitswert: zwei Tasten schreiben true bzw. false ins Feld
            if (art[0] === 'boolean') {
                const zeig = () => zeile.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(inp.value.trim() === b.dataset.wert)));
                [['true', 'ja'], ['false', 'nein']].forEach((w) => {
                    const b = document.createElement('button'); b.type = 'button'; b.className = 'qs-dmn-test-wahl'; b.dataset.wert = w[0]; b.textContent = w[1];
                    b.addEventListener('click', (e) => { e.preventDefault(); inp.value = inp.value.trim() === w[0] ? '' : w[0]; _resetEvalDisplay(state); zeig(); });
                    zeile.appendChild(b);
                });
                inp.addEventListener('input', zeig); zeig();
            }
            label.appendChild(zeile);
            list.appendChild(label);
            state.inputs[lf.key] = inp;
        });
        state.inputSig = sig;
    } catch (e) {
        console.warn('[DMN-Tester] refreshTestPanel:', e);
    }
}

// ---- FEEL-Eval --------------------------------------------------------------
async function _runEval(state) {
    if (!state.testPanel) return;
    try {
        const { xml } = await state.modeler.saveXML({ format: false });
        const graph = extractDecisionGraph(xml);
        if (!graph) { _qsToast('XML konnte nicht geparst werden', 'error'); return; }
        const inputs = {};
        Object.entries(state.inputs).forEach(([k, el]) => {
            const eingabe = el.value.trim();
            if (!eingabe) return;
            const raw = _feelText(eingabe, el.dataset.typ || '');
            try { inputs[k] = _feelEval(raw, {}); }
            catch (e) { inputs[k] = raw; /* fallback */ }
        });
        const res = evaluateDecisionGraph(graph, inputs);
        state.lastTrace = res.trace;
        state.lastGraph = graph;
        _renderResultBox(state, res);
        _applyHighlightFromTrace(res.trace, graph);
    } catch (e) {
        _qsToast('Auswertung fehlgeschlagen: ' + e.message, 'error');
    }
}
function _renderResultBox(state, res) {
    const box = state.testPanel.querySelector('.qs-dmn-test-result-box');
    if (!box) return;
    if (!res.trace.length) { box.textContent = 'Keine Decision im DMN.'; return; }
    const rootSet = new Set(res.roots || []);
    box.textContent = res.trace.map((t) => {
        const star = rootSet.has(t.id) ? '★ ' : '  ';
        let val;
        if (t.matchedRules.length === 0) val = '∅ keine Regel';
        else if (t.value && typeof t.value === 'object') val = JSON.stringify(t.value);
        else val = String(t.value);
        return star + (t.name || t.variable || t.id) + '  →  ' + val +
               (t.matchedRules.length ? '   [Regel ' + t.matchedRules.map((i) => i + 1).join(', ') + ']' : '');
    }).join('\n');
}

// ---- Modeler-Event-Hooks ---------------------------------------------------
function _hookModelerEvents(state) {
    const modeler = state.modeler;
    // View-Wechsel: Test-Panel mit dem neuen Decision-Kontext refreshen +
    // Highlight neu auf die jetzt sichtbaren DRD-Sichten zeichnen (CMs Overview
    // wird ggf. erst nach dem Wechsel gemountet — kleines Delay damit DOM da ist).
    try {
        modeler.on('views.changed', () => {
            if (!state.panelOpen) return;
            _refreshTestPanel(state);
            if (state.lastTrace) {
                setTimeout(() => _applyHighlightFromTrace(state.lastTrace, state.lastGraph), 30);
            }
        });
    } catch (e) {}
    // Frische Import / Reload-Pfad → State zuruecksetzen + bei offenem Panel
    // sofort refreshen.
    try {
        modeler.on('import.done', () => {
            state.inputSig = null;
            if (state.panelOpen) _refreshTestPanel(state);
        });
    } catch (e) {}
    // Editor-Aenderungen → Test-Panel schnell aktualisieren. Manager-Events
    // greifen nur fuer die DRD-View. In der DT-/LiteralExpression-View laufen
    // commandStack-Aenderungen auf dem AKTIVEN VIEWER's eventBus — deshalb
    // bei jedem View-Wechsel an die neue Viewer-eventBus binden.
    let refreshT = null;
    const debouncedRefresh = () => {
        if (refreshT) clearTimeout(refreshT);
        refreshT = setTimeout(() => {
            if (state.panelOpen) _refreshTestPanel(state);
        }, 75);
    };
    try { modeler.on('commandStack.changed', debouncedRefresh); } catch (e) {}
    try { modeler.on('element.changed', debouncedRefresh); } catch (e) {}
    function hookActiveViewerForEdits() {
        try {
            const av = modeler.getActiveViewer && modeler.getActiveViewer();
            if (!av || av.__qsEditHook) return;
            av.__qsEditHook = true;
            const eb = av.get && av.get('eventBus', false);
            if (!eb) return;
            // DT-Editor + LiteralExpression-Editor fire'n eigene Events.
            eb.on('commandStack.changed', debouncedRefresh);
            eb.on('element.changed', debouncedRefresh);
            eb.on('elements.changed', debouncedRefresh);
            // Manche Tabellen-Edits laufen ueber direkte cell-Edit Events.
            eb.on('cellEdit', debouncedRefresh);
        } catch (e) { /* ignore */ }
    }
    // Beim ersten Bind + bei jedem View-Wechsel
    setTimeout(hookActiveViewerForEdits, 0);
    try { modeler.on('views.changed', () => { setTimeout(hookActiveViewerForEdits, 0); }); } catch (e) {}
}

// ---- DI-Service ------------------------------------------------------------
// canvas wird LAZY via injector.get('canvas', false) gezogen statt als
// DI-Abhaengigkeit deklariert. Grund: das Plugin registriert sich auf BEIDE
// Sub-Viewer-Typen (drd + decisionTable). Die DecisionTable-View basiert
// jedoch NICHT auf diagram-js und hat keinen 'canvas'-Service — eine
// $inject:['canvas'] Deklaration wuerde den DT-Viewer-DI-Build zum Crash
// bringen ("No provider for canvas"), wodurch ein Drill-Down vom DRD
// in die Tabelle scheitert (Viewer-Erzeugung wirft, modeler.open()-Promise
// rejected, kein views.changed mehr).
//
// In der DT-View brauchen wir das Plugin sowieso nicht — der Tab-State wird
// bereits im DRD-Viewer angelegt und ueberlebt den View-Wechsel am DOM-Knoten.
function DmnTesterService(eventBus, injector) {
    const modeler = injector.get('_parent', false);
    if (!modeler) {
        console.warn('[DMN-Tester] _parent (dmn-js Manager) nicht im DI gefunden');
        return;
    }
    const canvas = injector.get('canvas', false);
    if (!canvas) {
        // DT- oder LiteralExpression-View → kein Init noetig.
        return;
    }
    function tryInit() {
        const tabRoot = _findTabRoot(canvas);
        if (!tabRoot) return;
        _ensureTabState(tabRoot, modeler);
    }
    try { eventBus.on('import.done', tryInit); } catch (e) {}
    // Direkt versuchen — manchmal ist die Tab bereits importiert beim Mount.
    setTimeout(tryInit, 0);
}
DmnTesterService.$inject = ['eventBus', 'injector'];

const DmnTesterModule = {
    __init__: ['qsDmnTesterService'],
    qsDmnTesterService: ['type', DmnTesterService],
};

// Registrierung fuer DRD + DecisionTable (LiteralExpression bleibt unangefasst).
// Universal + Platform + Cloud, damit alle CM 5.x-Setups abgedeckt sind.
try {
    if (typeof registerDmnJSPlugin === 'function') {
        registerDmnJSPlugin(DmnTesterModule, ['drd', 'decisionTable']);
    }
    if (typeof registerPlatformDmnJSPlugin === 'function') {
        registerPlatformDmnJSPlugin(DmnTesterModule, ['drd', 'decisionTable']);
    }
    if (typeof registerCloudDmnJSPlugin === 'function') {
        registerCloudDmnJSPlugin(DmnTesterModule, ['drd', 'decisionTable']);
    }
    console.info('[DMN-Tester] Plugin registriert');
} catch (err) {
    console.error('[DMN-Tester] Plugin-Registrierung fehlgeschlagen:', err);
}
