// SPDX-License-Identifier: MIT
// Framework-agnostische DMN-Eval-Helpers (FEEL + DRG-Parsing + DRD-Highlight).
// Wird sowohl vom Browser-Bundle (scripts/dmn-editor-entry.js) als auch
// vom Camunda-Modeler-Plugin (scripts/cm-plugin-dmn-tester-entry.js) importiert.
// Keine dmn-js Modeler/Viewer-Imports hier — diese Datei laesst sich in jedem
// dmn-js-Setup einsetzen (oder ganz ohne, fuer pure Eval).

import { evaluate, unaryTest, parseExpression, parseUnaryTests } from 'feelin';
// Gemeinsame Namensregel (UMD, setzt globalThis.QsFeelName — als ES-Modul ohne module.exports)
import './qs-feel-name.js';
const FEELNAME = globalThis.QsFeelName;

// ---- FEEL-Wrapper ----------------------------------------------------------
// feelin liefert immer { value, warnings } — Helfer zum Entpacken.
function _feelEval(expr, ctx) {
    const r = evaluate(expr, ctx);
    return r && Object.prototype.hasOwnProperty.call(r, 'value') ? r.value : r;
}
function _feelTest(cell, ctx) {
    const r = unaryTest(cell, ctx);
    return r && Object.prototype.hasOwnProperty.call(r, 'value') ? r.value : !!r;
}

// ---- Single-Table-Eval -----------------------------------------------------
// table = { hitPolicy, inputs: [{ id, label, expression }], outputs: [{ id, name, label }],
//           rules: [{ inputEntries: [string], outputEntries: [string] }] }
// inputValues = { [inputLabel oder id]: value }
// → { matchedRules: [ruleIndex], outputs: [{outputKey: value}] (gefiltert nach hitPolicy) }
function evaluateDecisionTable(table, inputValues) {
    const ruleMatches = [];
    for (let i = 0; i < table.rules.length; i++) {
        const rule = table.rules[i];
        let allMatch = true;
        for (let c = 0; c < table.inputs.length; c++) {
            const cell = rule.inputEntries[c];
            if (cell == null || cell.trim() === '' || cell.trim() === '-') continue; // wildcard
            const inp = table.inputs[c];
            // Lookup des aktuellen Input-Wertes: erst expression-Key (FEEL-
            // Variablenname), dann label, dann id. Wenn nichts passt: die
            // inputExpression als FEEL gegen den Kontext auswerten — so loesen
            // sich verkettete DRG-Referenzen auf.
            let value = (inp.expression && inputValues[inp.expression] !== undefined) ? inputValues[inp.expression]
                        : (inputValues[inp.label] !== undefined) ? inputValues[inp.label]
                        : (inputValues[inp.id] !== undefined) ? inputValues[inp.id]
                        : undefined;
            if (value === undefined && inp.expression) {
                try { value = _feelEval(inp.expression, inputValues); } catch (e) { value = undefined; }
            }
            try {
                const ok = _feelTest(cell, { '?': value, ...inputValues });
                if (!ok) { allMatch = false; break; }
            } catch (err) {
                allMatch = false; break;
            }
        }
        if (allMatch) ruleMatches.push(i);
    }
    const hp = (table.hitPolicy || 'UNIQUE').toUpperCase().replace(/\s+/g, ' ');
    const isCollectLike = (hp === 'COLLECT' || hp === 'RULE ORDER' || hp === 'RULEORDER' || hp === 'OUTPUT ORDER' || hp === 'OUTPUTORDER');
    const outKey = (o) => table.outputs[o].name || table.outputs[o].label || table.outputs[o].id || ('output' + o);
    const outOf = (idx) => {
        const rule = table.rules[idx];
        const out = {};
        for (let o = 0; o < table.outputs.length; o++) {
            const cell = rule.outputEntries[o];
            // Output-Key strikt: name (interne Variable) bevorzugt, sonst label, sonst id.
            try { out[outKey(o)] = _feelEval(cell, { ...inputValues }); }
            catch (err) { out[outKey(o)] = '#ERR: ' + err.message; }
        }
        return out;
    };
    let chosen = ruleMatches;
    let outputs = chosen.map(outOf);
    // PRIORITY und OUTPUT ORDER ordnen die Treffer nach den Ausgabewerten (DMN 1.3, 8.2.11):
    // Reihenfolge der <outputValues> je Ausgabe, erste Ausgabe zuerst. Ohne festgelegte
    // Ausgabewerte bleibt die Regelreihenfolge (die Prüfung weist darauf hin).
    const prioOuts = table.outputs.map((o, i) => ({ i, vals: o.allowedValues || [] })).filter((x) => x.vals.length);
    if ((hp === 'PRIORITY' || hp === 'OUTPUT ORDER' || hp === 'OUTPUTORDER') && prioOuts.length && chosen.length > 1) {
        const rank = (out) => prioOuts.map((x) => { const v = out[outKey(x.i)]; const k = x.vals.findIndex((a) => String(a) === String(v)); return k < 0 ? Infinity : k; });
        const order = chosen.map((r, j) => ({ r, out: outputs[j], key: rank(outputs[j]), j }));
        order.sort((a, b) => { for (let t = 0; t < a.key.length; t++) if (a.key[t] !== b.key[t]) return a.key[t] - b.key[t]; return a.j - b.j; });
        chosen = order.map((x) => x.r); outputs = order.map((x) => x.out);
    }
    if (!isCollectLike && chosen.length > 1) { chosen = [chosen[0]]; outputs = [outputs[0]]; }
    return { matchedRules: chosen, allMatched: ruleMatches, outputs, hitPolicy: hp, aggregation: table.aggregation || null };
}

