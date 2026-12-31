// SPDX-License-Identifier: MIT
// Copyright (c) 2024-2026 SmartBPM, Michael Ricken — Synixx-Werkzeugfamilie.
// Dieses Modul ist Teil der MIT-veröffentlichten Camunda-Modeler-Plugins
// (Repo synixx-camunda-plugins); die MIT-Lizenz gilt für DIESE Datei auch
// innerhalb des Synixx-Gesamtprojekts.
// BPMN-Strukturvisualisierer via Graphviz (Client-Side).
//
// Toggle-Pille im Admin oeffnet ein floating, resize-/zoom-/fullscreen-bares
// Panel. Drinnen: kompletter Strukturgraph des aktuellen BPMN-Modells.
// Jedes Element mit id wird zu einem Knoten, jede Connection (SequenceFlow,
// MessageFlow, Association, BoundaryEvent attachedToRef) zu einer Kante.
// Doppelte Verlinkung via <incoming>/<outgoing>-Backreferences wird gefiltert.
//
// API: attachBpmnGraphviz(viewer) → { isPanelOpen, openPanel, closePanel, refresh }
//
// Lazy-Loading: graphviz.bundle.js (~780 KB) wird erst beim ersten Oeffnen
// nachgezogen, danach pro Session ein einmaliger WASM-Init.

