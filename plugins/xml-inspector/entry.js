// SPDX-License-Identifier: MIT
// Copyright (c) 2024-2026 SmartBPM, Michael Ricken — Synixx-Werkzeugfamilie.
// Dieses Modul ist Teil der MIT-veröffentlichten Camunda-Modeler-Plugins
// (Repo synixx-camunda-plugins); die MIT-Lizenz gilt für DIESE Datei auch
// innerhalb des Synixx-Gesamtprojekts.
'use strict';

// XML-Inspektor-Plugin fuer Camunda Modeler.
// Strukturell aequivalent zu cm-plugin-kommentar: Toggle-Pille in der oben-rechts
// schwebenden qs-cm-pills-Toolbar; jedes BPMN-Element bekommt einen blauen Knopf
// "C", Klick oeffnet ein resize-/zoombares Pin-Popup mit dem element-spezifischen
// XML, syntax-gehighlightet via shared qsCommentMedia.
//
// Bundling: esbuild → docs/cm-plugin_xml-inspector/client.bundle.js

const { registerBpmnJSPlugin, registerPlatformBpmnJSPlugin, registerCloudBpmnJSPlugin } = require('camunda-modeler-plugin-helpers');

// Shared media-helper (Highlighter + Popup-Styles + Pin-Stack-Z-Index).
require('../../lib/bpmn-comment-media.js');
const { titel } = require('../../lib/bpmn-element-art.js');
require('../../lib/qs-cm-analyse-wrap.js');
require('../../lib/qs-cm-plugins.js');   // Ein-/Ausschalten über das Plugins-Menü des Modelers

const OVERLAY_TYPE = 'qs-xmli';

// Modul-State: erinnerter Fenster-Layout der letzten Inspektor-Pille (Breite,
// Hoehe, Zoom, Wrap). Wird beim naechsten Oeffnen angewendet, damit der Nutzer
// Groesse/Schriftgroesse nicht jedes Mal neu setzt. Persist nur in-memory pro
// Modeler-Tab.
let _lastLayout = null; // { width, height, zoom, wrap }

// Entfernt geerbte xmlns-Deklarationen aus dem AUSSEN-Tag des Fragments —
// XMLSerializer haengt sie beim Herausschneiden eines Knotens an
// (`xmlns:bpmn="…"` etc.), was kosmetischer Lärm ist. Innere Elemente behalten
// ihre evtl. echten Namespace-Deklarationen.
function stripRootNamespaces(xml) {
    return String(xml).replace(/^(\s*<[^\s/>]+)([^>]*?)(\s*\/?>)/, (m, head, attrs, tail) => {
        const cleaned = attrs.replace(/\s+xmlns(:[A-Za-z_][\w.-]*)?\s*=\s*"[^"]*"/g, '');
        return head + cleaned + tail;
    });
}

// Als Element, nicht als HTML-Text (Audit R-87): diagram-js behält sonst im Overlay den
// Text, und das Kontextpad von improved-canvas bricht am oberen Rand ab
// („getBoundingClientRect is not a function“). Nebenbei kommt die Kennung nie als HTML an.
function buildMarkerHtml(elementId) {
    const d = document.createElement('div');
    d.className = 'qs-xmli-dot';
    d.setAttribute('data-qs-elid', String(elementId));
    d.title = 'XML zu diesem Element';
    return d;
}