// COLLECT-Aggregation gemaess DMN-Spec (nur Single-Output-Tabellen).
function _aggregate(agg, values) {
    const a = (agg || '').toUpperCase();
    if (a === 'COUNT') return values.length;
    const nums = values.map((v) => Number(v)).filter((n) => !isNaN(n));
    // ohne Treffer: null wie Camunda (FEEL sum([]) = null); COUNT bleibt 0
    if (a === 'SUM') return nums.length ? nums.reduce((x, y) => x + y, 0) : null;
    if (a === 'MIN') return nums.length ? Math.min.apply(null, nums) : null;
    if (a === 'MAX') return nums.length ? Math.max.apply(null, nums) : null;
    return values;
}

// Bildet aus dem evaluateDecisionTable-Ergebnis den Wert, der unter der
// Decision-Variable im Kontext landet — Camunda-/DMN-Binding.
function _decisionResultValue(table, res) {
    const outs = res.outputs || [];
    const single = (table.outputs && table.outputs.length === 1);
    const oKey = single ? (table.outputs[0].name || table.outputs[0].label || table.outputs[0].id || 'output0') : null;
    const collectLike = (res.hitPolicy === 'COLLECT' || res.hitPolicy === 'RULE ORDER' ||
                         res.hitPolicy === 'RULEORDER' || res.hitPolicy === 'OUTPUT ORDER' ||
                         res.hitPolicy === 'OUTPUTORDER');
    const rowVals = outs.map((o) => (single ? o[oKey] : o));
    if (collectLike) {
        if (single && res.aggregation) return _aggregate(res.aggregation, rowVals);
        return rowVals;
    }
    return rowVals.length ? rowVals[0] : null;
}

// Parst DMN <inputValues><text>"a","b",1,2</text></inputValues> in eine
// Stringliste für die Test-UI (datalist).
function _parseInputValuesText(text) {
    if (!text) return [];
    const out = []; let cur = ''; let inStr = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i], prev = text[i - 1];
        if (c === '"' && prev !== '\\') { inStr = !inStr; cur += c; continue; }
        if (c === ',' && !inStr) { if (cur.trim()) out.push(cur.trim()); cur = ''; continue; }
        cur += c;
    }
    if (cur.trim()) out.push(cur.trim());
    return out.map((s) => s.replace(/^"([\s\S]*)"$/, '$1'));
}

