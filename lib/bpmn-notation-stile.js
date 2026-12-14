// @ts-check
// SPDX-License-Identifier: MIT
// Copyright (c) 2024-2026 SmartBPM, Michael Ricken — Synixx-Werkzeugfamilie.
// Dieses Modul ist Teil der MIT-veröffentlichten Camunda-Modeler-Plugins
// (Repo synixx-camunda-plugins); die MIT-Lizenz gilt für DIESE Datei auch
// innerhalb des Synixx-Gesamtprojekts.
// Stile der BPMN-Referenz (Symbol-Legende mit Suche).
// EN: styles of the BPMN reference (symbol legend with search).
// Im Browser VOR bpmn-notation.js laden; in Bündeln bindet bpmn-notation.js die Datei ein.

(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (typeof root !== 'undefined') root.qsNotationStile = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
    'use strict';

    const STYLE_ID = 'qs-notation-style';

    function ensureStyle() {
        if (document.getElementById(STYLE_ID)) return;
        const s = document.createElement('style');
        s.id = STYLE_ID;
        s.textContent = `
            .qs-notation-panel { width: 720px; height: 600px; }
            .qs-notation-panel.qs-fullscreen {
                width: 95vw !important; height: 95vh !important;
                left: 2.5vw !important; top: 2.5vh !important;
            }
            .qs-notation-body {
                height: 100%; overflow: auto;
                background: var(--qs-panel,#1a1d22);
                color: var(--qs-text,#e6e8eb);
                font-family: var(--qs-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
                font-size: 12px;
                line-height: 1.5;
            }
            .qs-notation-toplinks {
                padding: 10px 12px;
                background: var(--qs-panel-3,#0f172a);
                border-bottom: 1px solid var(--qs-border-soft,#1e293b);
                display: flex; gap: 12px; flex-wrap: wrap;
                font-size: 11px;
            }
            .qs-notation-toplinks a { color: var(--qs-blue-soft,#60a5fa); text-decoration: none; }
            .qs-notation-toplinks a:hover { text-decoration: underline; }
            .qs-notation-cat {
                margin: 12px 8px;
                border-radius: 6px;
                background: var(--qs-panel-3,#111418);
            }
            .qs-notation-cat-head {
                padding: 8px 12px;
                font-weight: 700;
                color: var(--qs-amber,#fbbf24);
                border-bottom: 1px solid var(--qs-border-soft,#1f2937);
                display: flex; align-items: center; gap: 8px;
            }
            .qs-notation-cat-swatch {
                display: inline-block; width: 14px; height: 14px; border-radius: 3px;
                border: 1px solid rgba(255,255,255,0.2);
            }
            .qs-notation-item {
                padding: 8px 12px;
                border-bottom: 1px solid var(--qs-border-soft,#1f2937);
                display: grid;
                grid-template-columns: 90px 1fr auto;
                gap: 10px;
                align-items: center;
            }
            /* Inner-Symbol-Paar: zwei kleine Event-Icons Catch+Throw nebeneinander */
            .qs-notation-pair {
                display: flex; gap: 4px;
                align-items: center; justify-content: center;
            }
            .qs-notation-item:last-child { border-bottom: none; }
            .qs-notation-item:hover { background: rgba(96,165,250,0.05); }
            .qs-notation-symbol {
                font-size: 20px;
                line-height: 1;
                color: var(--qs-amber,#fbbf24);
                text-align: center;
                user-select: none;
                display: flex; align-items: center; justify-content: center;
                min-height: 36px;
                /* SVG-Icons haben weisse Innenflaeche — wir setzen einen sehr
                   dezenten Hintergrund, damit sie nicht im dunklen Body schweben.
                   Ausgewaehlte Eintraege ueberschreiben das. */
                background: #f8fafc;
                border-radius: 4px;
                padding: 4px;
            }
            .qs-notation-symbol svg { display: block; }
            .qs-notation-info > .name .en { font-weight: 400; color: var(--qs-text-mute,#94a3b8); margin-left: 4px; }
            .qs-notation-info > .name {
                color: var(--qs-blue-soft,#93c5fd);
                font-weight: 600;
                margin-bottom: 2px;
            }
            .qs-notation-info > .desc {
                color: var(--qs-text-dim,#cbd5e1);
                font-size: 11.5px;
            }
            .qs-notation-links {
                display: flex; gap: 6px; align-items: center;
                font-size: 10.5px;
            }
            .qs-notation-links a {
                color: var(--qs-text-mute,#94a3b8);
                text-decoration: none;
                padding: 2px 6px;
                border: 1px solid var(--qs-border,#334155);
                border-radius: 4px;
                white-space: nowrap;
            }
            .qs-notation-links a:hover { color: var(--qs-text,#fff); border-color: var(--qs-blue-soft,#60a5fa); }
            /* Suche: bleibt oben stehen, filtert nach Namen (deutsch/englisch) und Text */
            .qs-notation-search {
                position: sticky; top: 0; z-index: 2;
                display: flex; align-items: center; gap: 8px;
                padding: 8px 12px;
                background: var(--qs-panel-3,#0f172a);
                border-bottom: 1px solid var(--qs-border-soft,#1e293b);
            }
            .qs-notation-search input {
                flex: 1; min-width: 0;
                background: var(--qs-panel,#1a1d22); color: var(--qs-text,#e6e8eb);
                border: 1px solid var(--qs-border,#334155); border-radius: 4px;
                padding: 5px 8px; font-size: 12px; font-family: inherit;
            }
            .qs-notation-search input:focus { outline: none; border-color: var(--qs-accent,#60a5fa); }
            .qs-notation-search .qs-notation-x {
                border: 0; background: none; cursor: pointer; padding: 2px 6px;
                color: var(--qs-text-mute,#94a3b8); font-size: 13px; line-height: 1;
            }
            .qs-notation-search .qs-notation-x:hover { color: var(--qs-text,#e6e8eb); }
            .qs-notation-treffer { font-size: 11px; color: var(--qs-text-mute,#94a3b8); white-space: nowrap; }
            .qs-notation-leer { padding: 16px 12px; color: var(--qs-text-mute,#94a3b8); }
            .qs-notation-hidden { display: none !important; }
            /* Aktiv-Markierung (Selection-Sync wie XML-Vollansicht) */
            .qs-notation-item.qs-selected {
                background: var(--qs-xml-sel,rgba(30, 58, 138, 0.30)) !important;
                box-shadow: inset 3px 0 0 #3b82f6;
            }
        `;
        document.head.appendChild(s);
    }

    return { ensureStyle };
});