// Marker-Position: spiegelbildlich zur Kommentar-Pille (oben-rechts) ueber die
// horizontale Mittelachse → unten-rechts. Geometrischer Mirror muss die Pille-
// Hoehe (18 px) mitrechnen, weil bpmn-js' position.bottom als
// `top = -bottom + element.height` umgesetzt wird (siehe bpmn-xml-inspector.js).
function computeMarkerPosition(element) {
    const DOT_H = 16;
    if (!element.waypoints) {
        const t = element.type || '';
        if (t.indexOf('Event') !== -1)   return { bottom: -4 + DOT_H, right: 4 };
        if (t.indexOf('Gateway') !== -1) return { bottom:  4 + DOT_H, right: 8 };
        return { bottom: 4 + DOT_H, right: 4 };
    }
    // Verbindung: auf der Linie vor dem Mittelpunkt (wie im Web).
    const wps = element.waypoints;
    if (wps.length < 2) return null;
    const segLens = []; let totalLen = 0;
    for (let i = 0; i < wps.length - 1; i++) {
        const dx = wps[i + 1].x - wps[i].x, dy = wps[i + 1].y - wps[i].y;
        const len = Math.hypot(dx, dy); segLens.push(len); totalLen += len;
    }
    if (totalLen === 0) return null;
    // auf der Linie, 20 px vor der Mitte (dort sitzt die Dokumentations-Marke)
    const halfLen = totalLen < 44 ? totalLen / 2 : totalLen / 2 - 20;
    let traversed = 0, mx = wps[0].x, my = wps[0].y;
    for (let i = 0; i < segLens.length; i++) {
        if (traversed + segLens[i] >= halfLen) {
            const t = segLens[i] === 0 ? 0 : (halfLen - traversed) / segLens[i];
            mx = wps[i].x + (wps[i + 1].x - wps[i].x) * t;
            my = wps[i].y + (wps[i + 1].y - wps[i].y) * t;
            break;
        }
        traversed += segLens[i];
    }
    let minX = Infinity, minY = Infinity;
    for (const wp of wps) { if (wp.x < minX) minX = wp.x; if (wp.y < minY) minY = wp.y; }
    return { left: (mx - minX) - 8, top: (my - minY) - 8 };
}

