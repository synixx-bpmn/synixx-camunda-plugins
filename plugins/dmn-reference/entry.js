// SPDX-License-Identifier: MIT
// Copyright (c) 2024-2026 SmartBPM, Michael Ricken — Synixx-Werkzeugfamilie.
// Dieses Modul ist Teil der MIT-veröffentlichten Camunda-Modeler-Plugins
// (Repo synixx-camunda-plugins); die MIT-Lizenz gilt für DIESE Datei auch
// innerhalb des Synixx-Gesamtprojekts.
'use strict';

// DMN-Referenz als Camunda-Modeler-Plugin.
// Bundling: esbuild → docs/cm-plugin_dmn-reference/client.bundle.js

require('../../lib/bpmn-comment-media.js');
// „Ausprobieren“ in der Referenz: dieselbe FEEL-Bibliothek wie in Synixx (mit der Typprüfung aus esbuild-feelin-fix).
// Ist die FEEL-Referenz schon geladen, kommen nur die Prüfungen für Tabellenzellen dazu.
const { evaluate, parseExpression, unaryTest, parseUnaryTests } = require('feelin');
window.QsFeelEngine = Object.assign(window.QsFeelEngine || { evaluate, parse: parseExpression }, { unaryTest, parseTests: parseUnaryTests });
require('../../lib/dmn-probe.js');
require('../../lib/dmn-reference.js');
require('../../lib/qs-cm-analyse-wrap.js');
require('../../lib/qs-cm-plugins.js');   // Ein-/Ausschalten über das Plugins-Menü des Modelers

const { registerBpmnJSPlugin, registerPlatformBpmnJSPlugin, registerCloudBpmnJSPlugin } = require('camunda-modeler-plugin-helpers');

// Toolbar-Bauer kommt GETEILT aus qs-cm-analyse-wrap.js.
// Pfeil-Delegation statt Direktzuweisung:
// robust gegen Lade-Reihenfolge innerhalb des Bundles.
const getOrCreateQsToolbar = (canvas) => window.qsCmGetOrCreateToolbar(canvas);

function DmnReferencePlugin(eventBus, canvas, injector) {
    let pillBtn = null;
    let modeler = null;
    try { modeler = injector.get('bpmnjs', false); } catch (e) {}

    function api() {
        if (!modeler || !window.attachDmnReference) return null;
        const a = window.attachDmnReference(modeler);
        if (a && typeof a.setOnClose === 'function') {
            a.setOnClose(() => { if (pillBtn) pillBtn.setAttribute('aria-pressed', 'false'); });
        }
        return a;
    }
    function togglePanel() {
        const a = api();
        if (!a) return;
        if (a.isPanelOpen()) {
            a.closePanel();
            if (pillBtn) pillBtn.setAttribute('aria-pressed', 'false');
        } else {
            a.openPanel();
            if (pillBtn) pillBtn.setAttribute('aria-pressed', 'true');
        }
    }

    function ensurePill() {
        const bar = getOrCreateQsToolbar(canvas);
        if (!bar || pillBtn) return;
        pillBtn = document.createElement('button');
        pillBtn.type = 'button';
        pillBtn.className = 'qs-cm-pill qs-cm-pill-dmn-ref';
        pillBtn.setAttribute('aria-pressed', 'false');
        pillBtn.title = 'Nachschlagewerk zu DMN: Entscheidungstabellen, Hit-Policy — Alt+Umschalt+D';
        pillBtn.innerHTML = '<span class="qs-cm-pill-icon"><span data-icon="table-2">🌳</span></span><span class="qs-cm-pill-label">DMN-Referenz</span>';
        pillBtn.addEventListener('click', togglePanel);
        bar.appendChild(pillBtn);
    }
    eventBus.on('import.done', ensurePill);
    eventBus.on('canvas.viewbox.changed', ensurePill);
    setTimeout(ensurePill, 0);
    setTimeout(ensurePill, 200);
    setTimeout(ensurePill, 1000);

    document.addEventListener('keydown', function (ev) {
        if (!ev || !ev.altKey || !ev.shiftKey) return;
        if (ev.key !== 'D' && ev.key !== 'd' && ev.code !== 'KeyD') return;
        ev.preventDefault();
        ev.stopPropagation();
        togglePanel();
    }, true);
}
DmnReferencePlugin.$inject = ['eventBus', 'canvas', 'injector'];

const QsDmnReferenceModule = {
    __init__: ['qsDmnReference'],
    qsDmnReference: ['type', DmnReferencePlugin],
};
if (typeof registerPlatformBpmnJSPlugin === 'function') registerPlatformBpmnJSPlugin(QsDmnReferenceModule);
if (typeof registerCloudBpmnJSPlugin    === 'function') registerCloudBpmnJSPlugin(QsDmnReferenceModule);
if (typeof registerBpmnJSPlugin         === 'function') registerBpmnJSPlugin(QsDmnReferenceModule);