// ---- DRG-Parsing -----------------------------------------------------------
function _parseDecisionTableEl(dt) {
    const hp = dt.getAttribute('hitPolicy') || 'UNIQUE';
    const aggregation = dt.getAttribute('aggregation') || null;
    const inputs = Array.from(dt.querySelectorAll(':scope > input')).map((el) => {
        const ivT = el.querySelector('inputValues > text');
        const ieEl = el.querySelector('inputExpression');
        const ieText = ieEl && ieEl.querySelector('text');
        const expression = ieText ? ieText.textContent.trim() : '';
        return {
            id: el.getAttribute('id') || '',
            label: el.getAttribute('label') || expression || el.getAttribute('id') || '',
            expression: expression,
            expressionTypeRef: (ieEl && ieEl.getAttribute('typeRef')) || null,
            allowedValues: ivT ? _parseInputValuesText(ivT.textContent.trim()) : [],
        };
    });
    const outputs = Array.from(dt.querySelectorAll(':scope > output')).map((el) => {
        const ovT = el.querySelector('outputValues > text');
        return {
            id: el.getAttribute('id') || '',
            name: el.getAttribute('name') || '',
            label: el.getAttribute('label') || el.getAttribute('name') || el.getAttribute('id') || '',
            typeRef: el.getAttribute('typeRef') || null,
            allowedValues: ovT ? _parseInputValuesText(ovT.textContent.trim()) : [],
        };
    });
    const rules = Array.from(dt.querySelectorAll(':scope > rule')).map((rEl) => ({
        id: rEl.getAttribute('id') || '',
        inputEntries: Array.from(rEl.querySelectorAll(':scope > inputEntry')).map((e) => (e.querySelector('text') ? e.querySelector('text').textContent.trim() : '')),
        outputEntries: Array.from(rEl.querySelectorAll(':scope > outputEntry')).map((e) => (e.querySelector('text') ? e.querySelector('text').textContent.trim() : '')),
    }));
    return { hitPolicy: hp, aggregation, inputs, outputs, rules };
}

// Logik einer Entscheidung bzw. eines Geschäftswissensmodells (BKM) lesen:
// Tabelle, Literal-Ausdruck oder Invocation (DMN 1.5). Alles andere (Boxed Context,
// Relation, List, …) bleibt mit kind 'unsupported' im Graphen und liefert null.
const _LOGIC_TAGS = ['decisionTable', 'literalExpression', 'invocation', 'context', 'relation', 'list',
    'functionDefinition', 'conditional', 'filter', 'iterator', 'for', 'every', 'some'];
