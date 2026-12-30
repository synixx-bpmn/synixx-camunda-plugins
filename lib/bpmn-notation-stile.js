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

    // Tabelle der Ereignisse; der Kopf bleibt unter dem Suchfeld stehen.
    function tabelle() {
        return `
            .qs-notation-legende { display: flex; flex-wrap: wrap; gap: 6px 14px; padding: 0 8px 10px; font-size: 11.5px; color: var(--qs-text-dim,#cbd5e1); }
            .qs-notation-legende > span { display: inline-flex; align-items: center; gap: 5px; }
            .qs-notation-legende svg { width: 24px; height: 24px; background: #f8fafc; border-radius: 4px; }
            .qs-notation-tab { width: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; }
            .qs-notation-tab th { font-weight: 400; text-align: left; }
            .qs-notation-tab thead { position: sticky; top: 44px; z-index: 2; }
            .qs-notation-tab thead th { background: var(--qs-panel,#1a1d22); color: var(--qs-text-dim,#cbd5e1); font-size: 11px; }
            .qs-notation-tab thead .art { width: 38%; vertical-align: bottom; padding: 4px 8px; border-bottom: 1px solid var(--qs-border,#334155); }
            .qs-notation-tab .g th:not(.art) { text-align: center; font-weight: 600; color: var(--qs-text,#e6e8eb); padding: 4px 0 2px; }
            .qs-notation-tab .s th { height: 118px; vertical-align: bottom; padding: 0 0 6px; border-bottom: 1px solid var(--qs-border,#334155); }
            .qs-notation-tab .s th span { writing-mode: vertical-rl; transform: rotate(180deg); display: block; margin: 0 auto; max-height: 112px; line-height: 1.25; }
            .qs-notation-tab .s th.qs-spalte-an { color: var(--qs-text,#e6e8eb); font-weight: 600; }
            .qs-notation-tab .neu { border-left: 1px solid var(--qs-border-soft,#2a2e36); }
            .qs-notation-tab tbody th { padding: 6px 8px; vertical-align: middle; overflow-wrap: break-word; }
            .qs-notation-tab tbody th, .qs-notation-ev { border-bottom: 1px solid var(--qs-border-soft,#2a2e36); }
            .qs-notation-tab .name { font-weight: 600; hyphens: auto; }
            .qs-notation-tab .name .en { font-weight: 400; color: var(--qs-text-mute,#94a3b8); margin-left: 4px; }
            .qs-notation-tab .desc { color: var(--qs-text-dim,#cbd5e1); font-size: 11.5px; line-height: 1.4; }
            .qs-notation-tab .desc a { color: var(--qs-accent,#7dd3fc); text-decoration: none; white-space: nowrap; }
            .qs-notation-tab .desc a:hover { text-decoration: underline; }
            .qs-notation-ev { padding: 4px 2px; text-align: center; vertical-align: middle; }
            .qs-notation-ev .qs-notation-symbol { padding: 2px; min-height: 0; max-width: 40px; margin: 0 auto; }
            .qs-notation-ev svg { width: 100%; max-width: 34px; height: auto; }
            .qs-notation-zeile:hover th, .qs-notation-zeile:hover td { background: color-mix(in srgb, var(--qs-accent,#7dd3fc) 5%, transparent); }
            .qs-notation-ev.qs-selected { background: var(--qs-xml-sel,rgba(30, 58, 138, 0.30)); box-shadow: inset 0 0 0 2px var(--qs-accent,#7dd3fc); }
            .qs-notation-tabfuss { padding: 6px 8px 10px; font-size: 11px; color: var(--qs-text-mute,#94a3b8); }
            /* schmales (angedocktes) Fenster: die Beschreibung steht im Tooltip der Zeile */
            @container (max-width: 560px) {
                .qs-notation-tab .desc { display: none; }
                .qs-notation-tab thead .art { width: 31%; }
                .qs-notation-tab tbody th { padding: 6px 2px 6px 4px; }
                .qs-notation-ev { padding: 4px 1px; }
                .qs-notation-ev .qs-notation-symbol { padding: 0; }
                .qs-notation-item { grid-template-columns: 66px minmax(0, 1fr); }
                .qs-notation-links { grid-column: 2; }
                .qs-notation-tab .name .en { display: block; margin-left: 0; font-size: 11px; }
            }
        `;
    }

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
                height: 100%; overflow: auto; container-type: inline-size;
                background: var(--qs-panel,#1a1d22);
                color: var(--qs-text,#e6e8eb);
                font-family: var(--qs-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
                font-size: 12px;
                line-height: 1.5;
            }
            .qs-notation-toplinks {
                padding: 10px 12px;
                border-top: 1px solid var(--qs-border-soft,#2a2e36);
                display: flex; gap: 12px; flex-wrap: wrap;
                font-size: 11px;
            }
            .qs-notation-toplinks a { color: var(--qs-accent,#7dd3fc); text-decoration: none; }
            .qs-notation-toplinks a:hover { text-decoration: underline; }
            /* Farbsprache: Kategorien und Namen in Schriftfarbe, Akzentblau nur für Links und aktive
               Knöpfe, Amber nur für Warnungen. */
            .qs-notation-cat { margin: 0 4px; border-top: 1px solid var(--qs-border-soft,#2a2e36); }
            .qs-notation-search + .qs-notation-cat { border-top: 0; }
            .qs-notation-cat-head {
                padding: 9px 8px;
                font-size: 13px; font-weight: 600;
                display: flex; align-items: center; gap: 8px;
            }
            .qs-notation-item {
                padding: 10px 8px;
                border-bottom: 1px solid var(--qs-border-soft,#2a2e36);
                display: grid;
                grid-template-columns: 90px minmax(0, 1fr) auto;
                gap: 10px;
                align-items: center;
            }
            .qs-notation-item:last-child { border-bottom: none; }
            .qs-notation-item:hover { background: color-mix(in srgb, var(--qs-accent,#7dd3fc) 5%, transparent); }
            .qs-notation-symbol {
                font-size: 20px;
                line-height: 1;
                color: #1f2937;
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
            .qs-notation-links a:hover { color: var(--qs-text,#fff); border-color: var(--qs-accent,#7dd3fc); }
            /* Suche: bleibt oben stehen, filtert nach Namen (deutsch/englisch) und Text */
            .qs-notation-search {
                position: sticky; top: 0; z-index: 3;
                display: flex; align-items: center; gap: 8px;
                padding: 0 12px; height: 44px; box-sizing: border-box;
                background: var(--qs-panel,#1a1d22);
                border-bottom: 1px solid var(--qs-border-soft,#2a2e36);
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
                box-shadow: inset 3px 0 0 var(--qs-accent,#7dd3fc);
            }
        ` + tabelle();
        document.head.appendChild(s);
    }

    return { ensureStyle };
});
