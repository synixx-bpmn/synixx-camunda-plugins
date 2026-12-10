// @ts-check
// SPDX-License-Identifier: MIT
// Copyright (c) 2024-2026 SmartBPM, Michael Ricken — Synixx-Werkzeugfamilie.
// Dieses Modul ist Teil der MIT-veröffentlichten Camunda-Modeler-Plugins
// (Repo synixx-camunda-plugins); die MIT-Lizenz gilt für DIESE Datei auch
// innerhalb des Synixx-Gesamtprojekts.
//
// Table of the Synixx plug-ins for Camunda Modeler and their on/off switch in the window.
//
// Tabelle der Synixx-Plugins des Camunda Modelers und das Ein- und Ausschalten im Fenster.
// Jedes Plugin bündelt dieses Modul; in Node (Build-Skript, Tests) liefert es nur die Tabelle.
// Das Gegenstück im Hauptprozess des Modelers ist menu.js je Plugin
// (scripts/cm-plugin-menu.vorlage.js).
(function () {
    'use strict';

    // Die Synixx-Plugins des Camunda Modelers: EINE Tabelle für das Plugins-Menü des Modelers
    // (menu.js je Plugin, erzeugt von scripts/build-cm-plugins.mjs) und für das Ein- und
    // Ausschalten im Fenster. ordner = Plugin-Ordner ohne „cm-plugin_“, oeffnen = Menüeintrag,
    // der das Werkzeug öffnet, pills = seine Einträge im Synixx-Menü, extra = weitere
    // Bedienelemente, taste = Buchstabe des Kürzels Alt+Umschalt+…
    const PLUGINS = [
        { id: 'tokenspur', ordner: 'tokenspur', oeffnen: { label: 'Synixx-Menü öffnen', pill: 'qs-cm-pill-analyse' }, taste: 'T',
          pills: ['qs-cm-pill-tags', 'qs-cm-pill-tools', 'qs-cm-pill-variables', 'qs-cm-pill-feel', 'qs-cm-pill-dmn-pause', 'qs-cm-pill-ask-inputs',
              'qs-cm-pill-msg-inputs', 'qs-cm-pill-trail', 'qs-cm-pill-sim-follow', 'qs-cm-pill-layers', 'qs-cm-pill-watch', 'qs-cm-pill-dmn-viewer',
              'qs-cm-pill-simdef-trace', 'qs-cm-pill-sim-runs', 'qs-cm-pill-color', 'qs-cm-pill-kpi', 'qs-cm-pill-simdisp', 'qs-cm-pill-kpi-edit',
              'qs-cm-pill-closewins'],
          extra: ['.qs-filterbar', '.djs-context-pad .entry.qs-cm-cp', '.bts-entry.qs-sim-tog'] },
        { id: 'kommentar', ordner: 'kommentar', oeffnen: { label: 'Dokumentation anzeigen', pill: 'qs-cm-pill-comments' }, taste: 'K',
          pills: ['qs-cm-pill-comments'], extra: ['.qs-comment-dot'] },
        { id: 'bpmn-graphviz', ordner: 'bpmn-graphviz', oeffnen: { label: 'XML (Graph) öffnen', pill: 'qs-cm-pill-graphviz' }, taste: 'G', pills: ['qs-cm-pill-graphviz'] },
        { id: 'xml-inspector', ordner: 'xml-inspector', oeffnen: { label: 'XML (Element) anzeigen', pill: 'qs-cm-pill-xmli' }, taste: 'X',
          pills: ['qs-cm-pill-xmli'], extra: ['.qs-xmli-dot'] },
        { id: 'xml-full', ordner: 'xml-full', oeffnen: { label: 'XML (Gesamt) öffnen', pill: 'qs-cm-pill-xmlfull' }, taste: 'M', pills: ['qs-cm-pill-xmlfull'] },
        { id: 'notation', ordner: 'notation', oeffnen: { label: 'BPMN-Referenz öffnen', pill: 'qs-cm-pill-notation' }, taste: 'B', pills: ['qs-cm-pill-notation'] },
        { id: 'feel-reference', ordner: 'feel-reference', oeffnen: { label: 'FEEL-Referenz öffnen', pill: 'qs-cm-pill-feel-ref' }, taste: 'F', pills: ['qs-cm-pill-feel-ref'] },
        { id: 'dmn-reference', ordner: 'dmn-reference', oeffnen: { label: 'DMN-Referenz öffnen', pill: 'qs-cm-pill-dmn-ref' }, taste: 'D', pills: ['qs-cm-pill-dmn-ref'] },
        { id: 'dmn-tester', ordner: 'dmn-tester', oeffnen: { label: 'Tabellentest öffnen (in einer DMN-Datei)', pill: 'qs-dmn-pill' }, pills: ['qs-dmn-pill'] },
    ];
    const AUS_SCHLUESSEL = 'synixx-plugins-aus';   // localStorage: Liste ausgeschalteter Plugin-Kennungen

    if (typeof module !== 'undefined' && module.exports) module.exports = { PLUGINS, AUS_SCHLUESSEL };
    if (typeof document === 'undefined') return;   // in Node nur die Tabelle

    // ---- Plugins ein- und ausschalten (Plugins-Menü des Camunda Modelers) ----
    // Ausgeschaltet heißt: Einträge, Marken und Kürzel des Plugins sind weg. Das Plugin bleibt
    // geladen, damit Dateien weiter vollständig gelesen und geschrieben werden.
    function pluginsAus() {
        try { const l = JSON.parse(localStorage.getItem(AUS_SCHLUESSEL) || '[]'); return Array.isArray(l) ? l.map(String) : []; } catch { return []; }
    }
    function pluginAn(id) { return pluginsAus().indexOf(id) < 0; }
    function schalterAnwenden() {
        const aus = pluginsAus().filter((id) => PLUGINS.some((p) => p.id === id));
        document.documentElement.setAttribute('data-synixx-aus', aus.join(' '));
        if (!document.getElementById('qs-cm-plugins-schalter')) {
            const st = document.createElement('style');
            st.id = 'qs-cm-plugins-schalter';
            st.textContent = PLUGINS.map((p) => (p.pills.map((c) => '.' + c).concat(p.extra || []))
                .map((sel) => 'html[data-synixx-aus~="' + p.id + '"] ' + sel).join(',\n') + ' { display: none !important; }').join('\n');
            document.head.appendChild(st);
        }
        try { if (window.qsCmArrangeAnalyse) window.qsCmArrangeAnalyse(); } catch { /* Leiste noch nicht da */ }
    }
    // Öffnet ein Werkzeug über seinen Eintrag in der sichtbaren Leiste (der Modeler hält mehrere Dateien offen).
    function oeffne(pillKlasse) {
        const sichtbar = (el) => { const bar = el.closest('.qs-cm-pills, .qs-dmn-pills'); return !!(bar && bar.offsetParent !== null); };
        const el = Array.from(document.querySelectorAll('.' + pillKlasse)).find(sichtbar);
        if (!el) return false;
        const plugin = PLUGINS.find((p) => p.oeffnen && p.oeffnen.pill === pillKlasse);
        if (plugin && !pluginAn(plugin.id)) return false;
        /** @type {any} */ (el).click();
        return true;
    }
    if (!window.__qsCmSchalter) {
        window.__qsCmSchalter = true;
        window.addEventListener('synixx-plugins', schalterAnwenden);
        // Kürzel ausgeschalteter Plugins abfangen, bevor deren eigene Zuhörer (document, capture) sie sehen
        window.addEventListener('keydown', (ev) => {
            if (!ev.altKey || !ev.shiftKey) return;
            const p = PLUGINS.find((x) => x.taste && ev.code === 'Key' + x.taste);
            if (p && !pluginAn(p.id)) ev.stopImmediatePropagation();
        }, true);
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schalterAnwenden); else setTimeout(schalterAnwenden, 0);
    }
    window.qsCmPlugins = { liste: PLUGINS, an: pluginAn, anwenden: schalterAnwenden, oeffne };
})();