function _childText(el, sel) {
    const c = el && el.querySelector(sel);
    return c ? c.textContent.trim() : '';
}
function _parseInvocationEl(inv) {
    const target = _childText(inv, ':scope > literalExpression > text');
    const bindings = Array.from(inv.querySelectorAll(':scope > binding')).map((b) => {
        const par = b.querySelector(':scope > parameter');
        const le = b.querySelector(':scope > literalExpression');
        const other = !le && Array.from(b.children).find((c) => c.localName !== 'parameter');
        return {
            name: (par && par.getAttribute('name')) || '',
            expression: le ? _childText(le, ':scope > text') : '',
            unsupported: other ? other.localName : null,
        };
    });
    return { target, bindings };
}
function _parseLogic(host) {
    const el = Array.from(host.children).find((c) => _LOGIC_TAGS.includes(c.localName));
    if (!el) return { kind: null };
    if (el.localName === 'decisionTable') return { kind: 'table', table: _parseDecisionTableEl(el) };
    if (el.localName === 'literalExpression') return { kind: 'literal', expression: _childText(el, ':scope > text') };
    if (el.localName === 'invocation') return { kind: 'invocation', invocation: _parseInvocationEl(el) };
    return { kind: 'unsupported', logic: el.localName };
}
function _hrefs(el, reqTag, childTag) {
    return Array.from(el.querySelectorAll(':scope > ' + reqTag)).map((r) => {
        const c = r.querySelector(childTag);
        return c ? (c.getAttribute('href') || '').replace(/^#/, '') : '';
    }).filter(Boolean);
}

function extractDecisionGraph(xml) {
    try {
        const doc = new DOMParser().parseFromString(xml, 'application/xml');
        if (doc.getElementsByTagName('parsererror').length > 0) return null;
        const inputData = Array.from(doc.querySelectorAll('inputData')).map((el) => {
            const v = el.querySelector(':scope > variable');
            return {
                id: el.getAttribute('id') || '',
                name: el.getAttribute('name') || '',
                variable: (v && v.getAttribute('name')) || el.getAttribute('name') || el.getAttribute('id') || '',
                typeRef: (v && v.getAttribute('typeRef')) || null,
            };
        });
        // Entscheidungen OHNE jede Logik (nur im DRD gezeichnet) bleiben wie bisher außen vor.
        const decisions = Array.from(doc.querySelectorAll('decision')).map((decEl) => {
            const v = decEl.querySelector(':scope > variable');
            const lg = _parseLogic(decEl);
            return {
                id: decEl.getAttribute('id') || '',
                name: decEl.getAttribute('name') || decEl.getAttribute('id') || '',
                variable: (v && v.getAttribute('name')) || decEl.getAttribute('name') || decEl.getAttribute('id') || '',
                kind: lg.kind,
                table: lg.table || null,
                expression: lg.kind === 'literal' ? lg.expression : undefined,
                invocation: lg.invocation || undefined,
                logic: lg.logic || undefined,
                requiresDecisions: _hrefs(decEl, 'informationRequirement', 'requiredDecision'),
                requiresInputs: _hrefs(decEl, 'informationRequirement', 'requiredInput'),
                requiresKnowledge: _hrefs(decEl, 'knowledgeRequirement', 'requiredKnowledge'),
            };
        }).filter((d) => d.kind);
        const bkms = Array.from(doc.querySelectorAll('businessKnowledgeModel')).map((el) => {
            const v = el.querySelector(':scope > variable');
            const fd = el.querySelector(':scope > encapsulatedLogic');
            const fkind = fd && fd.getAttribute('kind');
            let lg = fd ? _parseLogic(fd) : { kind: null };
            if (fkind && fkind.toUpperCase() !== 'FEEL') lg = { kind: 'unsupported', logic: 'kind=' + fkind };
            return {
                id: el.getAttribute('id') || '',
                name: el.getAttribute('name') || el.getAttribute('id') || '',
                variable: (v && v.getAttribute('name')) || el.getAttribute('name') || el.getAttribute('id') || '',
                params: fd ? Array.from(fd.querySelectorAll(':scope > formalParameter')).map((p) => ({ name: p.getAttribute('name') || '', typeRef: p.getAttribute('typeRef') || null })) : [],
                kind: lg.kind || 'empty',
                table: lg.table || null,
                expression: lg.kind === 'literal' ? lg.expression : undefined,
                invocation: lg.invocation || undefined,
                logic: lg.logic || undefined,
                requiresKnowledge: _hrefs(el, 'knowledgeRequirement', 'requiredKnowledge'),
            };
        });
        return { decisions: decisions, inputData: inputData, bkms: bkms };
    } catch (e) {
        return null;
    }
}

// feelin liefert { value, warnings } — Variante MIT Warnungen (Literal-Ausdrücke, BKM).
function _feelEvalW(expr, ctx) {
    const r = evaluate(expr, ctx);
    if (r && Object.prototype.hasOwnProperty.call(r, 'value')) return { value: r.value, warnings: (r.warnings || []).map((w) => (w && w.message) || String(w)) };
    return { value: r, warnings: [] };
}
// Kommt ein Name (auch mit Leerzeichen) als eigenes Wort im Ausdruck vor? Zeichenketten
// werden vorher entfernt. Dient nur der Reihenfolge — ein Fehltreffer schadet nicht.
function _mentions(expr, name) {
    if (!expr || !name) return false;
    const plain = String(expr).replace(/"(?:[^"\\]|\\.)*"/g, '""');
    return FEELNAME.refRegex(name).test(plain);
}
const BKM_MAX_DEPTH = 50;

