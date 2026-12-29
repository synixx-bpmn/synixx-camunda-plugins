// @ts-check
// SPDX-License-Identifier: MIT
// Copyright (c) 2024-2026 SmartBPM, Michael Ricken — Synixx-Werkzeugfamilie.
// Dieses Modul ist Teil der MIT-veröffentlichten Camunda-Modeler-Plugins
// (Repo synixx-camunda-plugins); die MIT-Lizenz gilt für DIESE Datei auch
// innerhalb des Synixx-Gesamtprojekts.
//
// FEEL scratchpad inside the FEEL reference: type an expression, see value, type and the reason for null.
//
// Bereich „Ausprobieren“ der FEEL-Referenz: Ausdruck eingeben, Ergebnis mit Datentyp sehen und bei
// `null` den Grund. Namen ohne Wert erscheinen von selbst als Felder.
//
//   QsFeelProbe.pruefe(ausdruck, werte, engine, funktionen) → Ergebnis (reine Rechnung, auch in Node)
//   QsFeelProbe.baue(engine, { funktionen, quellen }) → { el, setze(ausdruck, werte), fokus() }
//     weitere Angaben für andere Nutzer (dmn-probe.js): pruefe (eigene Rechnung), stand (eigener
//     Merker), id und titel des Felds, feste = { name: Beschriftung } für Felder, die immer da sind
//   QsFeelProbe.modellQuellen(modeler) → [{ name, werte, ausdruecke, poolId, aktiv }]: Startwerte je Pool und Werte
//     der Instanzen aus der Synixx-Simulation; ohne sie leer. Übernommen wird immer eine Kopie.
//
// engine = { evaluate, parse } aus feelin: im Browser window.QsFeelEngine (Simulations-Bündel bzw.
// Plugin-Entry). Ohne engine zeigt die Referenz den Bereich nicht an.
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) /** @type {any} */ (root).QsFeelProbe = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
    'use strict';

    // ---------- Werte ----------
    const ZEIT = [['date and time', 'Datum und Uhrzeit'], ['date', 'Datum'], ['time', 'Uhrzeit'],
        ['years and months duration', 'Dauer'], ['days and time duration', 'Dauer']];

    /** @param {any} v @param {any} E */
    function typVon(v, E) {
        if (v === null || v === undefined) return 'kein Wert';
        if (typeof v === 'number') return 'Zahl';
        if (typeof v === 'string') return 'Text';
        if (typeof v === 'boolean') return 'Wahrheitswert';
        if (Array.isArray(v)) return 'Liste';
        if (typeof v === 'function' || 'parameterNames' in v) return 'Funktion';
        if ('start included' in v) return 'Bereich';
        for (const [feel, name] of ZEIT) {
            try { if (E.evaluate('x instance of ' + feel, { x: v }).value === true) return name; } catch { /* nächster Typ */ }
        }
        // Datum/Zeit aus einem anderen Bündel derselben Bibliothek erkennt `instance of` nicht
        if (Object.prototype.toString !== v.toString) {
            const t = String(v);
            if (/^-?P/.test(t)) return 'Dauer';
            if (/^\d{4}-\d\d-\d\dT/.test(t)) return 'Datum und Uhrzeit';
            if (/^\d{4}-\d\d-\d\d$/.test(t)) return 'Datum';
            if (/^\d\d:\d\d/.test(t)) return 'Uhrzeit';
        }
        return 'Kontext';
    }
    const BAUER = /** @type {any} */ ({ Datum: 'date', Uhrzeit: 'time', 'Datum und Uhrzeit': 'date and time', Dauer: 'duration' });

    // Wert in FEEL-Schreibweise. eingabe = als wieder lesbarer Ausdruck: date("2026-05-28") statt 2026-05-28
    /** @param {any} v @param {any} E @param {boolean} [eingabe] @returns {string} */
    function alsFeel(v, E, eingabe) {
        const typ = typVon(v, E);
        if (typ === 'kein Wert') return 'null';
        if (typ === 'Text') return JSON.stringify(v);
        if (typ === 'Liste') return '[' + v.map((/** @type {any} */ x) => alsFeel(x, E, eingabe)).join(', ') + ']';
        if (typ === 'Funktion') return 'function(' + (v.parameterNames || []).join(', ') + ')';
        if (typ === 'Bereich') {
            const rand = (/** @type {any} */ x) => (x === null || x === undefined ? '' : alsFeel(x, E, eingabe));
            return (v['start included'] ? '[' : '(') + rand(v.start) + '..' + rand(v.end) + (v['end included'] ? ']' : ')');
        }
        if (typ === 'Kontext') {
            return '{' + Object.keys(v).map((k) => (/^[\p{L}_][\p{L}\p{N}_]*$/u.test(k) ? k : JSON.stringify(k)) + ': ' + alsFeel(v[k], E, eingabe)).join(', ') + '}';
        }
        if (eingabe && BAUER[typ]) return BAUER[typ] + '(' + JSON.stringify(String(v)) + ')';
        return String(v);
    }

    // Eingabe eines Wertefelds: FEEL; was kein FEEL ist, gilt als Text (Zahl mit Komma als Zahl).
    /** @param {any} text @param {any} E @returns {{leer?: boolean, wert?: any}} */
    function liesWert(text, E) {
        const t = String(text == null ? '' : text).trim();
        if (!t) return { leer: true };
        if (/^-?\d+,\d+$/.test(t)) return { wert: Number(t.replace(',', '.')) };
        try {
            const r = E.evaluate(t, {});
            if (!(r.warnings || []).length) return { wert: r.value };
        } catch { /* kein FEEL → Text */ }
        return { wert: t };
    }

    // ---------- Begründung ----------
    /** @param {string} a @param {string} b */
    function abstand(a, b) {
        let vor = Array.from({ length: b.length + 1 }, (_, i) => i);
        for (let i = 1; i <= a.length; i++) {
            const neu = [i];
            for (let j = 1; j <= b.length; j++) neu[j] = Math.min(vor[j] + 1, neu[j - 1] + 1, vor[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
            vor = neu;
        }
        return vor[b.length];
    }
    /** @param {string} name @param {string[]} funktionen */
    function aehnlich(name, funktionen) {
        const n = name.toLowerCase();
        return funktionen.find((f) => f.startsWith(n + ' '))
            || funktionen.map((f) => ({ f, d: abstand(n, f) })).filter((x) => x.d <= (n.length > 4 ? 2 : 1)).sort((a, b) => a.d - b.d).map((x) => x.f)[0] || '';
    }

    const RECHNEN = { add: 'addieren', subtract: 'subtrahieren', multiply: 'multiplizieren', divide: 'dividieren' };

    // Warnung von feelin → { art, name?, text }
    /** @param {any} w @param {string} expr @param {any} E @param {string[]} funktionen */
    function deute(w, expr, E, funktionen) {
        const p = w.position || { from: 0, to: 0 }, stelle = expr.slice(p.from, p.to), v = (w.details && w.details.values) || {};
        if (w.type === 'NO_VARIABLE_FOUND') {
            if (/^\s*\(/.test(expr.slice(p.to))) {
                const besser = aehnlich(stelle, funktionen);
                return { art: 'funktion', name: stelle, text: 'Die Funktion „' + stelle + '“ gibt es nicht.' + (besser ? ' Meinst du „' + besser + '“?' : '') };
            }
            return { art: 'name', name: stelle, text: '„' + stelle + '“ hat keinen Wert.' };
        }
        if (w.type === 'NO_FUNCTION_FOUND') return { art: 'folge', text: '' };
        if (w.type === 'INVALID_TYPE' && 'left' in v && 'right' in v) {
            const op = String(w.message).match(/^Can't (\w+)/), verb = /** @type {any} */ (RECHNEN)[op ? op[1] : ''] || 'verrechnen';
            if (v.left === null || v.right === null) return { art: 'folge', text: 'Mit null (kein Wert) lässt sich nicht rechnen.' };
            return { art: 'typ', text: typVon(v.left, E) + ' und ' + typVon(v.right, E) + ' lassen sich nicht ' + verb + ': ' + alsFeel(v.left, E) + ' und ' + alsFeel(v.right, E) + '.' };
        }
        if (w.type === 'NO_CONTEXT_ENTRY_FOUND' || w.type === 'NO_PROPERTY_FOUND') {
            if (v.target === null) return { art: 'folge', text: '„' + stelle + '“ lässt sich nicht lesen, davor steht null (kein Wert).' };
            return { art: 'eintrag', text: 'Einen Eintrag „' + stelle + '“ gibt es dort nicht.' };
        }
        if (w.type === 'INVALID_ARGUMENTS') {
            const f = stelle.split('(')[0].trim();
            return { art: 'eingabe', text: 'from' in v ? alsFeel(v.from, E) + ' ist keine gültige Eingabe für „' + f + '“.' : 'Die Eingaben passen nicht zu „' + f + '“.' };
        }
        return { art: 'sonst', text: String(w.message || '') };
    }

    /** @param {any} e @param {string} expr @returns {{von: number, bis: number, text: string}} */
    function deuteFehler(e, expr) {
        const p = (e && e.position) || { from: 0, to: 0 };
        const ende = !expr.slice(p.to).trim() && (p.from === p.to || /^Incomplete/.test(String(e && e.message)));
        return { von: p.from, bis: p.to, text: ende ? 'Der Ausdruck ist noch nicht vollständig.' : 'Diese Stelle ist kein gültiges FEEL.' };
    }

    // Was feelin nicht meldet: Vergleich verschiedener Datentypen, Teilen durch 0, unpassende Eingaben.
    /** @param {string} expr @param {any} ctx @param {any} E @param {boolean} istNull */
    function untersuche(expr, ctx, E, istNull) {
        const out = /** @type {string[]} */ ([]);
        const wert = (/** @type {any} */ n) => { try { return E.evaluate(expr.slice(n.from, n.to), ctx).value; } catch { return null; } };
        const kinder = (/** @type {any} */ n) => { const l = []; for (let c = n.firstChild; c; c = c.nextSibling) l.push(c); return l; };
        try {
            E.parse(expr, ctx).iterate({ enter() {}, leave(/** @type {any} */ ref) {
                const k = kinder(ref.node);
                if (ref.name === 'Comparison' && k.length === 3 && k[1].name === 'CompareOp') {
                    const a = wert(k[0]), b = wert(k[2]);
                    if (a === null || b === null) return;
                    const ta = typVon(a, E), tb = typVon(b, E);
                    if (ta !== tb) out.push(ta + ' und ' + tb + ' lassen sich nicht vergleichen: ' + alsFeel(a, E) + ' ' + expr.slice(k[1].from, k[1].to) + ' ' + alsFeel(b, E) + '.');
                } else if (istNull && ref.name === 'ArithmeticExpression' && k.length === 3 && expr.slice(k[1].from, k[1].to) === '/' && wert(k[2]) === 0) {
                    out.push('Durch 0 lässt sich nicht teilen.');
                } else if (istNull && !out.length && ref.name === 'FunctionInvocation' && wert(ref) === null) {
                    out.push('„' + expr.slice(ref.from, ref.to).split('(')[0].trim() + '“ liefert mit diesen Eingaben keinen Wert. Meist passt der Datentyp nicht, oder das Gesuchte fehlt.');
                }
            } });
        } catch { /* ohne Baum keine Zusatzangabe */ }
        return out;
    }

    /** @param {any} v @returns {boolean} */
    function enthaeltNull(v) { return v === null || v === undefined || (Array.isArray(v) && v.some(enthaeltNull)); }

    // Kommt der Name als eigenes Wort außerhalb von Texten vor?
    /** @param {string} expr @param {string} name */
    function kommtVor(expr, name) {
        const ohneText = expr.replace(/"(?:[^"\\]|\\.)*"/g, '""');
        const n = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp('(?<![\\p{L}\\p{N}_.])' + n + '(?![\\p{L}\\p{N}_])', 'u').test(ohneText);
    }

    // werte = { name: Text des Felds }. Ergebnis: { leer } | { fehler: {text, von, bis} } |
    // { text, typ, gruende: [], namen: [] }; namen = Felder, die der Ausdruck braucht.
    /** @param {any} ausdruck @param {any} werte @param {any} E @param {string[]} [funktionen] @returns {any} */
    function pruefe(ausdruck, werte, E, funktionen) {
        const expr = String(ausdruck == null ? '' : ausdruck).replace(/^(\s*)=/, '$1 '), alle = werte || {};
        const bekannt = Object.keys(alle).filter((n) => kommtVor(expr, n));
        if (!expr.trim()) return { leer: true, namen: [] };
        const ctx = /** @type {any} */ ({});
        for (const n of bekannt) { const w = liesWert(alle[n], E); if (!w.leer) ctx[n] = w.wert; }
        let r;
        try { r = E.evaluate(expr, ctx); } catch (e) { return { namen: bekannt, fehler: deuteFehler(e, expr) }; }
        const gedeutet = (r.warnings || []).map((/** @type {any} */ w) => deute(w, expr, E, funktionen || []));
        const namen = [...new Set(bekannt.concat(gedeutet.filter((/** @type {any} */ g) => g.art === 'name').map((/** @type {any} */ g) => g.name)))];
        const istNull = enthaeltNull(r.value);
        // Folgefehler (Rechnen mit null) nur nennen, wenn keine Ursache bekannt ist
        const ursachen = gedeutet.filter((/** @type {any} */ g) => g.art !== 'folge');
        let gruende = (ursachen.length ? ursachen : gedeutet).map((/** @type {any} */ g) => g.text).filter(Boolean);
        gruende = [...new Set(gruende.concat(untersuche(expr, ctx, E, istNull && !gruende.length)))];
        if (istNull && !gruende.length) gruende = ['null heißt in FEEL: kein Wert.'];
        return { namen, gruende, text: alsFeel(r.value, E), typ: typVon(r.value, E) };
    }

    // ---------- Werte aus dem Modell ----------
    /** @param {any} modeler @returns {{name: string, werte: any, ausdruecke: any}[]} */
    function modellQuellen(modeler) {
        const out = /** @type {any[]} */ ([]);
        try {
            const vs = modeler.get('qsVariablesService', false), reg = modeler.get('elementRegistry', false);
            if (!vs || !reg) return out;
            const fns = vs.getProcessDecls().funcs;
            const dazu = (/** @type {string} */ name, /** @type {any} */ werte, /** @type {any} */ poolId, /** @type {any} */ aktiv = false) => {
                const ausdruecke = /** @type {any} */ ({});
                for (const f of fns) if (!poolId || !f.poolId || f.poolId === poolId) ausdruecke[f.name] = f.expression;
                if (Object.keys(werte).length) out.push({ name, werte, ausdruecke, poolId, aktiv: !!aktiv });
            };
            // laufende und beendete Fälle zuerst: wer gerade simuliert, meint meist diese Werte
            // (in der Kompaktansicht läuft die Simulation in deren Kopie)
            const w = /** @type {any} */ (window), kopie = w.QsCompactView && w.QsCompactView.copy(modeler), sim = kopie ? kopie.get('qsVariablesService') : vs;
            const titel = (/** @type {any} */ i) => 'Instanz ' + i.seq + (i.poolName && i.poolName !== i.poolId ? ' · ' + i.poolName : '');
            for (const i of sim.getInstances()) if (i.poolId) dazu(titel(i) + ' (läuft)', sim.getValuesForInstance(i.id), i.poolId, i.id === sim.getActiveInstanceId());
            for (const i of sim.getEndedInstances()) dazu(titel(i) + ' (beendet)', i.values, i.poolId);
            const pools = reg.filter((/** @type {any} */ e) => e.type === 'bpmn:Participant');
            for (const p of pools.length ? pools : reg.filter((/** @type {any} */ e) => e.type === 'bpmn:Process').slice(0, 1)) {
                dazu('Startwerte' + (pools.length ? ' · ' + (p.businessObject.name || p.id) : ''), vs.getStartValues(p), p.id);
            }
        } catch { /* ohne Synixx-Simulation keine Quellen */ }
        return out;
    }
    // Quelle → Texte für die Felder; Funktionen mit ihrem Ausdruck, null = Feld leer
    /** @param {{werte: any, ausdruecke?: any}} q @param {any} E */
    function alsTexte(q, E) {
        const out = /** @type {any} */ ({}), aus = q.ausdruecke || {};
        for (const n of Object.keys(q.werte)) {
            const v = q.werte[n];
            if (v === null || v === undefined) out[n] = '';
            else if (typVon(v, E) === 'Funktion') { if (aus[n]) out[n] = aus[n]; } else out[n] = alsFeel(v, E, true);
        }
        return out;
    }

    // ---------- Oberfläche ----------
    const CSS = `
        .qs-fprobe { padding: 8px 12px 10px; border-top: 1px solid var(--qs-panel-2,#1e293b); display: grid; gap: 6px; }
        .qs-fprobe[hidden] { display: none; }
        .qs-fprobe-z { display: grid; grid-template-columns: 74px minmax(0, 1fr); gap: 8px; align-items: start; }
        .qs-fprobe-z[hidden] { display: none; }
        .qs-fprobe-z > label, .qs-fprobe-z > .qs-fprobe-k { color: var(--qs-text-dim,#cbd5e1); padding-top: 5px; }
        .qs-fprobe textarea, .qs-fprobe input {
            width: 100%; box-sizing: border-box; background: var(--qs-panel,#1a1d22); color: var(--qs-text,#e6e8eb);
            border: 1px solid var(--qs-border,#334155); border-radius: 4px; padding: 4px 7px;
            font: 12px/1.5 ui-monospace, Menlo, monospace; }
        .qs-fprobe textarea { resize: none; overflow: auto; max-height: 120px; }
        .qs-fprobe-werte { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 6px; max-height: 110px; overflow: auto; }
        .qs-fprobe-wert { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 6px; align-items: center;
            font: 12px/1.5 ui-monospace, Menlo, monospace; }
        .qs-fprobe-modell { display: flex; gap: 8px; align-items: baseline; flex-wrap: wrap; }
        .qs-fprobe-modell[hidden] { display: none; }
        .qs-fprobe-werte:not(:empty) + .qs-fprobe-modell { margin-top: 6px; }
        .qs-fprobe-modell select { font: inherit; max-width: 100%; background: var(--qs-panel,#1a1d22); color: var(--qs-text,#e6e8eb);
            border: 1px solid var(--qs-border,#334155); border-radius: 4px; padding: 3px 6px; }
        .qs-fprobe-info { color: var(--qs-text-dim,#cbd5e1); font-size: 11px; flex: 1; min-width: 160px; }
        .qs-fprobe-erg { background: color-mix(in srgb, var(--qs-accent,#7dd3fc) 10%, var(--qs-panel,#1a1d22)); color: var(--qs-text,#e6e8eb);
            border: 1px solid color-mix(in srgb, var(--qs-accent,#7dd3fc) 30%, var(--qs-panel,#1a1d22)); border-radius: 4px;
            padding: 4px 7px; display: flex; gap: 10px; align-items: baseline; min-height: 20px; max-height: 110px; overflow: auto; }
        .qs-fprobe-wertaus { flex: 1; min-width: 0; font: 12px/1.5 ui-monospace, Menlo, monospace; white-space: pre-wrap; overflow-wrap: anywhere; }
        .qs-fprobe-wertaus mark { background: none; color: inherit; text-decoration: underline wavy var(--qs-red,#f87171); text-underline-offset: 3px; }
        .qs-fprobe-typ { color: var(--qs-text-dim,#cbd5e1); white-space: nowrap; }
        .qs-fprobe-grund { color: var(--qs-text,#e6e8eb); margin-top: 4px; }
        .qs-fprobe-hinw { color: var(--qs-text-dim,#94a3b8); font-size: 11px; }
    `;
    // bleibt bis zum Neuladen: das Fenster wird bei jedem Öffnen neu gebaut
    const standFeel = { ausdruck: 'if betrag > 100 then "Rabatt" else "kein Rabatt"', werte: /** @type {any} */ ({ betrag: '120' }) };

    /** @param {string} tag @param {string} [klasse] @param {string} [text] @returns {any} */
    function knoten(tag, klasse, text) {
        const n = document.createElement(tag);
        if (klasse) n.className = klasse;
        if (text) n.textContent = text;
        return n;
    }

    /** @param {any} E @param {{funktionen?: string[], quellen?: () => {name: string, werte: any, ausdruecke?: any}[], pruefe?: any, stand?: any, id?: string, titel?: string, feste?: any}} [opts] */
    function baue(E, opts) {
        const stand = (opts && opts.stand) || standFeel, feste = (opts && opts.feste) || {}, rechnung = (opts && opts.pruefe) || pruefe;
        if (!document.getElementById('qs-fprobe-css')) {
            const s = knoten('style', '', CSS); s.id = 'qs-fprobe-css'; document.head.appendChild(s);
        }
        const el = knoten('div', 'qs-fprobe');
        const zeile = (/** @type {string} */ titel, /** @type {any} */ inhalt, /** @type {string} */ id) => {
            const z = knoten('div', 'qs-fprobe-z'), k = knoten(id ? 'label' : 'div', 'qs-fprobe-k', titel);
            if (id) { inhalt.id = id; k.htmlFor = id; }
            z.append(k, inhalt); el.appendChild(z); return z;
        };
        const feld = knoten('textarea'); feld.rows = 1; feld.spellcheck = false; feld.value = stand.ausdruck;
        zeile((opts && opts.titel) || 'Ausdruck', feld, (opts && opts.id) || 'qs-fprobe-ausdruck');
        const werte = knoten('div', 'qs-fprobe-werte'), modell = knoten('div', 'qs-fprobe-modell'), werteBox = knoten('div');
        werteBox.append(werte, modell);
        const werteZ = zeile('Werte', werteBox, '');
        const box = knoten('div'), erg = knoten('div', 'qs-fprobe-erg'), grund = knoten('div', 'qs-fprobe-grund');
        erg.setAttribute('role', 'status');
        box.append(erg, grund);
        zeile('Ergebnis', box, '');
        el.appendChild(knoten('div', 'qs-fprobe-hinw', 'Gerechnet mit feelin, der FEEL-Bibliothek von Synixx. Camunda 8 kann in Einzelfällen abweichen.'));

        function hoehe() { feld.style.height = 'auto'; if (feld.scrollHeight) feld.style.height = (feld.scrollHeight + 2) + 'px'; }

        // Vorhandene Felder bleiben stehen (Eingabe und Fokus), nur Neues kommt dazu bzw. fällt weg.
        function zeichneFelder(/** @type {string[]} */ namen) {
            for (const f of [...werte.children]) if (!namen.includes(f.dataset.name)) f.remove();
            for (const n of namen) {
                if ([...werte.children].some((f) => f.dataset.name === n)) continue;
                const f = knoten('label', 'qs-fprobe-wert'), i = knoten('input');
                f.dataset.name = n; i.value = stand.werte[n] || ''; i.spellcheck = false; i.placeholder = '5, "Text", true';
                i.addEventListener('input', () => { stand.werte[n] = i.value; rechne(); });
                f.append(knoten('span', '', (feste[n] || n) + ' ='), i); werte.appendChild(f);
            }
            werteZ.hidden = !namen.length && modell.hidden;
        }

        // „Aus dem Modell übernehmen“: Auswahl der Quelle, gefüllt beim Öffnen des Fensters und bei jedem Zugriff
        const wahl = knoten('select'), info = knoten('span', 'qs-fprobe-info');
        wahl.setAttribute('aria-label', 'Werte aus dem Modell übernehmen'); info.setAttribute('role', 'status');
        modell.append(wahl, info);
        let quellen = /** @type {any[]} */ ([]);
        function fuelleWahl() {
            quellen = opts && opts.quellen ? opts.quellen() : [];
            const kopf = knoten('option', '', 'Aus dem Modell übernehmen …'); kopf.value = '';
            wahl.replaceChildren(kopf, ...quellen.map((q, i) => { const o = knoten('option', '', q.name); o.value = String(i); return o; }));
            modell.hidden = !quellen.length;
            werteZ.hidden = modell.hidden && !werte.children.length;
        }
        wahl.addEventListener('mousedown', fuelleWahl); wahl.addEventListener('focus', fuelleWahl);
        el.addEventListener('pointerenter', () => { if (document.activeElement !== wahl) fuelleWahl(); });
        wahl.addEventListener('change', () => {
            const alt = wahl.value === '' ? null : quellen[Number(wahl.value)];
            if (!alt || !opts || !opts.quellen) return;
            // frisch lesen: in einer laufenden Simulation ändern sich die Werte auch bei offener Liste
            nimm(opts.quellen().find((x) => x.name === alt.name) || alt);
        });
        function nimm(/** @type {any} */ q) {
            const neu = alsTexte(q, E), namen = Object.keys(neu);
            Object.assign(stand.werte, neu);
            for (const f of [...werte.children]) if (f.dataset.name in neu) f.querySelector('input').value = neu[f.dataset.name];
            wahl.value = '';
            info.textContent = q.name + ' übernommen: ' + namen.slice(0, 6).join(', ') + (namen.length > 6 ? ' und ' + (namen.length - 6) + ' weitere' : '') + '.';
            info.title = namen.join(', ');
            rechne();
        }
        fuelleWahl();

        function rechne() {
            stand.ausdruck = feld.value; hoehe();
            const r = rechnung(feld.value, stand.werte, E, (opts && opts.funktionen) || []);
            zeichneFelder(r.namen);
            const aus = knoten('span', 'qs-fprobe-wertaus');
            if (r.leer) aus.textContent = '';
            else if (r.fehler) {
                const a = feld.value, bis = Math.max(r.fehler.bis, r.fehler.von);
                aus.append(a.slice(0, r.fehler.von), knoten('mark', '', a.slice(r.fehler.von, bis) || ' … '), a.slice(bis));
            } else aus.textContent = r.text;
            erg.replaceChildren(aus);
            if (r.typ) erg.appendChild(knoten('span', 'qs-fprobe-typ', r.typ));
            grund.replaceChildren(...(r.fehler ? [r.fehler.text] : (r.gruende || [])).map((/** @type {string} */ t) => knoten('div', '', t)));
            el.dataset.zustand = r.leer ? 'leer' : r.fehler ? 'fehler' : r.typ === 'kein Wert' ? 'null' : r.trifft === false ? 'nein' : 'ok';
        }
        // Beim Tippen kurz warten, sonst entsteht für jeden Zwischenstand eines Namens ein Feld
        let uhr = /** @type {any} */ (0);
        feld.addEventListener('input', () => { hoehe(); clearTimeout(uhr); uhr = setTimeout(rechne, 250); });
        rechne();
        return {
            el,
            setze(/** @type {string} */ ausdruck, /** @type {any} */ neu) {
                clearTimeout(uhr); feld.value = ausdruck; Object.assign(stand.werte, neu || {});
                for (const f of [...werte.children]) if (neu && f.dataset.name in neu) f.querySelector('input').value = neu[f.dataset.name];
                rechne();
            },
            // Werte eines Pools übernehmen: laufende Instanz (die aktive zuerst), sonst beendete, sonst Startwerte
            ausPool(/** @type {any} */ poolId) {
                fuelleWahl();
                const l = quellen.filter((x) => !poolId || x.poolId === poolId), q = l.find((x) => x.aktiv) || l[0];
                if (q) nimm(q);
            },
            fokus() { hoehe(); feld.focus(); feld.setSelectionRange(feld.value.length, feld.value.length); },
        };
    }

    return { pruefe, baue, liesWert, alsFeel, typVon, alsTexte, modellQuellen, deute, deuteFehler, untersuche, kommtVor };
});