function escHtml(s) {
    return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

async function getElementXml(viewer, element) {
    if (!viewer || !element || !element.id) return '<!-- ungueltiges Element -->';
    try {
        const result = await viewer.saveXML({ format: true });
        const fullXml = result && result.xml ? result.xml : '';
        if (!fullXml) return '<!-- saveXML lieferte leeren String -->';
        const doc = new DOMParser().parseFromString(fullXml, 'application/xml');
        const node = doc.querySelector('[id="' + element.id.replace(/"/g, '\\"') + '"]');
        if (!node) return '<!-- Element id="' + element.id + '" nicht im XML gefunden -->';
        return stripRootNamespaces(new XMLSerializer().serializeToString(node));
    } catch (e) {
        return '<!-- Fehler beim XML-Export: ' + (e && e.message) + ' -->';
    }
}

function openInspectorPopup(viewer, element, anchorRect) {
    const div = document.createElement('div');
    div.className = 'qs-cm-popup qs-cm-popup-pinned qs-xmli-popup';
    const labelId = element.id || '?';
    const t = titel(element);
    div.innerHTML =
        `<div class="qs-cm-popup-header">` +
          `<span title="${escHtml(element.type + ' #' + labelId)}" style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; flex:1; font-weight:600; color:var(--qs-text,#e6e8eb);">` +
            escHtml(t.art) + (t.name ? ` · ${escHtml(t.name)}` : ` <span style="font-weight:400; color:var(--qs-text-mute,#94a3b8);">#${escHtml(labelId)}</span>`) +
          `</span>` +
          `<div class="qs-cm-popup-actions">` +
            `<button class="qs-cm-popup-btn" data-act="wrap" title="Zeilenumbruch ein/aus">↵</button>` +
            `<button class="qs-cm-popup-btn" data-act="zoom-out" title="Verkleinern">−</button>` +
            `<span class="qs-cm-popup-zoom" data-zoom>100%</span>` +
            `<button class="qs-cm-popup-btn" data-act="zoom-in" title="Vergrößern">+</button>` +
            `<button class="qs-cm-popup-btn" data-act="zoom-reset" title="Zoom zurücksetzen">⤢</button>` +
            `<button class="qs-cm-popup-btn" data-act="copy" title="XML in Zwischenablage">⧉</button>` +
            `<button class="qs-cm-popup-btn" data-act="close" title="Schließen">✕</button>` +
          `</div>` +
        `</div>` +
        `<div class="qs-cm-popup-body-wrap">` +
          `<div class="qs-cm-popup-body">` +
            `<pre class="qs-comment-text-pre"><code data-loading>⏳ wird geladen…</code></pre>` +
          `</div>` +
        `</div>`;
    document.body.appendChild(div);

    const anchor = anchorRect || { left: 80, bottom: 80 };
    const targetLeft = anchor.left + 8;
    const targetTop  = (anchor.bottom || anchor.top || 80) + 8;
    div.style.left = Math.max(8, targetLeft) + 'px';
    div.style.top  = Math.max(8, targetTop)  + 'px';
    // Letzte erinnerte Groesse anwenden (Default-Layout bleibt sonst aktiv).
    if (_lastLayout) {
        if (_lastLayout.width)  div.style.width  = _lastLayout.width  + 'px';
        if (_lastLayout.height) div.style.height = _lastLayout.height + 'px';
    }
    try { window.qsCommentMedia && window.qsCommentMedia.insBild && window.qsCommentMedia.insBild(div); } catch { /* bleibt, wo es ist */ }
    try {
        if (window.qsCommentMedia && typeof window.qsCommentMedia.bringToFront === 'function') {
            window.qsCommentMedia.bringToFront(div);
        }
    } catch (e) { /* ignore */ }
    div.addEventListener('mousedown', () => {
        try {
            if (window.qsCommentMedia && typeof window.qsCommentMedia.bringToFront === 'function') {
                window.qsCommentMedia.bringToFront(div);
            }
        } catch (e) { /* ignore */ }
    }, true);

    const header = div.querySelector('.qs-cm-popup-header');
    let dragOff = null;
    header.addEventListener('mousedown', (e) => {
        if (e.target.closest('button')) return;
        const r = div.getBoundingClientRect();
        dragOff = { x: e.clientX - r.left, y: e.clientY - r.top };
        div.style.left = r.left + 'px'; div.style.top = r.top + 'px';
        e.preventDefault();
    });
    function onMove(e) {
        if (!dragOff) return;
        div.style.left = (e.clientX - dragOff.x) + 'px';
        div.style.top  = (e.clientY - dragOff.y) + 'px';
    }
    function onUp() { dragOff = null; }
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);

    const body = div.querySelector('.qs-cm-popup-body');
    const zDisplay = div.querySelector('[data-zoom]');
    let zoom = (_lastLayout && typeof _lastLayout.zoom === 'number') ? _lastLayout.zoom : 1;
    function persistLayout() {
        try {
            const r = div.getBoundingClientRect();
            _lastLayout = {
                width: Math.round(r.width),
                height: Math.round(r.height),
                zoom: zoom,
                wrap: div.classList.contains('qs-pre-wrap'),
            };
        } catch (e) { /* ignore */ }
    }
    function setZoom(z) {
        zoom = Math.max(0.25, Math.min(4, z));
        body.style.zoom = String(zoom);
        zDisplay.textContent = Math.round(zoom * 100) + '%';
        persistLayout();
    }
    if (zoom !== 1) setZoom(zoom);
    div.querySelector('[data-act="zoom-in"]').addEventListener('click',  (e) => { e.stopPropagation(); setZoom(zoom * 1.25); });
    div.querySelector('[data-act="zoom-out"]').addEventListener('click', (e) => { e.stopPropagation(); setZoom(zoom / 1.25); });
    div.querySelector('[data-act="zoom-reset"]').addEventListener('click', (e) => { e.stopPropagation(); setZoom(1); });
    div.querySelector('.qs-cm-popup-body-wrap').addEventListener('wheel', (e) => {
        if (!e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        setZoom(zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1));
    }, { passive: false });

    const wrapBtn = div.querySelector('[data-act="wrap"]');
    if (_lastLayout && _lastLayout.wrap) {
        div.classList.add('qs-pre-wrap');
        wrapBtn.classList.add('is-active');
        wrapBtn.title = 'Zeilenumbruch aus (horizontal scrollen)';
    }
    wrapBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const on = !div.classList.contains('qs-pre-wrap');
        div.classList.toggle('qs-pre-wrap', on);
        wrapBtn.classList.toggle('is-active', on);
        wrapBtn.title = on ? 'Zeilenumbruch aus (horizontal scrollen)' : 'Zeilenumbruch ein';
        persistLayout();
    });
    // CSS-Resize-Ziehecke ueberwachen → persistieren.
    try {
        const ro = new ResizeObserver(() => persistLayout());
        ro.observe(div);
        div.__qsXmliRO = ro;
    } catch (e) { /* ResizeObserver fehlt? Egal. */ }

    let copiedXml = '';
    div.querySelector('[data-act="copy"]').addEventListener('click', async (e) => {
        e.stopPropagation();
        if (!copiedXml) return;
        try { await navigator.clipboard.writeText(copiedXml); }
        catch (err) { /* ignore */ }
    });

    function close() {
        persistLayout();
        try { if (div.__qsXmliRO) div.__qsXmliRO.disconnect(); } catch (e) { /* ignore */ }
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        div.remove();
    }
    div.querySelector('[data-act="close"]').addEventListener('click', close);
    div.tabIndex = -1;
    div.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    div.focus();

    const codeEl = div.querySelector('code[data-loading]');
    getElementXml(viewer, element).then((xml) => {
        copiedXml = xml;
        const html = (window.qsCommentMedia && typeof window.qsCommentMedia._highlightXml === 'function')
            ? window.qsCommentMedia._highlightXml(xml)
            : escHtml(xml);
        codeEl.removeAttribute('data-loading');
        codeEl.innerHTML = html;
    }).catch((err) => {
        codeEl.outerHTML = `<div class="qs-xmli-popup-error">Fehler: ${escHtml(err && err.message)}</div>`;
    });
    return div;
}