// Geschäftswissensmodelle als aufrufbare Funktionen (feelin ruft JS-Funktionen aus dem
// Kontext auf; die Parameternamen stehen in $args, damit auch benannte Argumente gehen).
// Jeder Aufruf wird über rec.calls mitgeschrieben (verschachtelt mit depth).
function _buildBkmFunctions(bkms, rec) {
    const fns = {};
    const byKey = new Map();
    (bkms || []).forEach((b) => { [b.variable, b.name, b.id].forEach((k) => { if (k && !byKey.has(k)) byKey.set(k, b); }); });
    function body(b, args, warn, call) {
        const ctx = Object.assign({}, fns, args);
        if (b.kind === 'table') {
            const res = evaluateDecisionTable(b.table, ctx);
            call.matchedRules = res.matchedRules;
            return _decisionResultValue(b.table, res);
        }
        if (b.kind === 'literal') {
            const r = _feelEvalW(b.expression || 'null', ctx);
            r.warnings.forEach(warn);
            return r.value;
        }
        if (b.kind === 'invocation') return _invoke(b.invocation, ctx, warn);
        warn('Geschäftswissensmodell „' + (b.name || b.id) + '“: Logik „' + (b.logic || 'keine') + '“ wird nicht ausgewertet');
        return null;
    }
    function call(b, args) {
        const entry = { bkm: b.id, name: b.name || b.variable || b.id, args, value: null, depth: rec.depth, warnings: [] };
        rec.calls.push(entry);
        if (rec.depth >= BKM_MAX_DEPTH) { entry.warnings.push('Rekursion zu tief (über ' + BKM_MAX_DEPTH + ' Aufrufe)'); return null; }
        rec.depth++;
        try { entry.value = body(b, args, (w) => entry.warnings.push(w), entry); }
        catch (e) { entry.warnings.push(String((e && e.message) || e)); entry.value = null; }
        finally { rec.depth--; }
        if (entry.value === undefined) entry.value = null;
        return entry.value;
    }
    // Invocation: Bindings im Kontext des Aufrufers auswerten, nach Parameternamen zuordnen.
    function _invoke(inv, ctx, warn) {
        const b = inv && byKey.get(inv.target);
        if (!b) { warn('Invocation: Geschäftswissensmodell „' + ((inv && inv.target) || '') + '“ nicht gefunden'); return null; }
        const pnames = b.params.map((p) => p.name);
        const args = {};
        pnames.forEach((n) => { args[n] = null; });
        (inv.bindings || []).forEach((bd) => {
            if (!pnames.includes(bd.name)) { warn('Invocation „' + (b.name || b.id) + '“: Binding „' + bd.name + '“ hat keinen passenden Parameter'); return; }
            if (bd.unsupported) { warn('Invocation „' + (b.name || b.id) + '“: Binding „' + bd.name + '“ (' + bd.unsupported + ') wird nicht ausgewertet'); return; }
            if (!bd.expression) return;
            try { const r = _feelEvalW(bd.expression, ctx); r.warnings.forEach(warn); args[bd.name] = r.value === undefined ? null : r.value; }
            catch (e) { warn('Binding „' + bd.name + '“: ' + ((e && e.message) || e)); }
        });
        return call(b, args);
    }
    (bkms || []).forEach((b) => {
        const pnames = b.params.map((p) => p.name);
        const f = function () {
            const args = {};
            pnames.forEach((n, i) => { args[n] = arguments[i] === undefined ? null : arguments[i]; });
            return call(b, args);
        };
        f.$args = pnames;
        const key = b.variable || b.name;
        if (key) fns[key] = f;
    });
    return { fns, invoke: _invoke };
}

// Entscheidungen mit vollständigen Abhängigkeiten: Pfeile im DRD plus Namen, die Tabellen-
// Eingaben, Literal-Ausdrücke und Bindings lesen.
function _withDeps(drg) {
    const varToId = new Map();
    drg.decisions.forEach((d) => {
        if (d.variable) varToId.set(d.variable, d.id);
        if (d.table && d.table.outputs) d.table.outputs.forEach((o) => {
            if (o.name && !varToId.has(o.name)) varToId.set(o.name, d.id);
        });
    });
    return drg.decisions.map((d) => {
        const reqs = new Set(d.requiresDecisions || []);
        if (d.table) d.table.inputs.forEach((inp) => {
            const ld = FEELNAME.leading(inp.expression);
            if (!ld) return;
            const id = varToId.get(ld);
            if (id && id !== d.id) reqs.add(id);
        });
        // Literal- und Invocation-Entscheidungen: Abhängigkeiten zusätzlich aus den
        // Ausdrücken (die Reihenfolge stimmt so auch ohne Pfeil im DRD).
        const texts = d.kind === 'literal' ? [d.expression]
            : d.kind === 'invocation' ? ((d.invocation && d.invocation.bindings) || []).map((b) => b.expression) : [];
        if (texts.length) varToId.forEach((id, v) => { if (id !== d.id && texts.some((t) => _mentions(t, v))) reqs.add(id); });
        return Object.assign({}, d, { requiresDecisions: Array.from(reqs) });
    });
}
// Wurzeln = Entscheidungen, die keine andere Entscheidung braucht.
function graphRoots(drg) {
    if (!drg || !Array.isArray(drg.decisions)) return [];
    const decisions = _withDeps(drg);
    const required = new Set();
    decisions.forEach((d) => (d.requiresDecisions || []).forEach((r) => required.add(r)));
    return decisions.filter((d) => !required.has(d.id)).map((d) => d.id);
}

