// @ts-check
// SPDX-License-Identifier: MIT
// Copyright (c) 2024-2026 SmartBPM, Michael Ricken — Synixx-Werkzeugfamilie.
// Dieses Modul ist Teil der MIT-veröffentlichten Camunda-Modeler-Plugins
// (Repo synixx-camunda-plugins); die MIT-Lizenz gilt für DIESE Datei auch
// innerhalb des Synixx-Gesamtprojekts.
// Stile der Kommentar-Medien (Vorschau, Hover-Fenster, angeheftete Fenster, Hervorhebung).
// EN: styles of the comment media previews and popups.
// Im Browser VOR bpmn-comment-media.js laden; in Bündeln bindet bpmn-comment-media.js die Datei ein.

(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (typeof root !== 'undefined') root.qsCommentMediaStile = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
    'use strict';

    const STYLE_ID = 'qs-comment-media-style';
    function ensureStyles() {
        if (typeof document === 'undefined' || !document.head) return;
        if (document.getElementById(STYLE_ID)) return;
        const s = document.createElement('style');
        s.id = STYLE_ID;
        s.textContent = cssLinkVorschau() + cssPopup() + cssTextVorschau();
        document.head.appendChild(s);
    }
    // Links, externe Inhalte, Link-Vorschau und Aktionen an der Vorschau.
    function cssLinkVorschau() {
        return `
            .qs-comment-link { color: #9be7ff; text-decoration: underline; cursor: pointer; }
            .qs-comment-link-blocked { color: #f87171; cursor: not-allowed; }
            .qs-comment-inline { display: block; margin: 6px 0; position: relative; }
            .qs-comment-inline-preview img,
            .qs-comment-inline-preview video,
            .qs-comment-inline-preview audio,
            .qs-comment-inline-preview iframe,
            .qs-comment-inline-preview embed {
                max-width: 100%;
            }
            .qs-comment-inline-preview { display: block; }
            /* Fremder Inhalt (R-35): Link mit sichtbarem Ziel statt Vorschau. */
            .qs-comment-ext {
                display: block; max-width: 520px; padding: 8px 10px; border-radius: 6px;
                border: 1px dashed var(--qs-border, #555); background: var(--qs-panel-2, transparent);
            }
            .qs-comment-ext-link { font-weight: 600; color: var(--qs-accent, #9be7ff); text-decoration: underline; }
            .qs-comment-ext-url {
                margin-top: 4px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 11px;
                color: var(--qs-text, #e6e8eb); overflow-wrap: anywhere; word-break: break-all;
            }
            .qs-comment-ext-hint { margin-top: 3px; font-size: 11px; color: var(--qs-text-mute, #aaa); }
            /* Link-Vorschau: Karte mit Bild, Titel, Beschreibung, Domain. */
            .qs-comment-card {
                display: flex; flex-direction: column; max-width: 520px; border-radius: 8px; overflow: hidden;
                border: 1px solid var(--qs-border, #3a4150); background: var(--qs-panel-2, transparent);
            }
            .qs-comment-card-load { padding: 10px 12px; font-size: 12px; color: var(--qs-text-mute, #aaa); }
            .qs-comment-card > .qs-comment-card-open { padding: 0 12px 10px; }
            .qs-comment-card-img { display: block; width: 100%; max-height: 260px; object-fit: cover; background: var(--qs-panel-3, transparent); }
            .qs-comment-card-image .qs-comment-card-img { object-fit: contain; max-height: 340px; }
            .qs-comment-card-txt { padding: 10px 12px; display: flex; flex-direction: column; gap: 4px; }
            .qs-comment-card-title { font-weight: 600; font-size: 13px; color: var(--qs-text, #e6e8eb); line-height: 1.3; }
            .qs-comment-card-desc { font-size: 12px; color: var(--qs-text-dim, #b4bac4); line-height: 1.4;
                display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
            .qs-comment-card-host { font-size: 11px; color: var(--qs-text-mute, #8a909a); }
            .qs-comment-card-open { font-size: 12px; font-weight: 600; color: var(--qs-accent, #9be7ff); text-decoration: underline; }
            .qs-comment-card-err { border-style: dashed; }
            .qs-comment-card-err .qs-comment-ext { border: 0; padding: 8px 10px 2px; }
            .qs-comment-card-err > .qs-comment-ext-hint { padding: 0 10px 8px; }
            .qs-comment-inline-caption { font-size: 11px; color: #aaa; margin-top: 2px; }
            /* Action-Overlay rechts oben auf der Inline-Vorschau (Pin / Öffnen). */
            .qs-comment-inline-actions {
                position: absolute; top: 4px; right: 4px;
                display: flex; gap: 4px;
                z-index: 2;
                opacity: 0.85;
                transition: opacity 0.15s;
            }
            .qs-comment-inline:hover .qs-comment-inline-actions { opacity: 1; }
            .qs-comment-inline-actions .qs-cm-popup-btn {
                background: rgba(20,20,22,0.92);
                border: 1px solid #fbbf24;
                color: #fff;
                box-shadow: 0 1px 3px rgba(0,0,0,0.5);
            }
            .qs-cm-popup {
                /* Über den raisable Sim-Fenstern (5000–9990), aber UNTER dem Werkzeuge-
                   Menü/Dropmenüs (9996/9997) und App-Modals/Dialogen (≥10050) — sonst
                   verdeckt ein XML-/Referenz-Popup das geöffnete Menü. */
                position: fixed; z-index: 9993;
                background: var(--qs-panel,rgba(20,20,22,0.97)); color: var(--qs-text,#fff);
                border: 1px solid #fbbf24; border-radius: 8px;
                box-shadow: 0 8px 32px rgba(0,0,0,0.6);
                padding: 8px;
                font-family: var(--qs-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
                font-size: 12px; line-height: 1.4;
            }
`;
    }
    // Hover- und angeheftetes Fenster mit Titelleiste und Werkzeugleiste.
    function cssPopup() {
        return `            /* Hover-Popup (transient): feste Maximalmasse, intern scrollend. */
            .qs-cm-popup:not(.qs-cm-popup-pinned) {
                max-width: 540px; max-height: 420px;
                overflow: auto;
            }
            /* Pinned-Popup: per CSS resize ziehbar (Ecke unten rechts), Body
               scrollt unabhaengig vom Header. Zoom wird via CSS-zoom-Property
               auf den Body angewendet — funktioniert in Chromium/Safari/FF≥126
               (CM ist Electron Chromium). */
            .qs-cm-popup-pinned {
                display: flex; flex-direction: column;
                width: 540px; height: 380px;
                min-width: 280px; min-height: 180px;
                max-width: 90vw; max-height: 90vh;
                resize: both; overflow: hidden;
            }
            .qs-cm-popup-pinned .qs-cm-popup-header {
                flex: 0 0 auto;
            }
            .qs-cm-popup-pinned .qs-cm-popup-body-wrap {
                flex: 1 1 auto;
                overflow: auto;
                min-height: 0;
            }
            .qs-cm-popup-pinned .qs-cm-popup-body {
                /* Zoom-Wert wird per JS gesetzt (zoom-Property). */
                width: 100%; height: 100%;
            }
            /* buildPreviewHtml setzt inline style="width:520px..." — fuer
               resizable Pin muessen wir das per !important brechen, sonst
               bleiben Inhalt und Container-Resize entkoppelt. */
            .qs-cm-popup-pinned .qs-cm-popup-body iframe,
            .qs-cm-popup-pinned .qs-cm-popup-body embed {
                width: 100% !important; height: 100% !important;
                min-height: 240px;
                border: 0 !important; background: #fff;
            }
            .qs-cm-popup-pinned .qs-cm-popup-body img,
            .qs-cm-popup-pinned .qs-cm-popup-body video {
                max-width: 100% !important; max-height: 340px !important;
                display: block; margin: 0 auto;
            }
            .qs-cm-popup-header {
                display: flex; align-items: center; justify-content: space-between;
                gap: 8px; margin: -8px -8px 6px; padding: 7px 9px; cursor: move;
                font-size: 11px; color: #fbbf24;
                user-select: none;
                /* Eigene, leicht abgesetzte Titelleiste, damit der Kopf nicht mit
                   dem (im Light fast weissen) Body verschmilzt. */
                background: var(--qs-panel-3, transparent);
                border-bottom: 1px solid var(--qs-border-soft, transparent);
                border-radius: 8px 8px 0 0;
                /* Reserve rechts für den absoluten ⇥-Andockknopf (qs-dock-btn-abs
                   right:6px) — sonst überdeckt er den letzten Leisten-Button. */
                position: relative;
            }
            /* Titel darf schrumpfen (nicht die Leiste rausdrücken). */
            .qs-cm-popup-header > span:first-child {
                min-width: 0; flex: 1 1 auto; overflow: hidden;
                text-overflow: ellipsis; white-space: nowrap;
            }
            /* Werkzeugleiste bricht bei schmalem Fenster UM statt rauszuragen →
               ✕ (letzter Button) + ⇥ bleiben sichtbar und wandern mit. */
            .qs-cm-popup-actions {
                display: flex; gap: 4px; flex-wrap: wrap;
                justify-content: flex-end; flex: 0 1 auto;
            }
            .qs-cm-popup-btn {
                background: transparent; border: 1px solid var(--qs-border,#444); color: var(--qs-text,#fff);
                padding: 2px 7px; border-radius: 4px; cursor: pointer;
                font-size: 11px; line-height: 1;
            }
            .qs-cm-popup-btn:hover { border-color: #fbbf24; background: rgba(251,191,36,0.1); }
            .qs-cm-popup-zoom {
                font-variant-numeric: tabular-nums;
                color: var(--qs-text-mute,#aaa); font-size: 10px;
                padding: 2px 4px;
            }
            .qs-cm-popup-body img,
            .qs-cm-popup-body video { max-height: 340px; }

`;
    }
    // Text- und XML-Vorschau mit Umbruch und Hervorhebung.
    function cssTextVorschau() {
        return `            /* Text/XML-Vorschau: monospace, dunkel, scrollbar im Tooltip-Modus,
               im Pin-Modus fuellt das pre den Body komplett. */
            .qs-comment-text-preview {
                background: var(--qs-panel-3,#1a1d22);
                border-radius: 4px;
                border: 1px solid var(--qs-border-soft,#2a2d33);
                overflow: hidden;
            }
            .qs-comment-text-loading,
            .qs-comment-text-error,
            .qs-comment-text-trunc {
                padding: 8px 10px;
                color: var(--qs-text-mute,#aaa);
                font-style: italic;
                font-size: 11px;
            }
            .qs-comment-text-error { color: #f87171; font-style: normal; }
            .qs-comment-text-pre {
                margin: 0;
                padding: 8px 10px;
                color: var(--qs-text,#e6e8eb);
                font-family: ui-monospace, Menlo, Consolas, monospace;
                font-size: 11px;
                line-height: 1.45;
                white-space: pre;
                overflow: auto;
                max-height: 320px;
                tab-size: 2;
            }
            /* Wrap-Modus: Toggle setzt qs-pre-wrap auf den Popup-Container, dann
               umbricht die Pre an Wortgrenzen + ggf. mitten im Token (lange URLs).
               Horizontal-Scroll entfaellt; Container waechst vertikal. */
            .qs-pre-wrap .qs-comment-text-pre {
                white-space: pre-wrap;
                word-break: break-word;
                overflow-wrap: anywhere;
            }
            /* Wrap-Toggle-Button: aktiver Zustand visuell hervorgehoben */
            .qs-cm-popup-btn.is-active {
                background: rgba(251,191,36,0.2);
                border-color: #fbbf24;
                color: #fbbf24;
            }
            /* Im Pin-Popup: Pre fuellt den Body, kein eigenes max-height */
            .qs-cm-popup-pinned .qs-comment-text-pre {
                max-height: none !important;
                height: 100%;
            }
            .qs-cm-popup-pinned .qs-comment-text-preview {
                height: 100%;
            }
            /* Highlighter-Tokens (XML) — identisch zur XML-Vollansicht (qs-xmlfull-*) */
            .qs-tx-comment { color: var(--qs-text-mute,#6b7c93); font-style: italic; }
            .qs-tx-cdata   { color: var(--qs-text-mute,#94a3b8); }
            .qs-tx-pi      { color: var(--qs-purple,#c084fc); }
            .qs-tx-bracket { color: var(--qs-amber,#fbbf24); }
            .qs-tx-tag     { color: var(--qs-blue-soft,#60a5fa); }
            .qs-tx-attr    { color: var(--qs-green,#34d399); }
            .qs-tx-eq      { color: var(--qs-text-mute,#94a3b8); }
            .qs-tx-val     { color: var(--qs-orange,#fb923c); }
        `;
    }

    return { STYLE_ID, ensureStyles };
});
