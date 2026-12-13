// @ts-check
// SPDX-License-Identifier: MIT
// Copyright (c) 2024-2026 SmartBPM, Michael Ricken — Synixx-Werkzeugfamilie.
// Dieses Modul ist Teil der MIT-veröffentlichten Camunda-Modeler-Plugins
// (Repo synixx-camunda-plugins); die MIT-Lizenz gilt für DIESE Datei auch
// innerhalb des Synixx-Gesamtprojekts.
// Stile der XML-Vollansicht.
// EN: styles of the full XML tree view.
// Im Browser VOR bpmn-xml-full.js laden; in Bündeln bindet bpmn-xml-full.js die Datei ein.

(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (typeof root !== 'undefined') root.qsXmlFullStile = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
    'use strict';

    const STYLE_ID = 'qs-xmlfull-style';

    function ensureStyle() {
        if (document.getElementById(STYLE_ID)) return;
        const s = document.createElement('style');
        s.id = STYLE_ID;
        s.textContent = `
            .qs-xmlfull-panel { width: 720px; height: 560px; }
            .qs-xmlfull-panel.qs-fullscreen {
                width: 95vw !important; height: 95vh !important;
                left: 2.5vw !important; top: 2.5vh !important;
            }
            .qs-xmlfull-tree {
                font-family: ui-monospace, Menlo, Consolas, monospace;
                font-size: 11px;
                line-height: 1.45;
                color: var(--qs-text,#e6e8eb);
                background: var(--qs-panel,#1a1d22);
                padding: 8px 10px;
                overflow: auto;
                height: 100%;
                tab-size: 2;
            }
            .qs-xmlfull-panel.qs-pre-wrap .qs-xmlfull-tree { word-break: break-word; }
            .qs-xmlfull-el { white-space: nowrap; }
            .qs-xmlfull-panel.qs-pre-wrap .qs-xmlfull-el { white-space: normal; }
            .qs-xmlfull-row {
                cursor: default;
                display: block;
            }
            .qs-xmlfull-row.has-caret { cursor: pointer; }
            .qs-xmlfull-row.has-caret:hover { background: rgba(251,191,36,0.08); }
            .qs-xmlfull-caret {
                display: inline-block;
                width: 12px; text-align: center;
                color: var(--qs-text-mute,#94a3b8); user-select: none;
                margin-right: 2px;
            }
            .qs-xmlfull-caret.qs-no-children { color: transparent; }
            .qs-xmlfull-children { display: block; }
            .qs-xmlfull-el.qs-folded > .qs-xmlfull-children,
            .qs-xmlfull-el.qs-folded > .qs-xmlfull-closetag { display: none; }
            .qs-xmlfull-el.qs-folded > .qs-xmlfull-row > .qs-xmlfull-elision { display: inline; }
            .qs-xmlfull-elision { display: none; color: var(--qs-text-mute,#94a3b8); font-style: italic; margin-left: 4px; }
            /* XML-Token-Farben (passt zu qsCommentMedia-Highlighter) */
            .qs-xmlfull-bracket { color: var(--qs-amber,#fbbf24); }
            .qs-xmlfull-tag     { color: var(--qs-blue-soft,#60a5fa); }
            .qs-xmlfull-attr    { color: var(--qs-green,#34d399); }
            .qs-xmlfull-eq      { color: var(--qs-text-mute,#94a3b8); }
            .qs-xmlfull-val     { color: var(--qs-orange,#fb923c); }
            .qs-xmlfull-text    { color: var(--qs-text-dim,#d1d5db); }
            .qs-xmlfull-comment { color: var(--qs-text-mute,#6b7c93); font-style: italic; }
            .qs-xmlfull-pi      { color: var(--qs-purple,#c084fc); }
            .qs-xmlfull-error   { padding: 12px; color: #f87171; }
            /* Sync-Highlight: ausgewaehltes Element im BPMN → dezent dunkelblau
               im XML, durchgehend vom Opening-Tag ueber Children bis Closing-Tag.
               Linker Akzent-Strich laeuft ueber die volle Elementhoehe. */
            .qs-xmlfull-el.qs-xmlfull-selected {
                background: var(--qs-xml-sel,rgba(30, 58, 138, 0.30));
                box-shadow: inset 3px 0 0 #3b82f6;
                border-radius: 2px;
            }
            /* Opening-/Closing-Tag-Zeile etwas kontrastreicher, damit die Klammer
               als „Aufhaenger" des markierten Blocks erkennbar bleibt. */
            .qs-xmlfull-el.qs-xmlfull-selected > .qs-xmlfull-row,
            .qs-xmlfull-el.qs-xmlfull-selected > .qs-xmlfull-closetag {
                background: var(--qs-xml-sel-2,rgba(30, 58, 138, 0.22));
            }
            /* ---- Zeilennummern-Spalte (links, feste Nummer je gerenderter Zeile) ---- */
            .qs-xmlfull-row { position: relative; padding-left: 44px; }
            .qs-xmlfull-row::before {
                content: attr(data-ln);
                position: absolute; left: 0; top: 0;
                width: 34px; text-align: right;
                padding-right: 6px;
                color: var(--qs-text-mute,#6b7c93);
                background: var(--qs-panel-3,#0f1115);
                border-right: 1px solid var(--qs-border-soft,#2a2e36);
                user-select: none; font-variant-numeric: tabular-nums;
                opacity: 0.75;
            }
            /* im Zeilenumbruch-Modus bleibt die Nummer nur an der ersten Zeile */
            .qs-xmlfull-panel.qs-pre-wrap .qs-xmlfull-row::before { top: 0; bottom: auto; }
            /* ---- Suchleiste unter dem Header ---- */
            .qs-xmlfull-search {
                display: none; align-items: center; gap: 6px;
                padding: 5px 8px; flex: 0 0 auto;
                background: var(--qs-panel-3,#0f1115);
                border-bottom: 1px solid var(--qs-border-soft,#2a2e36);
            }
            .qs-xmlfull-panel.qs-search-open .qs-xmlfull-search { display: flex; }
            .qs-xmlfull-search input {
                flex: 1 1 auto; min-width: 60px;
                background: var(--qs-input-bg,#0f1115);
                color: var(--qs-text,#e6e8eb);
                border: 1px solid var(--qs-input-border,#3a4150);
                border-radius: 4px; padding: 3px 7px; font-size: 12px;
                font-family: ui-monospace, Menlo, monospace;
            }
            .qs-xmlfull-search input:focus { outline: none; border-color: var(--qs-accent,#60a5fa); }
            .qs-xmlfull-search .qs-xmlfull-scount {
                font-size: 11px; color: var(--qs-text-mute,#94a3b8);
                min-width: 54px; text-align: center; font-variant-numeric: tabular-nums;
                white-space: nowrap;
            }
            .qs-xmlfull-search button {
                background: transparent; border: 1px solid var(--qs-border,#3a4150);
                color: var(--qs-text-dim,#cbd5e1); border-radius: 4px;
                padding: 2px 7px; font-size: 12px; cursor: pointer; line-height: 1;
            }
            .qs-xmlfull-search button:hover { background: var(--qs-panel-2,rgba(255,255,255,0.06)); color: var(--qs-text,#fff); }
            .qs-xmlfull-search button.qs-xmlfull-ci.is-active {
                border-color: var(--qs-accent,#60a5fa); color: var(--qs-accent,#60a5fa);
            }
            /* ---- Treffer-Markierung ---- */
            .qs-xmlfull-hit {
                background: var(--qs-amber-bg,rgba(251,191,36,0.28));
                color: var(--qs-amber-soft,#fde68a);
                /* Rand gelb-orange (näher am Füll-Gelb) statt kräftigem Amber/Braun */
                border-radius: 2px; box-shadow: 0 0 0 1px rgba(251,191,36,0.85) inset;
            }
            .qs-xmlfull-hit.qs-xmlfull-hit-current {
                /* etwas helleres Blau als --qs-accent → dunkler Text bleibt gut
                   lesbar; kräftiger Rand markiert den aktuellen Treffer. */
                background: color-mix(in srgb, var(--qs-accent,#60a5fa) 55%, #ffffff);
                color: var(--qs-text,#111);
                box-shadow: 0 0 0 1px var(--qs-accent,#60a5fa) inset;
            }
        `;
        document.head.appendChild(s);
    }

    return { ensureStyle };
});