// Wertet den gesamten DRG aus.
function evaluateDecisionGraph(drg, inputValues) {
    if (!drg || !Array.isArray(drg.decisions)) return { trace: [], context: {}, roots: [] };
    const decisions = _withDeps(drg);
    const byId = {};
    decisions.forEach((d) => { byId[d.id] = d; });
    const visited = {}, temp = {}, order = [];
    function visit(d) {
        if (!d || visited[d.id]) return;
        if (temp[d.id]) throw new Error('Zyklus im DRG bei "' + (d.name || d.id) + '"');
        temp[d.id] = true;
        (d.requiresDecisions || []).forEach((rid) => { if (byId[rid]) visit(byId[rid]); });
        temp[d.id] = false;
        visited[d.id] = true;
        order.push(d);
    }
    decisions.forEach(visit);

    const ctx = Object.assign({}, inputValues || {});
    const rec = { calls: [], depth: 0 };
    const bk = _buildBkmFunctions(drg.bkms, rec);
    // Geschäftswissensmodelle liegen nur im AUSWERTE-Kontext, nicht im zurückgegebenen
    // context (der fließt z. B. in Prozessvariablen). Eingaben gleichen Namens gewinnen.
    const evalCtx = () => Object.assign({}, bk.fns, ctx);
    const trace = [];
    for (const d of order) {
        rec.calls = []; rec.depth = 0;
        const kind = d.kind || (d.table ? 'table' : 'unsupported');
        const warnings = [];
        let val = null, res = null;
        if (kind === 'table') {
            res = evaluateDecisionTable(d.table, evalCtx());
            val = _decisionResultValue(d.table, res);
        } else if (kind === 'literal') {
            try { const r = _feelEvalW(d.expression || 'null', evalCtx()); val = r.value; warnings.push(...r.warnings); }
            catch (e) { warnings.push(String((e && e.message) || e)); }
        } else if (kind === 'invocation') {
            try { val = bk.invoke(d.invocation, evalCtx(), (w) => warnings.push(w)); }
            catch (e) { warnings.push(String((e && e.message) || e)); }
        } else {
            warnings.push('Entscheidungslogik „' + (d.logic || 'keine') + '“ wird nicht ausgewertet');
        }
        if (val === undefined) val = null;
        if (d.variable) ctx[d.variable] = val;
        if (d.table && d.table.outputs) {
            if (d.table.outputs.length === 1) {
                const oname = d.table.outputs[0].name;
                if (oname && oname !== d.variable) ctx[oname] = val;
            } else if (val && typeof val === 'object' && !Array.isArray(val)) {
                Object.entries(val).forEach(([k, v]) => { if (!(k in ctx)) ctx[k] = v; });
            }
        }
        const calls = rec.calls;
        calls.forEach((c) => { (c.warnings || []).forEach((w) => warnings.push((c.name ? c.name + ': ' : '') + w)); });
        trace.push({
            id: d.id, name: d.name, variable: d.variable, kind,
            matchedRules: res ? res.matchedRules : [], value: val,
            outputs: res ? res.outputs : [], hitPolicy: res ? res.hitPolicy : null,
            calls, warnings,
        });
    }
    const required = new Set();
    decisions.forEach((d) => (d.requiresDecisions || []).forEach((r) => required.add(r)));
    const roots = decisions.filter((d) => !required.has(d.id)).map((d) => d.id);
    return { trace: trace, context: ctx, roots: roots };
}

