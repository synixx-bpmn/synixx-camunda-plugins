// SPDX-License-Identifier: MIT
// esbuild-Plugin: korrigiert in feelin 8 den Vergleich verschiedener Typen.
//
// FEHLER (feelin 8.0.0–8.2.0, gefunden 2026-10-01): Vergleiche laufen über Bereiche
// (`a >= 18` = „liegt a in [18..)"). rangeIncludes() prüft die Typen nur bei
// Datum/Zeit; alles andere geht in cmp(), und cmp() meldet bei UNvergleichbaren Werten
// 0 („gleich"), weil in JS weder "express" < 18 noch "express" > 18 gilt. Bei
// geschlossener Grenze ist der Wert damit „im Bereich":
//     "express" >= 18      → true   (FEEL: null)
//     "x" in [18..30]      → true   (FEEL: null)
//     "x" between 18 and 30 → true
// In DMN-Tabellen träfen Regeln wie „>= 18" still auf falsch typisierte Eingaben.
// feelin 7 lieferte false (ebenfalls nicht spec-genau, aber ungefährlich).
//
// KORREKTUR: hat der Bereich einen Elementtyp und der Wert einen anderen, ist der
// Vergleich nicht definiert → null (wie FEEL es verlangt und wie feelin es für
// Datum/Zeit bereits tut). Eine Zeile vor dem bestehenden Temporal-Check.
//
// Selbstschutz: findet das Plugin die Stelle nicht, BRICHT DER BUILD AB (feelin hat
// den Code geändert → neu prüfen). Ist die Korrektur upstream angekommen (die
// allgemeine Typprüfung steht schon im Code), überspringt es sich mit Hinweis.
// Läuft bei JEDEM Bundle-Build (lokal, Docker-Stufe 1, Windows, CM-Plugins) — eine
// Korrektur nur in node_modules ginge dort verloren.
import { readFile } from 'node:fs/promises';

const ANKER = `    const valueType = getType(value);
    if (range.valueType !== null &&
        TEMPORAL_INSTANT_TYPES.has(valueType) &&`;
const FIX = `    const valueType = getType(value);
    // [synixx esbuild-feelin-fix] verschiedene Typen sind nicht vergleichbar → null
    if (range.valueType !== null && valueType !== range.valueType &&
        !(TEMPORAL_INSTANT_TYPES.has(valueType) && TEMPORAL_INSTANT_TYPES.has(range.valueType))) {
        return null;
    }
    if (range.valueType !== null &&
        TEMPORAL_INSTANT_TYPES.has(valueType) &&`;
// Erkennt eine upstream-Korrektur in derselben Funktion (allgemeine Typ-Ungleichheit).
const UPSTREAM = /function rangeIncludes[\s\S]{0,900}?valueType !== range\.valueType\)\s*\{\s*return null;/;

export function feelinFixPlugin() {
    let angewendet = 0;
    return {
        name: 'synixx-feelin-fix',
        setup(b) {
            b.onLoad({ filter: /[\\/]feelin[\\/]dist[\\/]index\.(m?js|cjs)$/ }, async (args) => {
                const src = await readFile(args.path, 'utf8');
                if (src.includes('[synixx esbuild-feelin-fix]')) return { contents: src, loader: 'js' };
                if (UPSTREAM.test(src) && !src.includes(ANKER)) {
                    console.log('[feelin-fix] upstream bereits korrigiert — Plugin übersprungen (kann entfernt werden)');
                    return { contents: src, loader: 'js' };
                }
                if (!src.includes(ANKER)) {
                    throw new Error('[feelin-fix] Ankerstelle in ' + args.path + ' nicht gefunden — feelin hat rangeIncludes geändert. '
                        + 'Bitte prüfen, ob "\\"x\\" >= 18" weiterhin true liefert, und das Plugin anpassen/entfernen.');
                }
                angewendet++;
                return { contents: src.replace(ANKER, FIX), loader: 'js' };
            });
            b.onEnd(() => { if (angewendet) console.log('[feelin-fix] Typprüfung in rangeIncludes eingesetzt'); });
        },
    };
}