/* global require */
(function () {
    'use strict';

    const STYLE_ID = 'qs-graphviz-style';
    const BUNDLE_URL = '/js/graphviz.bundle.js';

    // ---- Styles ----
    function ensureStyle() {
        if (document.getElementById(STYLE_ID)) return;
        const s = document.createElement('style');
        s.id = STYLE_ID;
        s.textContent = `
            .qs-graphviz-panel {
                /* erbt qs-cm-popup-pinned-Layout: flex column, drag header, resize handle.
                   Etwas groesser als die anderen Pin-Popups, weil Graphen Platz brauchen. */
                width: 720px; height: 560px;
            }
            .qs-graphviz-panel.qs-fullscreen {
                width: 95vw !important; height: 95vh !important;
                left: 2.5vw !important; top: 2.5vh !important;
            }
            .qs-graphviz-status {
                padding: 12px;
                color: var(--qs-text-dim,#aaa);
                font-style: italic;
                font-size: 12px;
                text-align: center;
            }
            .qs-graphviz-error {
                padding: 12px;
                color: #f87171;
                font-family: ui-monospace, Menlo, Consolas, monospace;
                font-size: 11px;
                white-space: pre-wrap;
            }
            /* Erklaerungs-Banner ueber dem DOT-Source, wenn WASM-CSP-geblockt. */
            .qs-graphviz-banner {
                padding: 10px 12px;
                background: #422006;
                color: #fde68a;
                font-size: 11.5px;
                line-height: 1.45;
                border-bottom: 1px solid #78350f;
            }
            .qs-graphviz-banner strong { color: #fef3c7; }
            .qs-graphviz-banner kbd {
                background: var(--qs-panel-2,#1f2937);
                color: #f3f4f6;
                padding: 1px 5px;
                border-radius: 3px;
                font-family: ui-monospace, Menlo, Consolas, monospace;
                font-size: 10.5px;
            }
            .qs-graphviz-svg-wrap {
                width: 100%; height: 100%;
                background: #fff;
                overflow: auto;
                position: relative;
            }
            .qs-graphviz-svg-wrap svg {
                display: block;
            }
            /* DOT-Source-Ansicht im selben Body, wenn Toggle aktiv */
            .qs-graphviz-dot-pre {
                margin: 0;
                padding: 8px 10px;
                color: var(--qs-text,#e6e8eb);
                background: var(--qs-panel,#1a1d22);
                font-family: ui-monospace, Menlo, Consolas, monospace;
                font-size: 11px;
                line-height: 1.45;
                white-space: pre;
                overflow: auto;
                height: 100%;
                tab-size: 2;
            }
            .qs-graphviz-panel.qs-pre-wrap .qs-graphviz-dot-pre {
                white-space: pre-wrap;
                word-break: break-word;
            }
            .qs-dot-comment { color: #6b7c93; font-style: italic; }
            .qs-dot-str     { color: #fb923c; }
            .qs-dot-kw      { color: #c084fc; }
            .qs-dot-attr    { color: #34d399; }
            .qs-dot-op      { color: #fbbf24; }
            /* Bidirektionale Selection-Hervorhebung (BPMN ↔ Graph):
               wenn im bpmn-js ein Element selektiert wird, bekommt der
               entsprechende SVG-Node hier den blauen Akzent — analog zu den
               anderen Panels (XML-Vollansicht, Notation). */
            g.node.qs-graphviz-selected polygon,
            g.node.qs-graphviz-selected ellipse,
            g.node.qs-graphviz-selected rect,
            g.node.qs-graphviz-selected path {
                stroke: #3b82f6 !important;
                stroke-width: 2.5 !important;
                filter: drop-shadow(0 0 4px rgba(59,130,246,0.55));
            }
        `;
        document.head.appendChild(s);
    }

    // ---- Bundle-Lazy-Loader ----
    let _bundleLoading = null;
    function ensureBundle() {
        if (window.qsGraphviz) return Promise.resolve();
        if (_bundleLoading) return _bundleLoading;
        _bundleLoading = new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = BUNDLE_URL;
            s.onload  = () => resolve();
            s.onerror = () => reject(new Error('graphviz.bundle.js konnte nicht geladen werden'));
            document.head.appendChild(s);
        });
        return _bundleLoading;
    }

    // ---- DOT-Generator ----
    // Steht in bpmn-graphviz-dot.js (im Browser davor geladen, in Bündeln eingebunden).
    const { esc, generateDot } = (typeof window !== 'undefined' && window.qsGraphvizDot)
        || (typeof require === 'function' ? require('./bpmn-graphviz-dot.js') : {});

    // ---- Panel ----
    function attachBpmnGraphviz(viewer) {
        if (!viewer) return null;
        if (viewer.__qsGraphviz) return viewer.__qsGraphviz;
        ensureStyle();
        // qsCommentMedia liefert .qs-cm-popup-pinned-Layout, Buttons, z-index-Stack.
        try { if (window.qsCommentMedia && typeof window.qsCommentMedia.ensureStyles === 'function') window.qsCommentMedia.ensureStyles(); } catch { /* ignore */ }

        let panel = null;
        let showingDotSource = false;
        let lastDot = '';
        let lastSvg = '';
        let zoom = 1;
        let eingepasst = false;
        let onCloseCb = null;
        let showContainment = true;
        let autoRefresh = false;
        let useClusters = false;
        let rankdir = 'LR';
        let autoRefreshTimer = null;
        // Beim ERSTEN Aufbau (Panel-Oeffnen) eine schon bestehende Selektion nicht nur
        // markieren, sondern auch in den View zentrieren — sonst ist sie u.U. ausserhalb
        // des sichtbaren Graph-Ausschnitts und wirkt „nicht markiert". Wird von renderSvg
        // einmalig konsumiert. Bei Auto-Refresh/Toggle bleibt es false (kein Springen).
        let scrollSelOnNextRender = false;
        let cmdListenerInstalled = false;
        let onStateChangeCb = null;
        let stateChangeTimer = null;
        let suppressStateEcho = false;
        function notifyStateChange() {
            if (suppressStateEcho || !onStateChangeCb) return;
            clearTimeout(stateChangeTimer);
            stateChangeTimer = setTimeout(() => { try { onStateChangeCb(getState()); } catch {} }, 200);
        }
        function getState() {
            if (!panel) return {};
            return {
                showContainment, useClusters, rankdir, autoRefresh,
                showingDotSource,
                zoom: getZoom(),
                wrap: panel.classList.contains('qs-pre-wrap'),
                fullscreen: panel.classList.contains('qs-fullscreen'),
            };
        }
        function getZoom() {
            const body = panel && panel.querySelector('.qs-cm-popup-body');
            const z = body && body.style.zoom;
            const n = z ? parseFloat(z) : 1;
            return isFinite(n) && n > 0 ? n : 1;
        }
        function setState(s, opts) {
            if (!s || !panel) return;
            const silent = opts && opts.silent;
            if (silent) suppressStateEcho = true;
            try {
                let needsReRender = false;
                if (typeof s.showContainment === 'boolean' && s.showContainment !== showContainment) {
                    showContainment = s.showContainment;
                    const btn = panel.querySelector('[data-act="toggle-contains"]');
                    if (btn) { btn.classList.toggle('is-active', showContainment); btn.style.color = showContainment ? '#16a34a' : 'var(--qs-text-mute,#94a3b8)'; }
                    needsReRender = true;
                }
                if (typeof s.useClusters === 'boolean' && s.useClusters !== useClusters) {
                    useClusters = s.useClusters;
                    const btn = panel.querySelector('[data-act="toggle-clusters"]');
                    if (btn) btn.classList.toggle('is-active', useClusters);
                    needsReRender = true;
                }
                if (typeof s.rankdir === 'string' && (s.rankdir === 'LR' || s.rankdir === 'TB') && s.rankdir !== rankdir) {
                    rankdir = s.rankdir;
                    const btn = panel.querySelector('[data-act="toggle-layout"]');
                    if (btn && !btn.querySelector('svg')) { btn.textContent = rankdir === 'LR' ? '⇄' : '⇅'; }
                    needsReRender = true;
                }
                if (typeof s.autoRefresh === 'boolean') {
                    autoRefresh = s.autoRefresh;
                    const btn = panel.querySelector('[data-act="toggle-auto"]');
                    if (btn) btn.classList.toggle('is-active', autoRefresh);
                }
                if (typeof s.showingDotSource === 'boolean' && s.showingDotSource !== showingDotSource) {
                    showingDotSource = s.showingDotSource;
                    if (showingDotSource) renderDotSource(); else renderSvg();
                }
                if (typeof s.zoom === 'number' && isFinite(s.zoom)) {
                    const body = panel.querySelector('.qs-cm-popup-body');
                    if (body) body.style.zoom = String(Math.max(0.25, Math.min(4, s.zoom)));
                    const display = panel.querySelector('[data-zoom-display]');
                    if (display) display.textContent = Math.round((s.zoom || 1) * 100) + '%';
                }
                if (typeof s.wrap === 'boolean') panel.classList.toggle('qs-pre-wrap', s.wrap);
                if (typeof s.fullscreen === 'boolean') panel.classList.toggle('qs-fullscreen', s.fullscreen);
                if (needsReRender) render();
            } finally {
                if (silent) suppressStateEcho = false;
            }
        }
        function setOnStateChange(cb) { onStateChangeCb = (typeof cb === 'function') ? cb : null; }

        // Wenn die WASM-Engine in einer CSP-eingeschraenkten Umgebung (z. B.
        // Camunda Modeler mit `script-src 'self'`) nicht laden konnte, merken wir
        // uns das und gehen permanent in den DOT-Source-Modus. So spart der
        // Anwender den Reload-Zyklus und versteht sofort, was los ist.
        let wasmBlocked = false;
        function isWasmCspError(err) {
            const msg = (err && (err.message || String(err))) || '';
            return /WebAssembly|wasm|CompileError|CSP|unsafe-eval|script-src/i.test(msg);
        }

        async function render() {
            if (!panel) return;
            const wrap = panel.querySelector('.qs-cm-popup-body-wrap');
            wrap.innerHTML = `<div class="qs-graphviz-status">⏳ Graph wird generiert…</div>`;
            try {
                const { xml } = await viewer.saveXML({ format: false });
                lastDot = generateDot(xml || '', { showContainment, useClusters, rankdir });
                if (showingDotSource || wasmBlocked) {
                    renderDotSource();
                    return;
                }
                try {
                    await ensureBundle();
                    lastSvg = await window.qsGraphviz.toSvg(lastDot);
                } catch (engineErr) {
                    if (isWasmCspError(engineErr)) {
                        // Permanent in DOT-Source umschalten. Die Pille bleibt
                        // funktional (DOT-Anzeige + Export + Copy), der Anwender
                        // sieht eine klare Erklaerung.
                        wasmBlocked = true;
                        showingDotSource = true;
                        try { notifyStateChange(); } catch { /* ignore */ }
                        renderDotSource();
                        return;
                    }
                    throw engineErr;
                }
                renderSvg();
            } catch (err) {
                wrap.innerHTML = `<div class="qs-graphviz-error">Fehler: ${esc(err && err.message)}</div>`;
            }
        }

        function renderSvg() {
            const wrap = panel.querySelector('.qs-cm-popup-body-wrap');
            wrap.innerHTML = `<div class="qs-graphviz-svg-wrap">${lastSvg}</div>`;
            // Beim ersten Aufbau einpassen, aber lesbar bleiben (nicht unter 50 %); „Einpassen“ zeigt alles.
            if (!eingepasst) { eingepasst = true; zoom = Math.max(0.5, fitZoom()); }
            applyZoom();
            wireSvgClickToSelect(wrap);
            // Aktuell selektiertes Element im neuen SVG wieder hervorheben. Beim ersten
            // Aufbau (scrollSelOnNextRender) zusaetzlich zentrieren, damit eine vor dem
            // Oeffnen bestehende Selektion sofort sichtbar markiert ist.
            try {
                const sel = viewer.get('selection', false);
                if (sel) {
                    const cur = sel.get();
                    if (cur && cur.length) highlightGraphNode(cur[0].id, scrollSelOnNextRender);
                }
            } catch { /* ignore */ }
            scrollSelOnNextRender = false;
        }
        // Klick auf SVG-Knoten → Element im bpmn-js-Modeler selektieren + ins Bild scrollen.
        // Graphviz haengt den DOT-Identifier (= bpmn-js Element-id) in <title>.
        function wireSvgClickToSelect(rootEl) {
            try {
                const elReg = viewer.get('elementRegistry', false);
                const sel   = viewer.get('selection', false);
                const cv    = viewer.get('canvas', false);
                if (!elReg || !sel) return;
                const nodes = rootEl.querySelectorAll('g.node');
                nodes.forEach((g) => {
                    const titleEl = g.querySelector(':scope > title');
                    if (!titleEl) return;
                    const id = (titleEl.textContent || '').trim();
                    if (!id) return;
                    g.style.cursor = 'pointer';
                    g.addEventListener('click', (ev) => {
                        ev.stopPropagation();
                        const el = elReg.get(id);
                        if (!el) return;
                        try { sel.select(el); } catch { /* ignore */ }
                        try { if (cv && typeof cv.scrollToElement === 'function') cv.scrollToElement(el); } catch { /* ignore */ }
                    });
                });
            } catch { /* ignore */ }
        }
        // Mini-DOT-Highlighter: Kommentare, Strings, Keywords, Attribute, Operator.
        // Erst HTML-escape, dann Regex-Spans. Reihenfolge wichtig (Kommentare/Strings
        // zuerst, damit Tokens darin nicht weiter angefasst werden).
        function highlightDot(text) {
            let s = esc(text);
            s = s.replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="qs-dot-comment">$1</span>');
            s = s.replace(/(\/\/[^\n]*)/g, '<span class="qs-dot-comment">$1</span>');
            // Strings: "..." (escapt schon zu &quot;)
            s = s.replace(/(&quot;[^&]*?&quot;)/g, '<span class="qs-dot-str">$1</span>');
            // Keywords
            s = s.replace(/\b(digraph|subgraph|graph|node|edge|strict)\b/g, '<span class="qs-dot-kw">$1</span>');
            // Attribute-Name vor "=" (in der Klammer-Section)
            s = s.replace(/(\w+)(\s*=)/g, '<span class="qs-dot-attr">$1</span>$2');
            // Pfeil-Operator
            s = s.replace(/(-&gt;|--)/g, '<span class="qs-dot-op">$1</span>');
            return s;
        }
        function renderDotSource() {
            const wrap = panel.querySelector('.qs-cm-popup-body-wrap');
            // Bei CSP-Block: erklaerendes Banner ueber dem DOT-Source. Anwender
            // sieht sofort, warum kein SVG kommt, und kann den DOT-Text per Copy
            // in einen externen Renderer (z. B. graphviz online) pasten.
            const banner = wasmBlocked
                ? `<div class="qs-graphviz-banner">⚠ <strong>SVG-Render nicht verfügbar:</strong> ` +
                  `Die Graphviz-Engine läuft als WebAssembly und wird vom Camunda Modeler aus ` +
                  `Sicherheitsgründen (CSP) blockiert. Stattdessen wird der DOT-Quelltext ` +
                  `angezeigt — per <kbd>⇩DOT</kbd> exportieren oder kopieren und in einem ` +
                  `Browser/externen Renderer einfügen.</div>`
                : '';
            wrap.innerHTML = banner + `<pre class="qs-graphviz-dot-pre"><code>${highlightDot(lastDot)}</code></pre>`;
            // DOT-Ansicht hat keine Knoten-Markierung → ein evtl. gesetztes
            // First-Render-Scroll-Flag hier verwerfen, damit es nicht in einen
            // spaeteren SVG-Render durchschlaegt.
            scrollSelOnNextRender = false;
        }
        function applyZoom() {
            const wrap = panel && panel.querySelector('.qs-graphviz-svg-wrap');
            if (!wrap) return;
            const svg = wrap.querySelector('svg');
            if (svg) svg.style.zoom = String(zoom);
            const display = panel.querySelector('[data-zoom-display]');
            if (display) display.textContent = Math.round(zoom * 100) + '%';
        }
        // Zoom, bei dem der ganze Graph in das Fenster passt (höchstens 100 %).
        function fitZoom() {
            try {
                const wrap = panel.querySelector('.qs-cm-popup-body-wrap');
                const svg = wrap && wrap.querySelector('svg');
                if (!svg) return 1;
                const vb = svg.viewBox && svg.viewBox.baseVal;
                const w = (vb && vb.width) || svg.getBoundingClientRect().width / (zoom || 1);
                const h = (vb && vb.height) || svg.getBoundingClientRect().height / (zoom || 1);
                // Graphviz gibt Punkt an: 1 pt = 4/3 px
                const f = Math.min((wrap.clientWidth - 16) / (w * 4 / 3), (wrap.clientHeight - 16) / (h * 4 / 3));
                return isFinite(f) && f > 0 ? Math.max(0.25, Math.min(1, f)) : 1;
            } catch { return 1; }
        }
        function setZoom(z) {
            zoom = Math.max(0.25, Math.min(4, z));
            applyZoom();
        }

        function buildPanel() {
            const div = document.createElement('div');
            div.className = 'qs-cm-popup qs-cm-popup-pinned qs-graphviz-panel';
            div.innerHTML =
                `<div class="qs-cm-popup-header">` +
                  `<span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:600; color:var(--qs-text,#e6e8eb);"><span data-icon="network"></span>XML (Graph)</span>` +
                  `<div class="qs-cm-popup-actions">` +
                    `<button class="qs-cm-popup-btn" data-act="refresh" data-selten="1" title="Neu generieren"><span data-icon="refresh-cw">⟳</span></button>` +
                    `<button class="qs-cm-popup-btn" data-act="toggle-auto" data-selten="1" title="Auto-Refresh bei BPMN-Änderung ein/aus"><span data-icon="repeat">⟲</span></button>` +
                    `<button class="qs-cm-popup-btn is-active" data-act="toggle-contains" data-selten="1" title="Containment-Kanten (grün gepunktet) ein/aus" style="color:#16a34a;"><span data-icon="git-branch">⊏</span></button>` +
                    `<button class="qs-cm-popup-btn" data-act="toggle-clusters" title="Pool/Lane als Subgraph-Cluster"><span data-icon="rows-3">▦</span></button>` +
                    `<button class="qs-cm-popup-btn" data-act="toggle-layout" title="Layout LR ↔ TB"><span data-icon="arrow-left-right">⇄</span></button>` +
                    `<button class="qs-cm-popup-btn" data-act="zoom-out" title="Verkleinern"><span data-icon="minus">−</span></button>` +
                    `<span class="qs-cm-popup-zoom" data-zoom-display>100%</span>` +
                    `<button class="qs-cm-popup-btn" data-act="zoom-in" title="Vergrößern"><span data-icon="plus">+</span></button>` +
                    `<button class="qs-cm-popup-btn" data-act="zoom-reset" title="Einpassen"><span data-icon="scan">⤢</span></button>` +
                    `<button class="qs-cm-popup-btn" data-act="toggle-dot" data-selten="1" title="DOT-Source / SVG umschalten"><span data-icon="code">{}</span></button>` +
                    `<button class="qs-cm-popup-btn" data-act="export-svg" data-selten="1" title="SVG herunterladen"><span data-icon="download">⇩</span>SVG</button>` +
                    `<button class="qs-cm-popup-btn" data-act="export-png" data-selten="1" title="PNG herunterladen"><span data-icon="download">⇩</span>PNG</button>` +
                    `<button class="qs-cm-popup-btn" data-act="export-dot" data-selten="1" title="DOT herunterladen"><span data-icon="download">⇩</span>DOT</button>` +
                    `<button class="qs-cm-popup-btn" data-act="fullscreen" data-selten="1" title="Vollbild ein/aus"><span data-icon="maximize">⛶</span></button>` +
                    `<button class="qs-cm-popup-btn" data-act="close" title="Schließen"><span data-icon="x">✕</span></button>` +
                  `</div>` +
                `</div>` +
                `<div class="qs-cm-popup-body-wrap">` +
                  `<div class="qs-graphviz-status">noch nicht generiert</div>` +
                `</div>`;
            document.body.appendChild(div);
            // Standard-Position (Mitte-rechts), respektiert Viewport.
            // Links-unten positionieren, damit das Analyse-Hover-Dropdown im Header
            // (rechts oben) nicht ueberdeckt wird.
            div.style.left = '40px';
            div.style.top  = '320px';
            try { window.qsCommentMedia && window.qsCommentMedia.insBild && window.qsCommentMedia.insBild(div); } catch { /* bleibt, wo es ist */ }
            try { window.qsCommentMedia && window.qsCommentMedia.bringToFront && window.qsCommentMedia.bringToFront(div); } catch { /* ignore */ }
            div.addEventListener('mousedown', () => {
                try { window.qsCommentMedia && window.qsCommentMedia.bringToFront && window.qsCommentMedia.bringToFront(div); } catch { /* ignore */ }
            }, true);

            // Drag via Header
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

            // Button-Aktionen
            div.querySelector('[data-act="refresh"]').addEventListener('click', (e) => { e.stopPropagation(); render(); });
            div.querySelector('[data-act="zoom-in"]').addEventListener('click', (e) => { e.stopPropagation(); setZoom(zoom * 1.25); notifyStateChange(); });
            div.querySelector('[data-act="zoom-out"]').addEventListener('click', (e) => { e.stopPropagation(); setZoom(zoom / 1.25); notifyStateChange(); });
            div.querySelector('[data-act="zoom-reset"]').addEventListener('click', (e) => { e.stopPropagation(); setZoom(fitZoom()); notifyStateChange(); });
            div.querySelector('.qs-cm-popup-body-wrap').addEventListener('wheel', (e) => {
                if (!e.ctrlKey && !e.metaKey) return;
                e.preventDefault();
                setZoom(zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1));
                notifyStateChange();
            }, { passive: false });
            div.querySelector('[data-act="toggle-dot"]').addEventListener('click', (e) => {
                e.stopPropagation();
                // Bei WASM-CSP-Block kann kein SVG erzeugt werden — wir bleiben
                // in DOT-Source und zeigen das Banner weiterhin.
                if (wasmBlocked) { renderDotSource(); return; }
                showingDotSource = !showingDotSource;
                if (showingDotSource) renderDotSource(); else renderSvg();
                notifyStateChange();
            });
            div.querySelector('[data-act="toggle-contains"]').addEventListener('click', (e) => {
                e.stopPropagation();
                showContainment = !showContainment;
                const btn = e.currentTarget;
                btn.classList.toggle('is-active', showContainment);
                btn.style.color = showContainment ? '#16a34a' : 'var(--qs-text-mute,#94a3b8)';
                render();
                notifyStateChange();
            });
            div.querySelector('[data-act="toggle-auto"]').addEventListener('click', (e) => {
                e.stopPropagation();
                autoRefresh = !autoRefresh;
                const btn = e.currentTarget;
                btn.classList.toggle('is-active', autoRefresh);
                btn.title = autoRefresh ? 'Auto-Refresh ein (lauscht auf BPMN-Änderungen)' : 'Auto-Refresh aus';
                notifyStateChange();
            });
            div.querySelector('[data-act="toggle-clusters"]').addEventListener('click', (e) => {
                e.stopPropagation();
                useClusters = !useClusters;
                const btn = e.currentTarget;
                btn.classList.toggle('is-active', useClusters);
                render();
                notifyStateChange();
            });
            div.querySelector('[data-act="toggle-layout"]').addEventListener('click', (e) => {
                e.stopPropagation();
                rankdir = (rankdir === 'LR') ? 'TB' : 'LR';
                if (!e.currentTarget.querySelector('svg')) e.currentTarget.textContent = rankdir === 'LR' ? '⇄' : '⇅';
                e.currentTarget.title = `Layout-Richtung: ${rankdir} — Klick wechselt zu ${rankdir === 'LR' ? 'TB' : 'LR'}`;
                render();
                notifyStateChange();
            });
            // Export-Buttons (DOT / SVG / PNG)
            function downloadBlob(blob, filename) {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url; a.download = filename;
                document.body.appendChild(a); a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 0);
            }
            div.querySelector('[data-act="export-dot"]').addEventListener('click', (e) => {
                e.stopPropagation();
                if (!lastDot) return;
                downloadBlob(new Blob([lastDot], { type: 'text/vnd.graphviz' }), 'bpmn-structure.dot');
            });
            div.querySelector('[data-act="export-svg"]').addEventListener('click', (e) => {
                e.stopPropagation();
                if (!lastSvg) return;
                downloadBlob(new Blob([lastSvg], { type: 'image/svg+xml' }), 'bpmn-structure.svg');
            });
            div.querySelector('[data-act="export-png"]').addEventListener('click', (e) => {
                e.stopPropagation();
                if (!lastSvg) return;
                // SVG → Image → Canvas → PNG-Blob
                const blob = new Blob([lastSvg], { type: 'image/svg+xml' });
                const url = URL.createObjectURL(blob);
                const img = new Image();
                img.onload = () => {
                    const c = document.createElement('canvas');
                    c.width = img.naturalWidth * 2;   // 2x DPI für bessere Lesbarkeit
                    c.height = img.naturalHeight * 2;
                    const ctx = c.getContext('2d');
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, c.width, c.height);
                    ctx.scale(2, 2);
                    ctx.drawImage(img, 0, 0);
                    c.toBlob((b) => { if (b) downloadBlob(b, 'bpmn-structure.png'); URL.revokeObjectURL(url); }, 'image/png');
                };
                img.onerror = () => URL.revokeObjectURL(url);
                img.src = url;
            });
            div.querySelector('[data-act="fullscreen"]').addEventListener('click', (e) => {
                e.stopPropagation();
                div.classList.toggle('qs-fullscreen');
                notifyStateChange();
            });
            div.querySelector('[data-act="close"]').addEventListener('click', closePanel);
            // Gemeinsame Fensterverwaltung, wenn die Seite sie hat (Lage/Andocken merken, Esc,
            // „Alle Fenster schließen“); im Camunda-Plugin gibt es qsWindow nicht → unverändert.
            try { if (window.qsWindow && window.qsWindow.adopt) window.qsWindow.adopt(div, { id: 'graphviz', closeBtn: div.querySelector('[data-act="close"]') }); } catch { /* optional */ }

            function destroy() {
                document.removeEventListener('mousemove', onMove);
                document.removeEventListener('mouseup', onUp);
                div.remove();
                panel = null;
            }
            div.__qsDestroy = destroy;
            return div;
        }

        // commandStack.executed-Listener nur EINMAL anbringen, dann ueber
        // autoRefresh-Flag gateen — bpmn-js' EventBus.off ist nicht zuverlaessig.
        function installCmdListener() {
            if (cmdListenerInstalled) return;
            try {
                const eb = viewer.get('eventBus', false);
                if (!eb) return;
                eb.on('commandStack.executed', () => {
                    if (!autoRefresh || !panel) return;
                    clearTimeout(autoRefreshTimer);
                    autoRefreshTimer = setTimeout(() => { if (panel) render(); }, 500);
                });
                // Ein anderes Modell wurde geöffnet: neu aufbauen, auch ohne Auto-Refresh. Liest eine Seite
                // auch fremde Zwischenstände ein, meldet sie das Öffnen selbst (qs.model.opened).
                const anderesModell = () => {
                    if (!panel) return;
                    clearTimeout(autoRefreshTimer);
                    autoRefreshTimer = setTimeout(() => { if (panel) { eingepasst = false; render(); } }, 150);
                };
                eb.on('import.done', () => { if (!viewer.__qsMeldetOeffnen) anderesModell(); });
                eb.on('qs.model.opened', () => { anderesModell(); });
                cmdListenerInstalled = true;
            } catch { /* ignore */ }
        }

        // ---- Bidirektionaler Selection-Sync (BPMN → Graph) ----
        // Listener nur einmal pro Viewer installieren. Bei jeder Selection: das
        // SVG-Node mit passender <title>-id finden, blau hervorheben + im
        // Scroll-Wrapper zentrieren.
        let selectionListenerInstalled = false;
        let lastHighlightedNode = null;
        function installSelectionListener() {
            if (selectionListenerInstalled) return;
            try {
                const eb = viewer.get('eventBus', false);
                if (!eb) return;
                eb.on('selection.changed', (event) => {
                    if (!panel || showingDotSource) return;
                    const sel = (event && event.newSelection) || [];
                    if (sel.length === 0) { clearGraphHighlight(); return; }
                    highlightGraphNode(sel[0].id, true);
                });
                selectionListenerInstalled = true;
            } catch { /* ignore */ }
        }
        function clearGraphHighlight() {
            if (lastHighlightedNode) {
                lastHighlightedNode.classList.remove('qs-graphviz-selected');
                lastHighlightedNode = null;
            }
        }
        function findGraphNodeForId(id) {
            if (!panel || !id) return null;
            const svg = panel.querySelector('.qs-graphviz-svg-wrap svg');
            if (!svg) return null;
            // Graphviz haengt den DOT-Identifier in <title>. Wir suchen exakte
            // Uebereinstimmung — keine partielle, weil ids unique sind.
            const titles = svg.querySelectorAll('g.node > title');
            for (const t of titles) {
                if ((t.textContent || '').trim() === id) return t.parentElement;
            }
            return null;
        }
        function highlightGraphNode(id, center) {
            if (!panel) return;
            clearGraphHighlight();
            const g = findGraphNodeForId(id);
            if (!g) return;  // z.B. Container-Knoten im Cluster-Mode — kein SVG-Node
            g.classList.add('qs-graphviz-selected');
            lastHighlightedNode = g;
            if (!center) return;
            // Zentrieren: Wrapper-Scroll so setzen, dass die Node-Mitte im
            // Wrapper-Viewport-Center liegt. Zoom (CSS zoom-Property) wird
            // automatisch ueber getBoundingClientRect beruecksichtigt.
            try {
                const wrap = panel.querySelector('.qs-graphviz-svg-wrap');
                if (!wrap) return;
                const wRect = wrap.getBoundingClientRect();
                const nRect = g.getBoundingClientRect();
                // Node-Center relativ zum Wrapper-Viewport (visuell)
                const offsetX = (nRect.left + nRect.width / 2) - wRect.left;
                const offsetY = (nRect.top + nRect.height / 2) - wRect.top;
                // Soll-Position = Wrapper-Mitte
                const dx = offsetX - wRect.width / 2;
                const dy = offsetY - wRect.height / 2;
                wrap.scrollBy({ left: dx, top: dy, behavior: 'smooth' });
            } catch { /* ignore */ }
        }

        function openPanel() {
            if (panel) {
                try { window.qsCommentMedia && window.qsCommentMedia.bringToFront && window.qsCommentMedia.bringToFront(panel); } catch {}
                return;
            }
            panel = buildPanel();
            installCmdListener();
            installSelectionListener();
            scrollSelOnNextRender = true;
            render();
        }
        function closePanel() {
            if (panel && panel.__qsDestroy) panel.__qsDestroy();
            panel = null;
            try { if (typeof onCloseCb === 'function') onCloseCb(); } catch { /* ignore */ }
        }
        function refresh() { if (panel) render(); }
        function isPanelOpen() { return !!panel; }
        function setOnClose(fn) { onCloseCb = (typeof fn === 'function') ? fn : null; }

        const api = { openPanel, closePanel, refresh, isPanelOpen, setOnClose, getState, setState, setOnStateChange };
        viewer.__qsGraphviz = api;
        return api;
    }

    window.attachBpmnGraphviz = attachBpmnGraphviz;
})();