// --- Pill-Toolbar (gemeinsam mit anderen CM-Plugins) ---
// Toolbar-Bauer kommt GETEILT aus qs-cm-analyse-wrap.js.
// Pfeil-Delegation statt Direktzuweisung:
// robust gegen Lade-Reihenfolge innerhalb des Bundles.
const getOrCreateQsToolbar = (canvas) => window.qsCmGetOrCreateToolbar(canvas);

function XmlInspector(eventBus, canvas, overlays, elementRegistry, injector) {
    let enabled = false;
    let pillBtn = null;
    const markerByElement = new Map();

    // qsCommentMedia bringt die Popup-CSS (Pinned-Layout, Highlighter-Tokens
    // etc.) — sicherstellen, dass sie im DOM stehen, bevor das erste Popup oeffnet.
    try {
        if (window.qsCommentMedia && typeof window.qsCommentMedia.ensureStyles === 'function') {
            window.qsCommentMedia.ensureStyles();
        }
    } catch (e) { /* ignore */ }

    function clearAllMarkers() {
        try { overlays.remove({ type: OVERLAY_TYPE }); } catch (e) { /* ignore */ }
        markerByElement.clear();
    }
    function setMarker(element) {
        if (!element || !element.id) return;
        if (element.type === 'bpmn:Process' || element.type === 'bpmn:Collaboration') return;
        if (element.labelTarget) return;
        if (element.type === 'label') return;
        const position = computeMarkerPosition(element);
        if (!position) return;
        const existing = markerByElement.get(element.id);
        if (existing) { try { overlays.remove(existing); } catch (e) {} markerByElement.delete(element.id); }
        try {
            const id = overlays.add(element.id, OVERLAY_TYPE, { position, html: buildMarkerHtml(element.id) });
            markerByElement.set(element.id, id);
            attachMarkerInteractions(element);
        } catch (e) { /* ignore */ }
    }
    // bpmn-js-DI-Service "bpmnjs" liefert das Modeler-Objekt selbst (mit saveXML),
    // das brauchen wir fuers XML-Snippet pro Element. Im DI bekannt unter dem Namen
    // 'bpmnjs' (Modeler) — direkt am Anfang einmal holen.
    let bpmnjs = null;
    try { bpmnjs = injector.get('bpmnjs', false); } catch (e) { /* ignore */ }

    function attachMarkerInteractions(element) {
        try {
            const cont = canvas.getContainer();
            if (!cont) return;
            const sel = '.qs-xmli-dot[data-qs-elid="' + (CSS && CSS.escape ? CSS.escape(element.id) : element.id) + '"]';
            const dot = cont.querySelector(sel);
            if (!dot || dot.__qsBound) return;
            dot.__qsBound = true;
            dot.addEventListener('click', (ev) => {
                ev.stopPropagation();
                if (!enabled) return;
                const rect = dot.getBoundingClientRect();
                openInspectorPopup(bpmnjs, element, rect);
            });
        } catch (e) { /* ignore */ }
    }
    function refreshAll() {
        clearAllMarkers();
        if (!enabled) return;
        try { elementRegistry.getAll().forEach(setMarker); } catch (e) { /* ignore */ }
    }
    function setEnabled(on) {
        if (on === enabled) return;
        enabled = !!on;
        if (enabled) refreshAll(); else clearAllMarkers();
        if (pillBtn) pillBtn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    }

    eventBus.on('import.done', () => { if (enabled) refreshAll(); });
    eventBus.on('element.changed', (event) => {
        if (!enabled) return;
        const el = event && event.element;
        if (!el) return;
        if (el.labelTarget) { setMarker(el.labelTarget); return; }
        setMarker(el);
    });
    eventBus.on('shape.removed', (event) => {
        const el = event && event.element;
        if (!el || !el.id) return;
        const ov = markerByElement.get(el.id);
        if (ov) { try { overlays.remove(ov); } catch (e) {} markerByElement.delete(el.id); }
    });
    eventBus.on('connection.removed', (event) => {
        const el = event && event.element;
        if (!el || !el.id) return;
        const ov = markerByElement.get(el.id);
        if (ov) { try { overlays.remove(ov); } catch (e) {} markerByElement.delete(el.id); }
    });

    function ensurePill() {
        const bar = getOrCreateQsToolbar(canvas);
        if (!bar || pillBtn) return;
        pillBtn = document.createElement('button');
        pillBtn.type = 'button';
        pillBtn.className = 'qs-cm-pill qs-cm-pill-xmli';
        pillBtn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
        pillBtn.title = 'XML des angeklickten Elements anzeigen (an/aus) — Alt+Umschalt+X';
        pillBtn.innerHTML = '<span class="qs-cm-pill-icon"><span data-icon="code">&lt;/&gt;</span></span><span class="qs-cm-pill-label">XML (Element)</span>';
        pillBtn.addEventListener('click', () => setEnabled(!enabled));
        bar.appendChild(pillBtn);
    }
    eventBus.on('import.done', ensurePill);
    eventBus.on('canvas.viewbox.changed', ensurePill);
    setTimeout(ensurePill, 0);
    setTimeout(ensurePill, 200);
    setTimeout(ensurePill, 1000);

    document.addEventListener('keydown', function (ev) {
        if (!ev || !ev.altKey || !ev.shiftKey) return;
        if (ev.key !== 'X' && ev.key !== 'x' && ev.code !== 'KeyX') return;
        ev.preventDefault();
        ev.stopPropagation();
        setEnabled(!enabled);
    }, true);
}
XmlInspector.$inject = ['eventBus', 'canvas', 'overlays', 'elementRegistry', 'injector'];

const QsXmlInspectorModule = {
    __init__: ['qsXmlInspector'],
    qsXmlInspector: ['type', XmlInspector],
};
if (typeof registerPlatformBpmnJSPlugin === 'function') registerPlatformBpmnJSPlugin(QsXmlInspectorModule);
if (typeof registerCloudBpmnJSPlugin    === 'function') registerCloudBpmnJSPlugin(QsXmlInspectorModule);
if (typeof registerBpmnJSPlugin         === 'function') registerBpmnJSPlugin(QsXmlInspectorModule);
