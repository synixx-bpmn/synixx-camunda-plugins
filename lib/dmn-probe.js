// @ts-check
// SPDX-License-Identifier: MIT
// Copyright (c) 2024-2026 SmartBPM, Michael Ricken — Synixx-Werkzeugfamilie.
// Dieses Modul ist Teil der MIT-veröffentlichten Camunda-Modeler-Plugins
// (Repo synixx-camunda-plugins); die MIT-Lizenz gilt für DIESE Datei auch
// innerhalb des Synixx-Gesamtprojekts.
//
// Decision-table cell scratchpad inside the DMN reference: does this input cell match a value, and if not, why?
//
// Bereich „Ausprobieren“ der DMN-Referenz: eine Eingangszelle gegen einen Eingabewert prüfen
// („trifft zu“ oder „trifft nicht zu“, mit Grund) oder eine Ergebniszelle ausrechnen.
//
//   QsDmnProbe.pruefeZelle(zelle, werte, engine, funktionen) → Ergebnis (reine Rechnung, auch in Node);
//     werte['?'] = Text des Eingabewerts, übrige Einträge = Namen, die die Zelle verwendet
//   QsDmnProbe.baue(engine, { funktionen, quellen }) → { el, setze(probe), fokus() }
//     probe = { zelle, wert, werte } oder { ergebnis, werte }
//
// Aufbau, Felder und Begründungen kommen aus feel-probe.js (lädt davor).
// engine wie dort, zusätzlich { unaryTest, parseTests }.
/* global require */
(function (root, factory) {
    const api = factory(typeof module === 'object' && module.exports ? require('./feel-probe.js') : /** @type {any} */ (root).QsFeelProbe);
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) /** @type {any} */ (root).QsDmnProbe = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function (/** @type {any} */ F) {
    'use strict';

    /** @param {any} n @returns {any[]} */
    function kinder(n) { const l = []; for (let c = n.firstChild; c; c = c.nextSibling) l.push(c); return l; }

    // Häufige Schreibweisen aus Formeln, die eine Eingangszelle nicht kennt
    /** @param {string} z */
    function schreibweise(z) {
        const zw = z.match(/^between\s+(.+?)\s+and\s+(.+)$/i);
        if (zw) return 'Einen Bereich schreibt die Zelle als [' + zw[1] + '..' + zw[2] + '].';
        if (/^in\s*[[(]/i.test(z)) return 'Das Wort „in“ entfällt, in der Zelle steht nur ' + z.replace(/^in\s*/i, '') + '.';
        return '';
    }

    // Was feelin still als „trifft nicht zu“ wertet: anderer Datentyp, „> 18 and < 65“
    /** @param {string} z @param {any} ctx @param {any} E */
    function untersuche(z, ctx, E) {
        const typen = /** @type {string[]} */ ([]), hinweise = /** @type {string[]} */ ([]);
        let offen = 0;
        const text = (/** @type {any} */ n) => z.slice(n.from, n.to);
        const wert = (/** @type {any} */ n) => { try { return E.evaluate(text(n), ctx).value; } catch { return null; } };
        const merke = (/** @type {any} */ n) => {
            const v = wert(n), typ = F.typVon(v, E);
            if (['kein Wert', 'Liste', 'Kontext', 'Funktion', 'Bereich'].includes(typ)) offen++; else typen.push(typ);
        };
        try {
            E.parseTests(z, ctx).iterate({ enter(/** @type {any} */ ref) {
                if (ref.name !== 'PositiveUnaryTest') return;
                let k = kinder(ref.node);
                if (k.length === 1 && k[0].name === 'SimplePositiveUnaryTest') k = kinder(k[0]);
                const [a, b] = k;
                if (a && a.name === 'CompareOp' && b) {
                    if (b.name === 'Conjunction' || b.name === 'Disjunction') {
                        const teile = kinder(b), und = b.name === 'Conjunction';
                        const zweiter = teile[teile.length - 1], ohne = zweiter && /^[<>=!]/.test(text(zweiter));
                        if (ohne) hinweise.push(und ? 'Beide Vergleiche brauchen den Eingabewert: ? ' + text(a) + ' ' + text(teile[0]) + ' and ? ' + text(zweiter) + '.'
                            : 'Mehrere Möglichkeiten trennt die Zelle mit Komma: ' + text(a) + ' ' + text(teile[0]) + ', ' + text(zweiter) + '.');
                        offen++;
                    } else merke(b);
                } else if (a && a.name === 'Interval') {
                    const grenzen = kinder(a).filter((n) => !/^(\[|\]|\(|\)|\.\.)$/.test(n.name));
                    if (grenzen[0]) merke(grenzen[0]); else offen++;
                } else if (a && !/\?/.test(text(a))) merke(a);
                else offen++;
            } });
        } catch { /* ohne Baum keine Zusatzangabe */ }
        const ein = F.typVon(ctx['?'], E);
        if (!offen && typen.length && !typen.includes(ein)) {
            hinweise.push('Die Zelle prüft auf ' + [...new Set(typen)].join(' oder ') + ', der Eingabewert ist ' + ein + ': ' + F.alsFeel(ctx['?'], E) + '.');
        }
        return hinweise;
    }

    // Ergebnis: { leer } | { fehler } | { trifft, text, gruende, namen }; namen beginnt mit '?' (Eingabewert)
    /** @param {any} zelle @param {any} werte @param {any} E @param {string[]} [funktionen] @returns {any} */
    function pruefeZelle(zelle, werte, E, funktionen) {
        const roh = String(zelle == null ? '' : zelle), z = roh.trim(), alle = werte || {};
        const bekannt = Object.keys(alle).filter((n) => n !== '?' && F.kommtVor(z, n));
        const fertig = (/** @type {boolean} */ trifft, /** @type {string[]} */ gruende, /** @type {string[]} */ namen) => ({
            namen: ['?'].concat(namen), trifft, text: trifft ? 'trifft zu' : 'trifft nicht zu', gruende: [...new Set(gruende)] });
        if (!z || z === '-') return fertig(true, ['Eine leere Zelle oder ein Strich passt immer.'], []);
        const ctx = /** @type {any} */ ({ '?': null }), ein = F.liesWert(alle['?'], E);
        if (!ein.leer) ctx['?'] = ein.wert;
        for (const n of bekannt) { const w = F.liesWert(alle[n], E); if (!w.leer) ctx[n] = w.wert; }
        let r;
        try { r = E.unaryTest(z, ctx); } catch (e) {
            const f = F.deuteFehler(e, z), ab = roh.indexOf(z), rat = schreibweise(z);
            return { namen: ['?'].concat(bekannt), fehler: { von: f.von + ab, bis: f.bis + ab, text: rat || f.text } };
        }
        const trifft = r.value === true, istText = typeof ctx['?'] === 'string';
        const gedeutet = (r.warnings || []).map((/** @type {any} */ w) => F.deute(w, z, E, funktionen || []));
        const fehlend = gedeutet.filter((/** @type {any} */ g) => g.art === 'name').map((/** @type {any} */ g) => g.name).filter((/** @type {string} */ n) => n !== '?');
        const namen = [...new Set(bekannt.concat(fehlend))];
        if (ein.leer) return fertig(trifft, trifft ? [] : ['Der Eingabewert fehlt.'], namen);
        const ursachen = gedeutet.filter((/** @type {any} */ g) => g.art !== 'folge');
        let gruende = (ursachen.length ? ursachen : gedeutet).map((/** @type {any} */ g) => (
            g.art === 'name' && istText && g.name !== '?' ? g.text + ' Als Text gehört es in Anführungszeichen: "' + g.name + '".' : g.text)).filter(Boolean);
        // bei not(…) trifft eine Zelle mit falschem Datentyp immer zu, auch das bleibt sonst unbemerkt
        if (!gruende.length && (!trifft || /^not\s*\(/.test(z))) {
            const tag = String(alle['?']).trim();
            gruende = /^\d{4}-\d\d-\d\d$/.test(tag) ? ['Der Eingabewert wird als Rechnung gelesen. Ein Datum schreibt man date("' + tag + '").'] : untersuche(z, ctx, E);
            if (!gruende.length) gruende = F.untersuche(z, ctx, { evaluate: E.evaluate, parse: E.parseTests }, true);
        }
        return fertig(trifft, gruende, namen);
    }

    const CSS = `
        .qs-dprobe-arten { display: flex; gap: 6px; padding: 8px 12px 0; border-top: 1px solid var(--qs-panel-2,#1e293b); }
        .qs-dprobe[hidden] { display: none; }
        .qs-dprobe .qs-fprobe { border-top: 0; }
        .qs-dprobe-arten button { font: inherit; padding: 3px 10px; border-radius: 4px; cursor: pointer; background: none;
            color: var(--qs-text,#e6e8eb); border: 1px solid var(--qs-border,#334155); }
        .qs-dprobe-arten button[aria-pressed="true"] { background: var(--qs-accent,#7dd3fc); border-color: var(--qs-accent,#7dd3fc); color: var(--qs-on-accent,#0a1f29); }
    `;
    // für „Meinst du …?“ bei einem unbekannten Funktionsnamen
    const FUNKTIONEN = ['starts with', 'ends with', 'contains', 'matches', 'list contains', 'string length', 'upper case', 'lower case', 'substring',
        'count', 'sum', 'min', 'max', 'mean', 'date', 'time', 'date and time', 'duration', 'number', 'string', 'today', 'now', 'day of week',
        'floor', 'ceiling', 'round half up', 'abs', 'modulo', 'even', 'odd', 'not', 'is defined'];
    // bleibt bis zum Neuladen: das Fenster wird bei jedem Öffnen neu gebaut
    const stand = {
        art: 'zelle',
        zelle: { ausdruck: '[18..65]', werte: /** @type {any} */ ({ '?': '22' }) },
        ergebnis: { ausdruck: 'preis * (1 - rabatt / 100)', werte: /** @type {any} */ ({ preis: '200', rabatt: '15' }) },
    };

    /** @param {any} E @param {any} [opts] */
    function baue(E, opts) {
        if (!document.getElementById('qs-dprobe-css')) {
            const s = document.createElement('style'); s.id = 'qs-dprobe-css'; s.textContent = CSS; document.head.appendChild(s);
        }
        const o = { funktionen: FUNKTIONEN, ...(opts || {}) }, el = document.createElement('div');
        el.className = 'qs-dprobe';
        const leiste = document.createElement('div');
        leiste.className = 'qs-dprobe-arten'; leiste.setAttribute('role', 'group'); leiste.setAttribute('aria-label', 'Art der Zelle');
        const teile = /** @type {any} */ ({
            zelle: F.baue(E, { ...o, stand: stand.zelle, id: 'qs-dprobe-zelle', titel: 'Zelle', feste: { '?': 'Eingabewert' }, pruefe: pruefeZelle }),
            ergebnis: F.baue(E, { ...o, stand: stand.ergebnis, id: 'qs-dprobe-ergebnis', titel: 'Zelle' }),
        });
        const knoepfe = [['zelle', 'Eingangszelle'], ['ergebnis', 'Ergebniszelle']].map(([art, name]) => {
            const b = document.createElement('button');
            b.type = 'button'; b.dataset.art = art; b.textContent = name;
            b.addEventListener('click', () => { zeige(art); teile[art].fokus(); });
            leiste.appendChild(b); return b;
        });
        function zeige(/** @type {string} */ art) {
            stand.art = art;
            for (const k of Object.keys(teile)) teile[k].el.hidden = k !== art;
            for (const b of knoepfe) b.setAttribute('aria-pressed', String(b.dataset.art === art));
        }
        el.append(leiste, teile.zelle.el, teile.ergebnis.el);
        zeige(stand.art);
        return {
            el,
            setze(/** @type {any} */ probe) {
                const art = 'zelle' in probe ? 'zelle' : 'ergebnis';
                zeige(art);
                teile[art].setze(probe[art], art === 'zelle' ? { ...probe.werte, '?': probe.wert } : probe.werte);
            },
            fokus() { teile[stand.art].fokus(); },
        };
    }

    return { pruefeZelle, baue, FUNKTIONEN };
});
