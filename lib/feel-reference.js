// SPDX-License-Identifier: MIT
// Copyright (c) 2024-2026 SmartBPM, Michael Ricken — Synixx-Werkzeugfamilie.
// Dieses Modul ist Teil der MIT-veröffentlichten Camunda-Modeler-Plugins
// (Repo synixx-camunda-plugins); die MIT-Lizenz gilt für DIESE Datei auch
// innerhalb des Synixx-Gesamtprojekts.
// Interaktive FEEL-Referenz.
// Toggle-Pille oeffnet ein floating Pin-Panel mit kategorisiertem Cheatsheet
// fuer die FEEL-Sprache (wie sie von `feelin` 8.x — der von uns benutzten Engine —
// unterstuetzt wird). Jeder Eintrag: Name, Syntax, Beschreibung, Beispiel +
// erwartetes Ergebnis.
//
// API: attachFeelReference(viewer) → { isPanelOpen, openPanel, closePanel, setOnClose, ... }

(function () {
    'use strict';

    const STYLE_ID = 'qs-feel-ref-style';

    const LINKS = {
        omgDmn:   'https://www.omg.org/spec/DMN/1.5/About-DMN/',
        feelinGh: 'https://github.com/nikku/feelin',
        playground: 'https://nikku.github.io/feel-playground',
        camFeel:  'https://docs.camunda.io/docs/components/modeler/feel/what-is-feel/',
    };

    // Jeder Eintrag: { name, syntax, desc, example, result, note? }
    // - example/result werden nebeneinander angezeigt (Code-Look)
    // - probe: was „Ausprobieren“ einsetzt, wenn das Beispiel selbst kein einzelner Ausdruck ist;
    //   false = kein Knopf (Funktion aus einem Modell, reiner Hinweis)
    // - note: optionaler Warnhinweis (orange), z.B. "feelin-spezifisch"
    function feelGrundlagen() {
        return [
        {
            category: 'Datentypen & Literale',
            color: '#fef3c7',
            items: [
                { name: 'Zahl', syntax: 'number', desc: 'Ganzzahl oder Dezimalzahl. Trennzeichen ist der Punkt.',
                  example: '42  -3.14  1.5e3', result: '42, -3.14, 1500', probe: '1.5e3' },
                { name: 'String', syntax: 'string', desc: 'Text in doppelten Anführungszeichen.',
                  example: '"gold"', result: '"gold"' },
                { name: 'Boolean', syntax: 'true | false', desc: 'Wahrheitswerte (Kleinschreibung).',
                  example: 'true', result: 'true' },
                { name: 'Null', syntax: 'null', desc: 'Abwesenheit eines Werts. Operationen auf null geben oft null zurück.',
                  example: 'null', result: 'null' },
                { name: 'Liste', syntax: '[v1, v2, ...]', desc: 'Geordnete Sammlung beliebiger Werte. 1-basiert indexierbar.',
                  example: '[1, 2, 3]', result: '[1, 2, 3]' },
                { name: 'Context (Objekt)', syntax: '{key: value, ...}', desc: 'Map mit benannten Einträgen. Spätere Einträge sehen frühere (Selbst-Referenz).',
                  example: '{a: 1, b: a + 1}', result: '{a: 1, b: 2}' },
                { name: 'Datum', syntax: 'date("YYYY-MM-DD")', desc: 'Datums-Literal ohne Zeitanteil.',
                  example: 'date("2026-05-28")', result: '2026-05-28' },
                { name: 'Zeit', syntax: 'time("HH:MM:SS")', desc: 'Tageszeit ohne Datum.',
                  example: 'time("14:30:00")', result: '14:30:00' },
                { name: 'Date & Time', syntax: 'date and time("YYYY-MM-DDTHH:MM:SS")', desc: 'Vollständiger Zeitstempel.',
                  example: 'date and time("2026-05-28T14:30:00")', result: '2026-05-28T14:30:00' },
                { name: 'Days-and-Time Duration', syntax: 'duration("PnDTnHnMnS")', desc: 'ISO-8601-Dauer in Tagen/Stunden/Minuten/Sekunden.',
                  example: 'duration("PT2H30M")', result: 'PT2H30M' },
                { name: 'Years-and-Months Duration', syntax: 'duration("PnYnM")', desc: 'ISO-8601-Dauer in Jahren/Monaten.',
                  example: 'duration("P1Y6M")', result: 'P1Y6M' },
            ],
        },
        {
            category: 'Operatoren',
            color: '#fce7f3',
            items: [
                { name: 'Arithmetik', syntax: '+ - * / **', desc: 'Plus, Minus, Mal, Geteilt, Potenz.',
                  example: '2 ** 3', result: '8' },
                { name: 'Gleichheit', syntax: '=', desc: 'Gleichheits-Vergleich (NICHT == wie in JS).',
                  example: '5 = 5', result: 'true' },
                { name: 'Ungleichheit', syntax: '!=', desc: 'Ungleich-Vergleich.',
                  example: '5 != 6', result: 'true' },
                { name: 'Vergleich', syntax: '< <= > >=', desc: 'Auf Zahlen, Datum, Zeit, String.',
                  example: '5 < 10', result: 'true' },
                { name: 'Und', syntax: 'and', desc: 'Logisches Und (klein, kein && wie in JS).',
                  example: 'true and false', result: 'false' },
                { name: 'Oder', syntax: 'or', desc: 'Logisches Oder (klein, kein ||).',
                  example: '5 = 5 or 5 = 6', result: 'true' },
                { name: 'Nicht', syntax: 'not(expr)', desc: 'Logische Negation als Funktion.',
                  example: 'not(true)', result: 'false' },
                { name: 'Bereichs-Literal', syntax: '[lo..hi], (lo..hi]', desc: 'Geschlossener (eckig) bzw. offener (rund) Range. Hauptsächlich in DMN-Unary-Tests.',
                  example: '5 in [1..10]', result: 'true' },
                { name: 'Listen-Mitglied', syntax: 'x in list', desc: 'Prüfung ob Wert in Liste.',
                  example: '3 in [1, 2, 3]', result: 'true' },
                { name: 'Modulo (Built-In)', syntax: 'modulo(n, divisor)', desc: 'Rest bei Ganzzahldivision. Hinweis: `mod` als Infix-Operator funktioniert in feelin NICHT.',
                  example: 'modulo(10, 3)', result: '1',
                  note: '`10 mod 3` bricht in feelin mit Parse-Error.' },
            ],
        },
        {
            category: 'Kontrollfluss',
            color: '#dbeafe',
            items: [
                { name: 'If-Then-Else', syntax: 'if cond then a else b', desc: 'Bedingter Ausdruck. else-Branch ist Pflicht (kein Schlüsselwort wegnehmbar).',
                  example: 'if 5 > 3 then "ja" else "nein"', result: '"ja"' },
                { name: 'For-In-Return', syntax: 'for x in list return expr', desc: 'Listen-Komprehension. Liefert eine neue Liste mit ausgewertetem expr pro Element.',
                  example: 'for x in [1,2,3] return x * 2', result: '[2, 4, 6]' },
                { name: 'For mit Range', syntax: 'for i in lo..hi return expr', desc: 'Iteriert über numerischen Bereich (inklusiv).',
                  example: 'for i in 1..3 return i * i', result: '[1, 4, 9]' },
                { name: 'Every-Satisfies', syntax: 'every x in list satisfies cond', desc: 'Wahr wenn cond für ALLE Elemente wahr ist.',
                  example: 'every x in [2,4,6] satisfies even(x)', result: 'true' },
                { name: 'Some-Satisfies', syntax: 'some x in list satisfies cond', desc: 'Wahr wenn cond für MINDESTENS EIN Element wahr ist.',
                  example: 'some x in [1,2,3] satisfies x > 2', result: 'true' },
                { name: 'let..in', syntax: 'let x = ... in expr', desc: 'Lokale Variable.',
                  example: 'let t = 5 in t * 2', result: '10 (theoretisch)',
                  note: 'In feelin nicht zuverlässig — gibt manchmal `false` zurück. Stattdessen Context mit Selbst-Referenz nutzen: `{t: 5, r: t*2}.r`.' },
            ],
        },
        {
            category: 'Funktionen definieren',
            color: '#f3e8ff',
            items: [
                { name: 'Anonyme Funktion', syntax: 'function(p1, p2) expression', desc: 'FEEL-Funktionsliteral. Liefert ein aufrufbares Wert-Objekt.',
                  example: 'function(x) x * 2', result: 'ƒ (callable)' },
                { name: 'Sofort-Aufruf', syntax: '(function(p) ...)(arg)', desc: 'Anonyme Funktion direkt aufrufen.',
                  example: '(function(x) x*x)(4)', result: '16' },
                { name: 'In Variable speichern', syntax: 'name = function(p) ...', desc: 'Funktion in einer Variable (qs:assign oder qs:function) ablegen, von überall aufrufbar.',
                  example: 'umfuellen(klein, gross)', result: '(siehe ScriptUmfuellen.md)', probe: false },
                { name: 'Closure mit dyn. Lookup', syntax: 'function() outerVar', desc: 'Außere Variablen werden beim Aufruf (nicht beim Definieren) aufgelöst. Aktuelle Werte gelten.',
                  example: 'definieren: f = function() x\nspäter: x = 99; f()', result: '99', probe: false },
                { name: 'Mehrere Parameter', syntax: 'function(a, b, c) ...', desc: 'Parameter werden positional übergeben.',
                  example: '(function(a,b) a + b)(3, 4)', result: '7' },
                { name: 'DMN: Geschäftswissensmodell aufrufen', syntax: 'BKM: Name(arg1, arg2)', desc: 'In einer DMN-Entscheidung wird ein Geschäftswissensmodell (BKM) wie eine Funktion aufgerufen; die Argumente gehen in der Reihenfolge seiner Parameter hinein. Beispiel aus CarBoost: BKM Stundensatz(klasse) mit Tabelle Kompakt 95 · Mittel 110 · SUV 130.',
                  example: 'Stundensatz(fahrzeug.klasse) * zusatz_aw / 10\nmit klasse = "SUV", zusatz_aw = 20', result: '260', probe: false },
                { name: 'DMN: benannte Argumente', syntax: 'BKM: Name(param: wert, …)', desc: 'Argumente mit dem Parameternamen — Reihenfolge egal.',
                  example: 'Rabattsatz(typ: "Premium", betrag: 455)', result: '0.05', probe: false },
                { name: 'DMN: Null-Falle', syntax: 'BKM ohne Treffer → null', desc: 'Greift im Geschäftswissensmodell keine Regel, liefert es null; jede Rechnung damit wird ebenfalls null — still, ohne Fehler (auch in Camunda 8). Eine Regel für „sonst“ (-) vorsehen.',
                  example: 'Stundensatz("Transporter") * 10 / 10', result: 'null (mit Warnung)', probe: false },
            ],
        },
        ];
    }
    function feelBuiltInZahlenListen() {
        return [
        {
            category: 'Built-In · Zahlen',
            color: '#fef3c7',
            items: [
                { name: 'min', syntax: 'min(n1, n2, ...)', desc: 'Kleinster Wert. Variadisch oder mit Liste.',
                  example: 'min(3, 1, 2)', result: '1' },
                { name: 'max', syntax: 'max(n1, n2, ...)', desc: 'Größter Wert.',
                  example: 'max([3, 7, 2])', result: '7' },
                { name: 'sum', syntax: 'sum(list)', desc: 'Summe aller Listen-Elemente.',
                  example: 'sum([1, 2, 3])', result: '6' },
                { name: 'mean', syntax: 'mean(list)', desc: 'Arithmetisches Mittel.',
                  example: 'mean([2, 4, 6])', result: '4' },
                { name: 'count', syntax: 'count(list)', desc: 'Anzahl der Elemente.',
                  example: 'count([1, 2, 3, 4])', result: '4' },
                { name: 'abs', syntax: 'abs(n)', desc: 'Absolutbetrag.',
                  example: 'abs(-5.5)', result: '5.5' },
                { name: 'floor', syntax: 'floor(n)', desc: 'Abrundung auf nächste ganze Zahl.',
                  example: 'floor(2.7)', result: '2' },
                { name: 'ceiling', syntax: 'ceiling(n)', desc: 'Aufrundung auf nächste ganze Zahl.',
                  example: 'ceiling(2.3)', result: '3' },
                { name: 'round half up', syntax: 'round half up(n, scale)', desc: 'Kaufmännisch auf scale Dezimalstellen runden. Ebenso: round half down, round up, round down.',
                  example: 'round half up(3.14159, 2)', result: '3.14' },
                { name: 'decimal', syntax: 'decimal(n, scale)', desc: 'Auf scale Dezimalstellen runden, genau auf der Hälfte zur geraden Ziffer: decimal(2.5, 0) ergibt 2.',
                  example: 'decimal(1/3, 3)', result: '0.333' },
                { name: 'modulo', syntax: 'modulo(n, d)', desc: 'Rest der Division n/d.',
                  example: 'modulo(7, 3)', result: '1' },
                { name: 'even', syntax: 'even(n)', desc: 'Wahr wenn n gerade.',
                  example: 'even(4)', result: 'true' },
                { name: 'odd', syntax: 'odd(n)', desc: 'Wahr wenn n ungerade.',
                  example: 'odd(5)', result: 'true' },
                { name: 'sqrt', syntax: 'sqrt(n)', desc: 'Quadratwurzel.',
                  example: 'sqrt(16)', result: '4' },
                { name: 'product', syntax: 'product(list)', desc: 'Produkt aller Listen-Elemente.',
                  example: 'product([2, 3, 4])', result: '24' },
            ],
        },
        {
            category: 'Built-In · Listen',
            color: '#dcfce7',
            items: [
                { name: 'list contains', syntax: 'list contains(list, value)', desc: 'Prüft ob value in list enthalten ist.',
                  example: 'list contains([1,2,3], 2)', result: 'true' },
                { name: 'append', syntax: 'append(list, v1, v2, ...)', desc: 'Fügt Werte ans Ende einer Liste an. Liefert neue Liste.',
                  example: 'append([1,2], 3, 4)', result: '[1, 2, 3, 4]' },
                { name: 'concatenate', syntax: 'concatenate(l1, l2, ...)', desc: 'Verkettet mehrere Listen.',
                  example: 'concatenate([1,2], [3,4])', result: '[1, 2, 3, 4]' },
                { name: 'insert before', syntax: 'insert before(list, pos, v)', desc: 'Fügt v an Position pos ein (1-basiert).',
                  example: 'insert before([1,3], 2, 2)', result: '[1, 2, 3]' },
                { name: 'remove', syntax: 'remove(list, pos)', desc: 'Entfernt Element an Position pos.',
                  example: 'remove([1,2,3], 2)', result: '[1, 3]' },
                { name: 'reverse', syntax: 'reverse(list)', desc: 'Liste umkehren.',
                  example: 'reverse([1,2,3])', result: '[3, 2, 1]' },
                { name: 'sort', syntax: 'sort(list, precedes)', desc: 'Sortiert Liste anhand precedes-Funktion (a vor b ⇒ true).',
                  example: 'sort([3,1,2], function(a,b) a<b)', result: '[1, 2, 3]' },
                { name: 'distinct values', syntax: 'distinct values(list)', desc: 'Doppelte Werte entfernen.',
                  example: 'distinct values([1,2,2,3])', result: '[1, 2, 3]' },
                { name: 'sublist', syntax: 'sublist(list, start [, length])', desc: 'Teilliste ab start (1-basiert), optional Länge.',
                  example: 'sublist([1,2,3,4], 2, 2)', result: '[2, 3]' },
                { name: 'flatten', syntax: 'flatten(nested)', desc: 'Verschachtelte Listen rekursiv plätten.',
                  example: 'flatten([[1,2], [3,[4]]])', result: '[1, 2, 3, 4]' },
                { name: 'index of', syntax: 'index of(list, value)', desc: 'Liste der Positionen (1-basiert) an denen value vorkommt.',
                  example: 'index of([1,2,3,2], 2)', result: '[2, 4]' },
            ],
        },
        ];
    }
    function feelBuiltInTextZeit() {
        return [
        {
            category: 'Built-In · Strings',
            color: '#cffafe',
            items: [
                { name: 'string length', syntax: 'string length(s)', desc: 'Anzahl Zeichen.',
                  example: 'string length("FEEL")', result: '4' },
                { name: 'substring', syntax: 'substring(s, start [, len])', desc: 'Teilstring ab start (1-basiert), optional mit Länge.',
                  example: 'substring("hallo", 2, 3)', result: '"all"' },
                { name: 'upper case', syntax: 'upper case(s)', desc: 'In Großbuchstaben.',
                  example: 'upper case("feel")', result: '"FEEL"' },
                { name: 'lower case', syntax: 'lower case(s)', desc: 'In Kleinbuchstaben.',
                  example: 'lower case("FEEL")', result: '"feel"' },
                { name: 'contains', syntax: 'contains(s, sub)', desc: 'Prüft ob sub in s vorkommt.',
                  example: 'contains("hallo welt", "welt")', result: 'true' },
                { name: 'starts with', syntax: 'starts with(s, prefix)', desc: 'Prüft Anfang.',
                  example: 'starts with("hallo", "ha")', result: 'true' },
                { name: 'ends with', syntax: 'ends with(s, suffix)', desc: 'Prüft Ende.',
                  example: 'ends with("hallo", "lo")', result: 'true' },
                { name: 'replace', syntax: 'replace(s, regex, replacement)', desc: 'Regex-basierter Ersatz.',
                  example: 'replace("a-b-c", "-", "_")', result: '"a_b_c"' },
                { name: 'split', syntax: 'split(s, regex)', desc: 'Zerlegt String anhand Regex-Trenner.',
                  example: 'split("a,b,c", ",")', result: '["a", "b", "c"]' },
                { name: 'matches', syntax: 'matches(s, regex)', desc: 'Prüft ob String dem Regex entspricht.',
                  example: 'matches("abc123", "[a-z]+\\d+")', result: 'true' },
            ],
        },
        {
            category: 'Built-In · Context (Objekte)',
            color: '#fae8ff',
            items: [
                { name: 'context put', syntax: 'context put(ctx, key, val)', desc: 'Liefert neuen Context mit gesetztem/ersetztem Eintrag. Alle anderen Felder unverändert.',
                  example: 'context put({a:1, b:2}, "a", 99)', result: '{a: 99, b: 2}' },
                { name: 'context merge', syntax: 'context merge([c1, c2, ...])', desc: 'Vereinigt mehrere Contexts (spätere überschreiben frühere).',
                  example: 'context merge([{a:1}, {b:2}])', result: '{a: 1, b: 2}' },
                { name: 'get value', syntax: 'get value(ctx, key)', desc: 'Wert für key abfragen (entspricht ctx.key).',
                  example: 'get value({a:1, b:2}, "a")', result: '1' },
                { name: 'get entries', syntax: 'get entries(ctx)', desc: 'Liefert Liste von {key, value}-Records.',
                  example: 'get entries({a:1, b:2})', result: '[{key:"a",value:1}, {key:"b",value:2}]' },
                { name: 'Punkt-Zugriff', syntax: 'obj.feld', desc: 'Direkter Property-Zugriff (Standard-FEEL-Syntax).',
                  example: '{a: 5}.a', result: '5' },
                { name: 'Verschachtelt', syntax: 'obj.sub.feld', desc: 'Tiefer Zugriff durch Verkettung.',
                  example: '{a: {b: 5}}.a.b', result: '5' },
            ],
        },
        {
            category: 'Built-In · Datum & Zeit',
            color: '#fed7aa',
            items: [
                { name: 'now', syntax: 'now()', desc: 'Aktueller Zeitstempel (date and time).',
                  example: 'now()', result: '2026-05-28T...' },
                { name: 'today', syntax: 'today()', desc: 'Heutiges Datum.',
                  example: 'today()', result: '2026-05-28' },
                { name: 'day of week', syntax: 'day of week(date)', desc: 'Wochentag als Name ("Monday" .. "Sunday").',
                  example: 'day of week(date("2026-05-28"))', result: '"Thursday"' },
                { name: 'day of year', syntax: 'day of year(date)', desc: 'Tag-Nummer im Jahr (1-366).',
                  example: 'day of year(date("2026-12-31"))', result: '365' },
                { name: 'month of year', syntax: 'month of year(date)', desc: 'Monatsname ("January" .. "December").',
                  example: 'month of year(date("2026-05-28"))', result: '"May"' },
                { name: 'Datum-Differenz', syntax: 'a - b', desc: 'Subtraktion zweier Daten ergibt days-and-time duration.',
                  example: 'date("2026-12-31") - date("2026-05-28")', result: 'P217D' },
                { name: 'Datum + Duration', syntax: 'date + duration', desc: 'Verschiebt das Datum.',
                  example: 'date("2026-05-28") + duration("P7D")', result: '2026-06-04' },
            ],
        },
        {
            category: 'Built-In · Konvertierung',
            color: '#e0e7ff',
            items: [
                { name: 'number', syntax: 'number(s, group, decimal)', desc: 'String zu Zahl. group/decimal Separator-Strings (oder null).',
                  example: 'number("1234.5", null, ".")', result: '1234.5' },
                { name: 'string', syntax: 'string(x)', desc: 'Beliebigen Wert zu String konvertieren.',
                  example: 'string(42)', result: '"42"' },
                { name: 'is defined', syntax: 'is defined(x)', desc: 'Prüfung ob x nicht null/undefined ist. Nur in Camunda — die Synixx-Simulation kennt die Funktion nicht (liefert null); dort x != null schreiben.',
                  example: 'is defined(null)', result: 'false (Camunda) · null (Synixx)' },
                { name: 'Typ-Check', syntax: 'x instance of T', desc: 'Typprüfung.',
                  example: '5 instance of number', result: 'true' },
            ],
        },
        ];
    }
    function feelHinweise() {
        return [
        {
            category: 'Patterns & Tipps',
            color: '#fee2e2',
            items: [
                { name: 'Null-sicher zugreifen', syntax: 'if x != null then x.feld else null',
                  desc: 'Vor Punkt-Zugriff auf null prüfen — sonst null.feld → null mit Warning.',
                  example: 'if user != null then user.name else "anon"', result: '(je nach user)' },
                { name: 'Default-Wert', syntax: 'if x != null then x else default',
                  desc: 'Fallback wenn x null ist.',
                  example: 'if menge != null then menge else 0', result: '(0 falls null)' },
                { name: 'Mehrere Felder updaten', syntax: 'context put + context put',
                  desc: 'Da FEEL pure ist: nacheinander mehrere context put aufrufen.',
                  example: 'context put(context put(o, "a", 1), "b", 2)', result: 'o mit a=1, b=2' },
                { name: 'Hilfs-Variable im Context', syntax: '{t: berechnung, r: t * 2}',
                  desc: 'Wenn ein Wert mehrfach gebraucht wird — Context mit Selbst-Referenz statt Wiederholung.',
                  example: '{t: 5+5, doppelt: t*2}.doppelt', result: '20' },
                { name: 'Liste filtern', syntax: 'list[cond]',
                  desc: 'Eckige Klammern mit Bedingung filtern eine Liste. `item` ist das aktuelle Element; bei Listen von Kontexten gehen die Feldnamen direkt.',
                  example: '[1,2,3,4][item > 2]',
                  result: '[3, 4]', note: 'Zählen und Summieren darüber: count([1,2,3,4][item > 2]) → 2, sum(…) → 7. Mit einer Zahl statt Bedingung: [1,2,3,4][2] → 2 (Index, ab 1).' },
            ],
        },
        {
            category: 'feelin-spezifische Hinweise',
            color: '#fef3c7',
            items: [
                { name: 'Engine', syntax: 'feelin 8.x', desc: 'JavaScript-Implementierung von Nico Rehwaldt. Deckt DMN-1.3–1.5-FEEL ab, nicht 100% TCK.',
                  example: '—', result: '—', probe: false },
                { name: '`let in` bricht', syntax: 'let x = 5 in x*2', desc: 'Parse-OK aber liefert oft falsche Ergebnisse (`false`). Workaround: Context mit Selbst-Referenz.',
                  example: 'let t = 5 in t * 2', result: '(unzuverlässig)',
                  note: 'Stattdessen: `{t: 5, r: t*2}.r` → liefert 10 zuverlässig.' },
                { name: '`mod` Infix nicht supported', syntax: '10 mod 3', desc: 'Parse-Error. modulo() als Funktion nutzen.',
                  example: 'modulo(10, 3)', result: '1' },
                { name: 'Warnings statt Errors', syntax: 'evaluate(expr, ctx).warnings',
                  desc: 'Bei undefinierten Variablen liefert feelin null + Warning statt Exception. Watch-Panel zeigt "ad-hoc" für unerwartet entstandene Variablen.',
                  example: 'unknown_var', result: 'null (mit warning)' },
                { name: 'Zahlen: Gleitkomma statt Dezimal', syntax: '0.1 + 0.2', desc: 'feelin rechnet mit JavaScript-Gleitkommazahlen, Camunda 8 mit Dezimalzahlen. Abweichungen nur in den letzten Stellen und bei Rundung genau auf der Grenze (gegen Camunda 8.9 geprüft).',
                  example: '0.1 + 0.2\ndecimal(2.345, 2)', result: 'Synixx 0.30000000000000004 · 2.35 — Camunda 0.3 · 2.34', probe: '0.1 + 0.2',
                  note: 'Testfälle mit Geldbeträgen: für Grenzwerte die Camunda-Zahl erwarten oder ganzzahlig rechnen.' },
                { name: 'Ausdrücke testen', syntax: 'Ausprobieren', desc: 'Oben in diesem Fenster über „Ausprobieren“; dieselbe Engine im Browser: nikku.github.io/feel-playground.',
                  example: '—', result: '(siehe Top-Link)', probe: false },
            ],
        },
        ];
    }
    const CATALOG = [].concat(feelGrundlagen(), feelBuiltInZahlenListen(), feelBuiltInTextZeit(), feelHinweise());

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function ensureStyle() {
        if (document.getElementById(STYLE_ID)) return;
        const s = document.createElement('style');
        s.id = STYLE_ID;
        s.textContent = `
            .qs-feelref-panel { width: 760px; height: 640px; }
            .qs-feelref-panel.qs-fullscreen {
                width: 95vw !important; height: 95vh !important;
                left: 2.5vw !important; top: 2.5vh !important;
            }
            .qs-feelref-body {
                height: 100%; overflow: auto;
                background: var(--qs-panel,#1a1d22);
                color: var(--qs-text,#e6e8eb);
                font-family: var(--qs-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
                font-size: 12px;
                line-height: 1.5;
            }
            .qs-feelref-toplinks {
                padding: 10px 12px;
                background: var(--qs-panel-3,#0f172a);
                border-bottom: 1px solid var(--qs-panel-2,#1e293b);
                display: flex; gap: 12px; flex-wrap: wrap;
                font-size: 11px;
            }
            .qs-feelref-toplinks a { color: var(--qs-blue-soft,#60a5fa); text-decoration: none; }
            .qs-feelref-toplinks a:hover { text-decoration: underline; }
            .qs-feelref-kopf { position: sticky; top: 0; z-index: 2; background: var(--qs-panel-3,#0f172a);
                border-bottom: 1px solid var(--qs-panel-2,#1e293b); }
            .qs-feelref-search { padding: 8px 12px; display: flex; gap: 8px; }
            .qs-feelref-search input {
                flex: 1; min-width: 0; background: var(--qs-panel,#1a1d22); color: var(--qs-text,#e6e8eb);
                border: 1px solid var(--qs-border,#334155); border-radius: 4px;
                padding: 5px 8px; font-size: 11px; font-family: inherit;
                box-sizing: border-box;
            }
            .qs-feelref-cat {
                margin: 12px 8px;
                border-radius: 6px;
                background: var(--qs-panel-3,#111418);
            }
            .qs-feelref-cat-head {
                padding: 8px 12px;
                font-weight: 700;
                color: var(--qs-amber,#fbbf24);
                border-bottom: 1px solid var(--qs-panel-2,#1f2937);
                display: flex; align-items: center; gap: 8px;
                cursor: pointer; user-select: none;
            }
            .qs-feelref-cat-swatch {
                display: inline-block; width: 14px; height: 14px; border-radius: 3px;
                border: 1px solid rgba(255,255,255,0.2);
            }
            .qs-feelref-cat-caret {
                margin-left: auto; font-size: 10px; color: var(--qs-text-mute,#6b7280);
            }
            .qs-feelref-cat.collapsed .qs-feelref-cat-items { display: none; }
            .qs-feelref-cat.collapsed .qs-feelref-cat-caret::after { content: '▶'; }
            .qs-feelref-cat:not(.collapsed) .qs-feelref-cat-caret::after { content: '▼'; }
            .qs-feelref-item {
                padding: 8px 12px;
                border-bottom: 1px solid var(--qs-panel-2,#1f2937);
                display: grid;
                grid-template-columns: 1fr;
                gap: 4px;
            }
            .qs-feelref-item:last-child { border-bottom: none; }
            .qs-feelref-item:hover { background: rgba(96,165,250,0.05); }
            .qs-feelref-name {
                color: var(--qs-blue-soft,#93c5fd);
                font-weight: 600;
                display: flex; align-items: baseline; gap: 8px;
            }
            .qs-feelref-syntax {
                font-family: ui-monospace, Menlo, monospace;
                font-size: 11px;
                color: var(--qs-amber-soft,#fde68a);
                background: var(--qs-panel-3,#0f1115);
                padding: 1px 6px;
                border-radius: 3px;
            }
            .qs-feelref-desc {
                color: var(--qs-text-dim,#cbd5e1);
                font-size: 11.5px;
            }
            .qs-feelref-ex {
                display: grid;
                grid-template-columns: 1fr auto 1fr;
                gap: 6px;
                align-items: stretch;
                margin-top: 3px;
                font-family: ui-monospace, Menlo, monospace;
                font-size: 11px;
            }
            .qs-feelref-ex-input {
                background: var(--qs-panel-3,#0f1115); color: var(--qs-text,#e6e8eb);
                padding: 3px 6px; border-radius: 3px;
                border: 1px solid var(--qs-panel-2,#1e293b);
                white-space: pre-wrap; word-break: break-all;
            }
            .qs-feelref-ex-arrow {
                color: var(--qs-blue-soft,#60a5fa); padding: 3px 4px; display: flex; align-items: center;
            }
            .qs-feelref-ex-out {
                background: color-mix(in srgb, var(--qs-accent,#7dd3fc) 10%, var(--qs-panel,#1a1d22)); color: var(--qs-text,#e6e8eb);
                padding: 3px 6px; border-radius: 3px;
                border: 1px solid color-mix(in srgb, var(--qs-accent,#7dd3fc) 30%, var(--qs-panel,#1a1d22));
                white-space: pre-wrap; word-break: break-all;
            }
            .qs-feelref-note {
                color: var(--qs-orange,#fb923c); font-size: 10.5px;
                background: rgba(251, 146, 60, 0.08);
                border-left: 2px solid #fb923c;
                padding: 3px 8px;
                margin-top: 2px;
            }
            .qs-feelref-probe-auf, .qs-feelref-try {
                flex: 0 0 auto; font: inherit; font-size: 11px; cursor: pointer; border-radius: 4px; padding: 3px 9px;
                background: var(--qs-panel,#1a1d22); color: var(--qs-text,#e6e8eb); border: 1px solid var(--qs-border,#334155);
            }
            .qs-feelref-probe-auf:hover, .qs-feelref-try:hover { border-color: var(--qs-accent,#7dd3fc); }
            .qs-feelref-probe-auf[aria-expanded="true"] { background: var(--qs-accent,#7dd3fc); border-color: var(--qs-accent,#7dd3fc); color: var(--qs-on-accent,#0a1f29); }
            .qs-feelref-try { margin-left: auto; padding: 0 7px; font-weight: 400; opacity: 0; }
            .qs-feelref-item:hover .qs-feelref-try, .qs-feelref-try:focus-visible { opacity: 1; }
            @media (hover: none) { .qs-feelref-try { opacity: 1; } }
            .qs-feelref-item.qs-hidden { display: none; }
            .qs-feelref-cat.qs-hidden { display: none; }
        `;
        document.head.appendChild(s);
    }

    // FEEL-Engine für „Ausprobieren“: Simulations-Bündel bzw. Plugin-Entry. Fehlt sie, gibt es den Bereich nicht.
    function probeEngine() { return window.QsFeelProbe && window.QsFeelEngine ? window.QsFeelEngine : null; }
    const PROBE_LS = 'qs-feelref-probe';   // '1' = aufgeklappt
    function funktionsNamen() {
        return [].concat(...CATALOG.map((c) => c.items)).map((it) => (/^([a-z][a-z ]*)\(/.exec(it.syntax || '') || [])[1])
            .filter((n) => n && n !== 'function').concat('round half down', 'round up', 'round down');
    }
    // Bereich „Ausprobieren“ einhängen: Knopf neben der Suche, „Ausprobieren“ an jedem Beispiel.
    function probeEinhaengen(div, viewer) {
        const engine = probeEngine(), knopf = div.querySelector('.qs-feelref-probe-auf');
        if (!engine || !knopf) return;
        const probe = window.QsFeelProbe.baue(engine, { funktionen: funktionsNamen(), quellen: () => window.QsFeelProbe.modellQuellen(viewer) });
        div.querySelector('.qs-feelref-kopf').appendChild(probe.el);
        const zeige = (auf) => {
            probe.el.hidden = !auf; knopf.setAttribute('aria-expanded', String(!!auf));
            try { localStorage.setItem(PROBE_LS, auf ? '1' : '0'); } catch { /* nur für dieses Fenster */ }
        };
        let auf = false;
        try { auf = localStorage.getItem(PROBE_LS) === '1'; } catch { /* Vorgabe: zu */ }
        zeige(auf);
        knopf.addEventListener('click', () => { zeige(probe.el.hidden); if (!probe.el.hidden) probe.fokus(); });
        div.addEventListener('click', (e) => {
            const b = e.target.closest('.qs-feelref-try');
            if (!b) return;
            zeige(true); probe.setze(b.getAttribute('data-probe')); probe.fokus();
        });
        // Sprung von einem Ausdruck im Modell (qs-feel-sprung.js)
        div.__qsProbiere = (ausdruck, poolId) => { zeige(true); probe.setze(ausdruck); probe.ausPool(poolId); probe.fokus(); };
    }

    function renderCatalog() {
        const out = [];
        const mitProbe = !!probeEngine();
        out.push('<div class="qs-feelref-kopf"><div class="qs-feelref-search"><input type="text" placeholder="Suche (Name, Syntax, Beschreibung)…" autofocus>'
            + (mitProbe ? '<button type="button" class="qs-feelref-probe-auf" aria-expanded="false" title="Eigenen Ausdruck eingeben und auswerten">Ausprobieren</button>' : '') + '</div></div>');
        for (const cat of CATALOG) {
            out.push('<div class="qs-feelref-cat" data-cat="' + esc(cat.category) + '">');
            out.push('<div class="qs-feelref-cat-head"><span class="qs-feelref-cat-swatch" style="background:' + esc(cat.color) + ';"></span><span>' + esc(cat.category) + '</span><span class="qs-feelref-cat-caret"></span></div>');
            out.push('<div class="qs-feelref-cat-items">');
            for (const it of cat.items) {
                out.push('<div class="qs-feelref-item" data-name="' + esc((it.name || '') + ' ' + (it.syntax || '') + ' ' + (it.desc || '')).toLowerCase() + '">');
                out.push('<div class="qs-feelref-name"><span>' + esc(it.name) + '</span><code class="qs-feelref-syntax">' + esc(it.syntax || '') + '</code>'
                    + (mitProbe && it.example && it.probe !== false ? '<button type="button" class="qs-feelref-try" title="Dieses Beispiel oben einsetzen" data-probe="' + esc(it.probe || it.example) + '">Ausprobieren</button>' : '') + '</div>');
                if (it.desc) out.push('<div class="qs-feelref-desc">' + esc(it.desc) + '</div>');
                if (it.example) {
                    out.push('<div class="qs-feelref-ex">');
                    out.push('<div class="qs-feelref-ex-input">' + esc(it.example) + '</div>');
                    out.push('<div class="qs-feelref-ex-arrow">→</div>');
                    out.push('<div class="qs-feelref-ex-out">' + esc(it.result || '') + '</div>');
                    out.push('</div>');
                }
                if (it.note) out.push('<div class="qs-feelref-note">⚠ ' + esc(it.note) + '</div>');
                out.push('</div>');
            }
            out.push('</div></div>');
        }
        out.push('<div class="qs-feelref-toplinks">');
        out.push('<strong style="color:var(--qs-text-dim,#cbd5e1);">Weiterführend:</strong>');
        out.push('<a href="' + esc(LINKS.omgDmn) + '" target="_blank" rel="noopener">DMN/FEEL Spec (OMG)</a>');
        out.push('<a href="' + esc(LINKS.feelinGh) + '" target="_blank" rel="noopener">feelin GitHub</a>');
        out.push('<a href="' + esc(LINKS.playground) + '" target="_blank" rel="noopener">Feel-Playground</a>');
        out.push('<a href="' + esc(LINKS.camFeel) + '" target="_blank" rel="noopener">Camunda FEEL-Docs</a>');
        out.push('</div>');
        return out.join('');
    }

    function attachFeelReference(viewer) {
        if (!viewer) return null;
        if (viewer.__qsFeelReference) return viewer.__qsFeelReference;
        ensureStyle();
        try { if (window.qsCommentMedia && window.qsCommentMedia.ensureStyles) window.qsCommentMedia.ensureStyles(); } catch {}

        let panel = null;
        let onCloseCb = null;

        function applySearch(q) {
            if (!panel) return;
            q = (q || '').trim().toLowerCase();
            const items = panel.querySelectorAll('.qs-feelref-item');
            const cats = panel.querySelectorAll('.qs-feelref-cat');
            if (!q) {
                items.forEach((el) => el.classList.remove('qs-hidden'));
                cats.forEach((el) => el.classList.remove('qs-hidden'));
                return;
            }
            cats.forEach((cat) => {
                let anyVisible = false;
                cat.querySelectorAll('.qs-feelref-item').forEach((el) => {
                    const txt = el.getAttribute('data-name') || '';
                    if (txt.indexOf(q) !== -1) { el.classList.remove('qs-hidden'); anyVisible = true; }
                    else el.classList.add('qs-hidden');
                });
                cat.classList.toggle('qs-hidden', !anyVisible);
                // Bei Suche immer ausklappen
                if (anyVisible) cat.classList.remove('collapsed');
            });
        }

        function buildPanel() {
            const div = document.createElement('div');
            div.className = 'qs-cm-popup qs-cm-popup-pinned qs-feelref-panel';
            div.innerHTML =
                '<div class="qs-cm-popup-header">' +
                  '<span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--qs-blue-soft,#93c5fd);"><span data-icon="sigma"></span>FEEL-Referenz</span>' +
                  '<div class="qs-cm-popup-actions">' +
                    '<button class="qs-cm-popup-btn" data-act="fullscreen" title="Vollbild ein/aus"><span data-icon="maximize">⛶</span></button>' +
                    '<button class="qs-cm-popup-btn" data-act="close" title="Schließen"><span data-icon="x">✕</span></button>' +
                  '</div>' +
                '</div>' +
                '<div class="qs-cm-popup-body-wrap">' +
                  '<div class="qs-feelref-body">' + renderCatalog() + '</div>' +
                '</div>';
            document.body.appendChild(div);
            div.style.left = '60px';
            div.style.top  = '340px';
            try { window.qsCommentMedia && window.qsCommentMedia.bringToFront && window.qsCommentMedia.bringToFront(div); } catch {}
            div.addEventListener('mousedown', () => {
                try { window.qsCommentMedia && window.qsCommentMedia.bringToFront && window.qsCommentMedia.bringToFront(div); } catch {}
            }, true);

            // Drag (Header)
            const header = div.querySelector('.qs-cm-popup-header');
            let dragOff = null;
            header.addEventListener('mousedown', (e) => {
                if (e.target.closest('button')) return;
                const r = div.getBoundingClientRect();
                dragOff = { x: e.clientX - r.left, y: e.clientY - r.top };
                div.style.left = r.left + 'px'; div.style.top = r.top + 'px';
                e.preventDefault();
            });
            function onMove(e) {
                if (!dragOff) return;
                div.style.left = (e.clientX - dragOff.x) + 'px';
                div.style.top  = (e.clientY - dragOff.y) + 'px';
            }
            function onUp() { dragOff = null; }
            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', onUp);

            // Buttons
            div.querySelector('[data-act="fullscreen"]').addEventListener('click', (e) => { e.stopPropagation(); div.classList.toggle('qs-fullscreen'); });
            div.querySelector('[data-act="close"]').addEventListener('click', closePanel);
            // Gemeinsame Fensterverwaltung, wenn die Seite sie hat (Lage/Andocken merken, Esc,
            // „Alle Fenster schließen“); im Camunda-Plugin gibt es qsWindow nicht → unverändert.
            try { if (window.qsWindow && window.qsWindow.adopt) window.qsWindow.adopt(div, { id: 'feel-referenz', closeBtn: div.querySelector('[data-act="close"]') }); } catch { /* optional */ }
            div.tabIndex = -1;
            div.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanel(); });

            probeEinhaengen(div, viewer);

            // Kategorie-Toggle
            div.querySelectorAll('.qs-feelref-cat-head').forEach((head) => {
                head.addEventListener('click', () => {
                    head.parentElement.classList.toggle('collapsed');
                });
            });

            // Live-Suche
            const searchInp = div.querySelector('.qs-feelref-search input');
            if (searchInp) {
                searchInp.addEventListener('input', () => applySearch(searchInp.value));
                setTimeout(() => { try { if (!div.contains(document.activeElement) || document.activeElement === div) searchInp.focus(); } catch {} }, 50);
            }

            function destroy() {
                document.removeEventListener('mousemove', onMove);
                document.removeEventListener('mouseup', onUp);
                div.remove();
                panel = null;
            }
            div.__qsDestroy = destroy;
            return div;
        }

        function openPanel() {
            if (panel) { try { window.qsCommentMedia && window.qsCommentMedia.bringToFront && window.qsCommentMedia.bringToFront(panel); } catch {} return; }
            panel = buildPanel();
        }
        function closePanel() {
            if (panel && panel.__qsDestroy) panel.__qsDestroy();
            panel = null;
            try { if (typeof onCloseCb === 'function') onCloseCb(); } catch {}
        }
        function refresh() { /* statisch */ }
        function isPanelOpen() { return !!panel; }
        function setOnClose(fn) { onCloseCb = (typeof fn === 'function') ? fn : null; }

        // Ausdruck in „Ausprobieren“ einsetzen, mit den Werten des Pools (null = erste Quelle)
        function probiere(ausdruck, poolId) { openPanel(); if (panel.__qsProbiere) panel.__qsProbiere(ausdruck, poolId); }

        const api = { openPanel, closePanel, refresh, isPanelOpen, setOnClose, probiere };
        viewer.__qsFeelReference = api;
        return api;
    }

    window.attachFeelReference = attachFeelReference;
    // Katalog auch als DATEN exportieren — Single Source für die FEEL-Inline-Hilfe
    // (qs-feel-autocomplete.js zieht daraus die eingebauten Funktionen; ohne den
    // Export gäbe es einen zweiten Katalog, der auseinanderläuft).
    window.QsFeelReferenceData = CATALOG;
})();
