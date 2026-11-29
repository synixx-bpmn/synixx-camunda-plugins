// SPDX-License-Identifier: MIT
// Gemeinsame Regel für Namen von Variablen, Formularfeldern und Funktionen (FEEL).
//
// FEEL erlaubt Buchstaben aller Sprachen in Namen (feelin wertet `größe * 2` aus). Synixx prüfte
// an vielen Stellen nur ASCII (`[A-Za-z_][\w]*`), suchte Vorkommen mit `\b`/`\w` (in JavaScript
// nur ASCII) und lehnte deshalb `Älter` ab bzw. fand `maß` in Ausdrücken nicht. Alle Stellen, die
// Namen prüfen oder suchen, nutzen jetzt diese eine Regel (Auftrag Teil B, 2026-11-13).
//
// UMD: im Browser `window.QsFeelName`, in Node/Bündeln über require.
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) root.QsFeelName = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
    'use strict';
    // Ein Name: Buchstabe oder _, danach Buchstaben, Ziffern, _
    const ID_SRC = '[\\p{L}_][\\p{L}\\p{N}_]*';
    const IDENT = new RegExp('^' + ID_SRC + '$', 'u');
    const LEAD = new RegExp('^' + ID_SRC, 'u');
    // Zeichen, die einen Namen fortsetzen (davor/danach darf keines stehen)
    const WORD = '[\\p{L}\\p{N}_$]';
    const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    function isIdentifier(name) { return IDENT.test(String(name == null ? '' : name).trim()); }
    // Name am Anfang eines Ausdrucks (z. B. Spaltenausdruck einer DMN-Tabelle) oder null
    function leading(text) { const m = LEAD.exec(String(text == null ? '' : text).trim()); return m ? m[0] : null; }
    // Vorkommen eines oder mehrerer Namen als eigener Name: nicht Teil eines längeren Namens
    // und nicht hinter einem Punkt (Eigenschaftszugriff `kunde.größe`). Eine Gruppe = der Name.
    function refRegex(names, flags) {
        const list = (Array.isArray(names) ? names : [names]).filter((n) => n != null && n !== '')
            .map(String).sort((a, b) => b.length - a.length).map(esc);
        if (!list.length) return /(?!)/u;
        return new RegExp('(?<![\\p{L}\\p{N}_$.])(' + list.join('|') + ')(?!' + WORD + ')', 'u' + (flags || '').replace(/u/g, ''));
    }
    function mentions(text, name) { return !!name && refRegex(name).test(String(text == null ? '' : text)); }
    // Alle Namen eines Ausdrucks; Gruppe 1 = „(“ dahinter (Funktionsaufruf). Global, Flag u.
    function scanRegex() { return new RegExp(ID_SRC + '(\\s*\\()?', 'gu'); }
    const INVALID_MSG = 'Name muss mit einem Buchstaben oder _ beginnen und darf nur Buchstaben, Ziffern und _ enthalten (Umlaute erlaubt).';
    return { ID_SRC, isIdentifier, leading, refRegex, mentions, scanRegex, INVALID_MSG };
});