// ---- DRD-Highlight (idempotent pro Viewer) --------------------------------
const QS_DRD_STYLE_ID = 'qs-dmn-drd-style';
function _qsEnsureDrdStyle() {
    if (typeof document === 'undefined' || document.getElementById(QS_DRD_STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = QS_DRD_STYLE_ID;
    s.textContent =
        // Farbsprache im DRD (gleich in Tabelle und DMN-Viewer): blassblaue Fläche = die Tabelle,
        // die gerade daneben offen ist (Orientierung); grüner Rand = getroffen, amber gestrichelt
        // = keine Regel greift; Türkis = aufgerufenes Geschäftswissensmodell. Die Fläche gehört
        // der Orientierung, der Rand dem Ergebnis — beides ist gleichzeitig zu sehen. Zusatzangaben
        // stehen auf dem weißen Papier des Diagramms, deshalb feste helle Farben.
        '.qs-dmn-dec-current.qs-dmn-dec-current .djs-visual > :first-child{fill:#e8f0fe !important;}' +
        // Der blaue Rand bewusst schwächer gewichtet: nach einer Auswertung gewinnt der Ergebnis-Rand.
        '.qs-dmn-dec-current .djs-visual > :first-child{stroke:#3b82f6 !important;stroke-width:2px !important;}' +
        // Spezifitaet per Klassen-Duplikat hochziehen, damit dmn-js' eigene
        // .selected-Regeln (gleich-spezifisch, später geladen) unsere
        // Stroke-Farbe nicht ueberschreiben.
        '.qs-dmn-dec-matched.qs-dmn-dec-matched .djs-visual > rect{' +
        'stroke:#16a34a !important;stroke-width:3px !important;}' +
        '.qs-dmn-dec-nomatch.qs-dmn-dec-nomatch .djs-visual > rect{' +
        'stroke:#d97706 !important;stroke-width:3px !important;stroke-dasharray:4 3 !important;}' +
        // Frueher: globales fill auf .selected — das hat im Main-DRD-Editor
        // dmn-js' Default-Selektion (djs-outline) ueberschrieben. Entfernt;
        // dmn-js' eigene Selektions-Behandlung bleibt jetzt sichtbar.
        // Aufgerufene Geschäftswissensmodelle (BKM) und ihre Wissensanforderungen
        '.qs-dmn-bkm-called.qs-dmn-bkm-called .djs-visual > :first-child{' +
        'stroke:#0d9488 !important;stroke-width:3px !important;}' +
        '.qs-dmn-kr-active.qs-dmn-kr-active .djs-visual > path{stroke:#0d9488 !important;stroke-width:2.5px !important;}' +
        '.qs-dmn-bkm-badge{background:#0d9488;color:#fff;border-radius:9px;padding:0 6px;' +
        'font:700 11px/1.5 ui-monospace,Menlo,Consolas,monospace;pointer-events:none;}' +
        '.qs-dmn-val-badge{background:#f0fdf4;color:#166534;border:1px solid #16a34a;border-radius:999px;' +
        'padding:1px 7px;font:600 11px/1.35 ui-monospace,Menlo,Consolas,monospace;white-space:nowrap;' +
        'pointer-events:none;}';
    document.head.appendChild(s);
}
function _qsEscBadge(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function attachDrd(viewer) {
    if (!viewer) return null;
    if (viewer.__qsDrd) return viewer.__qsDrd;
    _qsEnsureDrdStyle();
    var lastTrace = null;
    var currentId = null;   // Entscheidung, deren Tabelle gerade daneben offen ist

    function drdActiveViewer() {
        try {
            var av = viewer.getActiveView && viewer.getActiveView();
            if (!av || av.type !== 'drd') return null;
            return viewer.getActiveViewer && viewer.getActiveViewer();
        } catch (e) { return null; }
    }
    function clearMarkers(dv) {
        try {
            var er = dv.get('elementRegistry', false);
            var cv = dv.get('canvas', false);
            var ov = dv.get('overlays', false);
            if (er && cv) er.getAll().forEach(function (el) {
                try { ['qs-dmn-dec-matched', 'qs-dmn-dec-nomatch', 'qs-dmn-bkm-called', 'qs-dmn-kr-active'].forEach(function (k) { cv.removeMarker(el, k); }); } catch (e) {}
            });
            if (ov) { try { ov.remove({ type: 'qs-dmn-val' }); ov.remove({ type: 'qs-dmn-bkm' }); } catch (e) {} }
        } catch (e) {}
    }
    function applyCurrent(dv) {
        try {
            var er = dv.get('elementRegistry', false), cv = dv.get('canvas', false);
            if (!er || !cv) return;
            er.getAll().forEach(function (el) { try { cv.removeMarker(el, 'qs-dmn-dec-current'); } catch (e) {} });
            if (currentId && er.get(currentId)) cv.addMarker(currentId, 'qs-dmn-dec-current');
        } catch (e) {}
    }
    function apply() {
        var dv = drdActiveViewer();
        if (!dv) return;
        applyCurrent(dv);
        clearMarkers(dv);
        if (!lastTrace || !lastTrace.length) return;
        var cv = dv.get('canvas', false);
        var er = dv.get('elementRegistry', false);
        var ov = dv.get('overlays', false);
        if (!cv || !er) return;
        // Geschäftswissensmodelle: Aufrufe zählen, aufrufende Entscheidungen merken
        var bkmCount = {}, callers = {};
        lastTrace.forEach(function (t) {
            (t.calls || []).forEach(function (c) {
                bkmCount[c.bkm] = (bkmCount[c.bkm] || 0) + 1;
                (callers[c.bkm] = callers[c.bkm] || {})[t.id] = true;
            });
        });
        Object.keys(bkmCount).forEach(function (id) {
            if (!er.get(id)) return;
            try { cv.addMarker(id, 'qs-dmn-bkm-called'); } catch (e) {}
            if (ov) {
                try {
                    ov.add(id, 'qs-dmn-bkm', { position: { top: -10, right: 8 },
                        html: '<div class="qs-dmn-bkm-badge" title="aufgerufen">' + bkmCount[id] + '×</div>' });
                } catch (e) {}
            }
        });
        // Wissensanforderungen von aufgerufenen BKMs zu ihren Aufrufern (Entscheidung oder BKM)
        er.getAll().forEach(function (el) {
            var bo = el.businessObject;
            if (!el.waypoints || !bo || !bo.$instanceOf || !bo.$instanceOf('dmn:KnowledgeRequirement')) return;
            var src = el.source && el.source.id, tgt = el.target && el.target.id;
            if (src && bkmCount[src] && (callers[src][tgt] || bkmCount[tgt])) { try { cv.addMarker(el.id, 'qs-dmn-kr-active'); } catch (e) {} }
        });
        lastTrace.forEach(function (t) {
            if (!er.get(t.id)) return;
            var matched = (t.kind && t.kind !== 'table') ? t.value != null : !!(t.matchedRules && t.matchedRules.length > 0);
            try { cv.addMarker(t.id, matched ? 'qs-dmn-dec-matched' : 'qs-dmn-dec-nomatch'); } catch (e) {}
            if (ov && matched) {
                var v = (t.value && typeof t.value === 'object') ? JSON.stringify(t.value) : String(t.value);
                if (v.length > 28) v = v.slice(0, 27) + '…';
                try {
                    ov.add(t.id, 'qs-dmn-val', {
                        position: { bottom: -4, left: 0 },
                        html: '<div class="qs-dmn-val-badge">' +
                              (t.variable ? _qsEscBadge(t.variable) + '=' : '') + _qsEscBadge(v) + '</div>',
                    });
                } catch (e) {}
            }
        });
    }
    function wireClickOnce() {
        var dv = drdActiveViewer();
        if (!dv) return;
        // Klick → Tabelle nur in reinen ANSICHTEN (DRD-Übersicht). In einem Editor bleibt der
        // Klick dem Bearbeiten (Auswahl, Kontextpad); dort öffnet das kleine blaue Symbol
        // die Tabelle (sonst schaltete nach einer Auswertung jeder
        // Klick auf eine Entscheidung im DRD-Editor in deren Tabelle).
        if (dv.get('modeling', false)) return;
        var eb = dv.get('eventBus', false);
        if (!eb || eb.__qsDrdClick) return;
        eb.__qsDrdClick = true;
        eb.on('element.click', function (ev) {
            var el = ev && ev.element;
            if (!el || !el.id) return;
            try {
                var views = viewer.getViews();
                var tv = views.find(function (v) {
                    return v.type === 'decisionTable' &&
                        (v.id === el.id || (v.element && v.element.id === el.id));
                });
                if (tv) viewer.open(tv);
            } catch (e) {}
        });
    }
    try { viewer.on('views.changed', function () { apply(); wireClickOnce(); }); } catch (e) {}
    try { viewer.on('import.done', function () { apply(); wireClickOnce(); }); } catch (e) {}

    var api = {
        highlight: function (trace) { lastTrace = trace || null; apply(); wireClickOnce(); },
        clear: function () { lastTrace = null; var dv = drdActiveViewer(); if (dv) clearMarkers(dv); },
        // Orientierung: welche Entscheidung (bzw. welches Geschäftswissensmodell) gerade daneben
        // als Tabelle offen ist; null nimmt die Markierung weg.
        current: function (id) { currentId = id || null; var dv = drdActiveViewer(); if (dv) applyCurrent(dv); },
        refresh: function () { apply(); },
    };
    viewer.__qsDrd = api;
    return api;
}

export {
    evaluate, unaryTest, parseExpression, parseUnaryTests,
    _feelEval, _feelTest,
    evaluateDecisionTable, evaluateDecisionGraph, extractDecisionGraph, graphRoots,
    attachDrd,
};
