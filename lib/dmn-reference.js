// SPDX-License-Identifier: MIT
// Copyright (c) 2024-2026 SmartBPM, Michael Ricken — Synixx-Werkzeugfamilie.
// Dieses Modul ist Teil der MIT-veröffentlichten Camunda-Modeler-Plugins
// (Repo synixx-camunda-plugins); die MIT-Lizenz gilt für DIESE Datei auch
// innerhalb des Synixx-Gesamtprojekts.
// Interaktive DMN-Referenz.
// Toggle-Pille oeffnet ein floating Pin-Panel mit kategorisiertem Cheatsheet
// fuer DMN 1.3+ Konzepte (Decision Tables, Hit Policies, Unary Tests, FEEL in
// Cells) inkl. Synixx-Integration via qs:dmnDecision.
//
// API: attachDmnReference(viewer) → { isPanelOpen, openPanel, closePanel, setOnClose, ... }

(function () {
    'use strict';

    const STYLE_ID = 'qs-dmnref-style';

    const LINKS = {
        omg:     'https://www.omg.org/spec/DMN/1.5/About-DMN/',
        camDmn:  'https://docs.camunda.io/docs/components/modeler/dmn/',
        dmnTck:  'https://dmn-tck.github.io/tck/',
        feelinGh: 'https://github.com/nikku/feelin',
    };

    // Jeder Eintrag: { name, syntax?, desc, example?, result?, note?, table? }
    // - table: ASCII-Decision-Table als Mini-Beispiel (optional, statt example)
    // - probe: was „Ausprobieren“ einsetzt: { zelle, wert, werte } für eine Eingangszelle,
    //   { ergebnis, werte } für eine Ergebniszelle; alle Werte als FEEL-Text. Ohne probe kein Knopf.
    function dmnKonzepteHitPolicies() {
        return [
        {
            category: 'Konzepte (DRG)',
            items: [
                { name: 'Decision', syntax: '<bpmn:businessRuleTask>',
                  desc: 'Eine Entscheidung. Hat genau eine Ausgabe-Logik, typischerweise eine Decision Table. Im BPMN wird sie über einen BusinessRuleTask referenziert (qs:dmnDecision).',
                  example: '<qs:dmnDecision src="entscheidungen.dmn" decisionId="rabatt"/>', result: '(DMN wird ausgewertet)' },
                { name: 'Decision Table', syntax: 'rows × (inputs|outputs)',
                  desc: 'Tabellarische Repräsentation einer Entscheidung. Jede Zeile = eine Regel; Spalten links = Input-Tests, Spalten rechts = Outputs.',
                  example: '(siehe „Hit Policies" unten)', result: '' },
                { name: 'DRG (Decision Requirements Graph)', syntax: '',
                  desc: 'Diagramm das Decisions, ihre Input-Daten und Beziehungen visualisiert. Eine DMN-Datei kann mehrere verkettete Decisions enthalten.',
                  example: '', result: '' },
                { name: 'Input Data', syntax: '',
                  desc: 'Externe Werte, die in Decisions einfließen. In Synixx: kommen aus qs:dmnInput-Mappings am BusinessRuleTask oder aus dem Sim-Kontext (varValues).',
                  example: '<qs:dmnInput name="alter" expression="kunde.alter"/>', result: '' },
                { name: 'BKM (Business Knowledge Model)', syntax: 'Geschäftswissensmodell',
                  desc: 'Wiederverwendbare Logik mit Parametern (Tabelle oder FEEL-Ausdruck), die mehrere Decisions aufrufen. Synixx wertet BKMs aus — siehe Kategorie „Geschäftswissen & Ausdrücke“.',
                  example: '', result: '' },
                { name: 'Information Requirement', syntax: '→',
                  desc: 'Verbindungspfeil im DRG: zeigt dass eine Decision Werte einer anderen oder Input-Daten benötigt.',
                  example: '', result: '' },
            ],
        },
        {
            category: 'Geschäftswissen & Ausdrücke',
            items: [
                { name: 'Geschäftswissensmodell (BKM)', syntax: 'Name(parameter)',
                  desc: 'Logik einmal, Aufruf überall: ein BKM hat Parameter und einen Rumpf (Entscheidungstabelle oder FEEL-Ausdruck), der NUR die Parameter liest. Beispiel CarBoost: Stundensatz(klasse). Mit Tabelle anlegen: BKM im DRD → Ersetzen → „Decision table“.',
                  result: 'Stundensatz("SUV") = 130',
                  example: 'BKM Stundensatz(klasse: string) — UNIQUE\n klasse        │ Stundensatz\n───────────────┼────────────\n "Kompakt"     │ 95\n "Mittel"      │ 110\n "SUV"         │ 130' },
                { name: 'Literal-Ausdruck (Decision)', syntax: 'Entscheidung = FEEL',
                  desc: 'Die Entscheidung ist ein einzelner FEEL-Ausdruck über ihre Eingaben und vorgelagerte Entscheidungen.',
                  example: 'Inspektionspreis = Satz * inspektion_aw / 10\nmit Satz = 130, inspektion_aw = 15', result: '195',
                  probe: { ergebnis: 'Satz * inspektion_aw / 10', werte: { Satz: '130', inspektion_aw: '15' } } },
                { name: 'Aufruf im Ausdruck', syntax: 'BKM(argumente)',
                  desc: 'Ein Literal-Ausdruck ruft das BKM wie eine Funktion auf (Argumente in Parameter-Reihenfolge oder benannt).',
                  example: 'Zusatzpreis = Stundensatz(fahrzeug.klasse) * zusatz_aw / 10\nmit klasse = "SUV", zusatz_aw = 20', result: '260' },
                { name: 'Aufruf (Invocation)', syntax: 'BKM + Binding je Parameter',
                  desc: 'Eigene Entscheidungslogik ohne Formel: aufgerufenes BKM und je Parameter ein Binding „Parameter = Ausdruck“. Anlegen in Synixx: Entscheidung im DRD → Ersetzen → „Invocation (BKM call)“. Im DRD trägt sie das Abzeichen „ƒ Aufruf“; Klick öffnet die Bindings.',
                  example: 'Satz = Stundensatz mit klasse = fahrzeug.klasse\n(fahrzeug.klasse = "SUV")', result: '130' },
                { name: 'Wissensanforderung', syntax: '- - ▸',
                  desc: 'Gestrichelter Pfeil vom BKM zur aufrufenden Entscheidung. Synixx legt ihn an, sobald ein Ausdruck das BKM aufruft; die Prüfung meldet Aufrufe ohne Pfeil und Pfeile ohne Aufruf.',
                  example: '', result: '' },
                { name: 'Null-Falle', syntax: 'kein Treffer → null',
                  desc: 'Greift im BKM keine Regel, ist das Ergebnis null — und jede Rechnung damit auch. Kein Fehler, auch in Camunda 8 nicht; nur die Synixx-Prüfung warnt vorher („keine Regel greift bei … = anderer Wert“).',
                  example: 'Stundensatz("Transporter")\nAbhilfe: Regel für „sonst“ (-) mit einem Wert oder einer Kennzeichnung', result: 'null' },
            ],
        },
        {
            category: 'Hit Policies (Single Output)',
            items: [
                { name: 'UNIQUE (U)', syntax: 'Default',
                  desc: 'Genau EINE Regel darf matchen. Bei mehreren Treffern = Validierungs-Fehler. Sicherste Wahl für gut definierte Regelwerke.',
                  example: 'Eingabe: alter=18 → erste Tabelle unten',
                  result: 'genau 1 Treffer → liefert dessen Output' },
                { name: 'FIRST (F)', syntax: '',
                  desc: 'Mehrere Regeln dürfen matchen — der erste Treffer (zeilenweise von oben) wird genommen. Pragmatisch wenn Regel-Reihenfolge die Priorität ist.',
                  example: 'Regel 1: alter < 18 → "rabatt 50%"\nRegel 2: alter < 25 → "rabatt 20%"\nEingabe: 17',
                  result: '"rabatt 50%" (Regel 1 first)' },
                { name: 'PRIORITY (P)', syntax: '',
                  desc: 'Mehrere Treffer erlaubt — der mit der höchsten Output-Priorität gewinnt (Output-Werte sind hierarchisch geordnet, z.B. "high","medium","low").',
                  example: 'Outputs: high > medium > low (so deklariert)',
                  result: 'Bei Treffer "low" + "high" → "high"' },
                { name: 'ANY (A)', syntax: '',
                  desc: 'Mehrere Regeln dürfen matchen, aber ALLE MÜSSEN denselben Output liefern (redundante Regeln). Bei Diskrepanz = Fehler.',
                  example: 'Regel A: x>10 → "ja"\nRegel B: y>5 → "ja"\nx=12, y=10',
                  result: '"ja" (beide treffen, gleicher Output)' },
            ],
        },
        {
            category: 'Hit Policies (Multiple Outputs)',
            items: [
                { name: 'COLLECT (C)', syntax: '',
                  desc: 'Sammelt ALLE Treffer als Liste. Reihenfolge unbestimmt. Ohne Aggregator: Liste von Outputs. Mit Aggregator: ein einzelner Wert (siehe unten).',
                  example: 'Eingabe matched 3 Regeln',
                  result: 'liste mit 3 Output-Werten' },
                { name: 'COLLECT + SUM (C+)', syntax: 'C+',
                  desc: 'Aggregator: addiert Output-Werte aller Treffer. Output muss numerisch sein.',
                  example: 'Treffer-Outputs: 10, 20, 5',
                  result: '35' },
                { name: 'COLLECT + MIN (C<)', syntax: 'C<',
                  desc: 'Aggregator: Minimum aller Treffer.',
                  example: 'Treffer-Outputs: 10, 20, 5',
                  result: '5' },
                { name: 'COLLECT + MAX (C>)', syntax: 'C>',
                  desc: 'Aggregator: Maximum aller Treffer.',
                  example: 'Treffer-Outputs: 10, 20, 5',
                  result: '20' },
                { name: 'COLLECT + COUNT (C#)', syntax: 'C#',
                  desc: 'Aggregator: Anzahl Treffer.',
                  example: 'Treffer-Outputs: 10, 20, 5',
                  result: '3' },
                { name: 'RULE ORDER (R)', syntax: 'R',
                  desc: 'Wie COLLECT, aber Reihenfolge = XML-Reihenfolge der Regeln.',
                  example: 'Regeln 1,3,5 treffen',
                  result: '[output1, output3, output5]' },
                { name: 'OUTPUT ORDER (O)', syntax: 'O',
                  desc: 'Wie COLLECT, aber sortiert nach Output-Priorität (wie PRIORITY, aber mit allen Treffern).',
                  example: 'Outputs sortiert high > medium > low',
                  result: '["high", "high", "medium", "low"]' },
            ],
        },
        ];
    }
    function dmnSpalten() {
        return [
        {
            category: 'Input-Spalten · Unary Tests',
            items: [
                { name: 'Konstante', syntax: 'value',
                  desc: 'Direkter Vergleich auf Gleichheit. Strings IN ANFÜHRUNGSZEICHEN.',
                  example: '5  ·  "gold"  ·  true', result: 'matched wenn Input gleich', probe: { zelle: '"gold"', wert: '"gold"' } },
                { name: 'Vergleichs-Operator', syntax: '< <= > >= = !=',
                  desc: 'Beziehung zum Input-Wert.',
                  example: '>= 18  ·  != "blocked"', result: 'matched wenn Bedingung wahr', probe: { zelle: '>= 18', wert: '18' } },
                { name: 'Bereich (geschlossen)', syntax: '[lo..hi]',
                  desc: 'Inklusiv beide Grenzen.',
                  example: '[18..65]', result: 'matched wenn 18 ≤ x ≤ 65', probe: { zelle: '[18..65]', wert: '65' } },
                { name: 'Bereich (offen)', syntax: '(lo..hi)  oder  [lo..hi)',
                  desc: 'Runde Klammer = exklusiv, eckig = inklusiv. Kombinationen möglich.',
                  example: '[0..100)', result: 'matched wenn 0 ≤ x < 100', probe: { zelle: '[0..100)', wert: '100' } },
                { name: 'Liste / OR-Verknüpfung', syntax: 'v1, v2, v3',
                  desc: 'Komma-separierte Liste — matched wenn Input EINEN dieser Werte hat.',
                  example: '"gold", "silver", "bronze"', result: 'matched bei einem der drei', probe: { zelle: '"gold", "silver", "bronze"', wert: '"silver"' } },
                { name: 'Negation', syntax: 'not(...)',
                  desc: 'Negiert einen Unary Test.',
                  example: 'not(0)  ·  not("blocked", "fraud")', result: 'matched wenn NICHT 0 / nicht in Liste', probe: { zelle: 'not("blocked", "fraud")', wert: '"ok"' } },
                { name: 'Wildcard', syntax: '-',
                  desc: 'Bindestrich = „egal" / „matched immer". Praktisch wenn nur andere Spalten relevant sind.',
                  example: '-', result: 'matched immer', probe: { zelle: '-', wert: '42' } },
                { name: 'FEEL-Ausdruck', syntax: '? expr',
                  desc: 'Verweis auf den Input-Wert via `?` (Standard-FEEL). Erlaubt komplexe Logik.',
                  example: '? > preis * 1.5', result: 'matched wenn input > preis*1.5', probe: { zelle: '? > preis * 1.5', wert: '40', werte: { preis: '20' } } },
            ],
        },
        {
            category: 'Output-Spalten',
            items: [
                { name: 'Konstante', syntax: 'literal',
                  desc: 'Direkter Wert. Strings in Anführungszeichen, Zahlen ohne.',
                  example: '"Gold-Kunde"  ·  42  ·  true', result: 'wird als Output geliefert', probe: { ergebnis: '"Gold-Kunde"' } },
                { name: 'FEEL-Expression', syntax: 'beliebige FEEL',
                  desc: 'Output kann jeder FEEL-Ausdruck sein — referenziert Inputs und andere Decisions.',
                  example: 'preis * (1 - rabatt/100)', result: 'berechneter Wert', probe: { ergebnis: 'preis * (1 - rabatt/100)', werte: { preis: '200', rabatt: '15' } } },
                { name: 'Context (Objekt)', syntax: '{f1: ..., f2: ...}',
                  desc: 'Output kann ein Context sein — mehrere Output-Felder zugleich.',
                  example: '{rabatt: 20, gruppe: "premium"}', result: 'Objekt mit beiden Feldern', probe: { ergebnis: '{rabatt: 20, gruppe: "premium"}' } },
                { name: 'Liste', syntax: '[v1, v2, ...]',
                  desc: 'Output als Liste, z.B. bei COLLECT-Hit-Policy aggregierte Treffer.',
                  example: '[product1, product2]', result: 'Liste', probe: { ergebnis: '[product1, product2]', werte: { product1: '"Kajak"', product2: '"SUP"' } } },
                { name: 'null', syntax: 'null',
                  desc: 'Explizit kein Wert. Wird oft als Default-Output gesetzt wenn keine Regel matched.',
                  example: 'null', result: 'null', probe: { ergebnis: 'null' } },
            ],
        },
        ];
    }
    function dmnSynixxBeispiel() {
        return [
        {
            category: 'qs:dmnDecision (Synixx-Integration)',
            items: [
                { name: 'BusinessRuleTask + DMN', syntax: '<qs:dmnDecision>',
                  desc: 'Verknüpft einen BusinessRuleTask mit einer Decision in einer DMN-Datei. Wird beim Token-Eintritt evaluiert.',
                  example: '<qs:dmnDecision src="./entscheidungen.dmn" decisionId="rabatt" pause="false">',
                  result: 'DMN läuft, Output → Sim-Kontext' },
                { name: 'Input-Mapping', syntax: '<qs:dmnInput name="..." expression="..."/>',
                  desc: 'Berechnet einen FEEL-Ausdruck und übergibt ihn unter `name` an die DMN. Leeres expression = Variable gleichen Namens aus varValues nehmen.',
                  example: '<qs:dmnInput name="alter" expression="kunde.alter"/>',
                  result: 'DMN sieht alter=…' },
                { name: 'Output-Mapping', syntax: '<qs:dmnOutput from="..." to="..."/>',
                  desc: 'Mappt einen DMN-Output-Namen (from) auf einen Sim-Variablennamen (to). Mehrfach möglich.',
                  example: '<qs:dmnOutput from="kategorie" to="rabattKategorie"/>',
                  result: 'varValues.rabattKategorie wird gesetzt' },
                { name: 'Pause-Modus', syntax: 'pause="true"',
                  desc: 'Zwingt das Modal zur DMN-Auswertung statt Auto-Eval. Praktisch für Debugging oder wenn Inputs erst durch User-Entscheidung kommen.',
                  example: '<qs:dmnDecision … pause="true">',
                  result: 'Modal beim Token-Eintritt' },
                { name: 'Globaler Pause-Toggle', syntax: '⏸ DMN pausiert',
                  desc: 'Im Werkzeuge-Dropdown: globaler Override. Wenn an, pausieren ALLE DMN-Decisions (egal was die XML-Attribut sagt).',
                  example: '(siehe Werkzeuge → Simulation)',
                  result: 'alle DMN → Modal' },
                { name: 'Decision-Eval testen', syntax: '🌳 DMN-Tester Plugin',
                  desc: 'Separates Plugin: lädt eine DMN-Datei, lässt manuell Eingaben setzen und sieht alle Decisions live ausgewertet. Ohne BPMN-Sim.',
                  example: '(Pill „DMN-Tester")',
                  result: '' },
            ],
        },
        {
            category: 'Engine-Hinweise (feelin)',
            items: [
                { name: 'DMN-Version', syntax: 'feelin 8.x',
                  desc: 'Deckt DMN-1.3/1.4-FEEL ab. Spec ist DMN 1.5 (2023) — die meisten Konstrukte sind aber bereits in 1.3 enthalten.',
                  example: '', result: '', note: 'Nicht 100% DMN-TCK-konform — exotische Konstrukte können abweichen.' },
                { name: 'Unary Tests vs. FEEL', syntax: 'Input-Cell vs. Output-Cell',
                  desc: 'Input-Cells sind Unary Tests (Pattern Matching gegen Input-Wert). Output-Cells sind volle FEEL-Expressions. Verwechseln führt zu Fehlern.',
                  example: 'Input: [18..65]   Output: 18..65 würde Range-Literal sein',
                  result: '' },
                { name: 'Hit Policy fehlt', syntax: 'Default = UNIQUE',
                  desc: 'Wenn keine Hit Policy angegeben, wird UNIQUE angenommen. Bei mehreren Treffern → Fehler oder erster Treffer (engine-abhängig).',
                  example: '', result: '' },
                { name: 'Fehlende Defaults', syntax: 'Output bei 0 Treffern',
                  desc: 'Wenn keine Regel matched und keine Default-Output-Werte gesetzt sind, liefert die Decision null. Im Sim-Kontext erscheint die Output-Variable mit null.',
                  example: '', result: '' },
                { name: 'Strings ohne Quotes', syntax: 'Falle!',
                  desc: 'Häufiger Fehler: in Input/Output-Cell Strings ohne `"`. Werden dann als Variable interpretiert → null oder Warning.',
                  example: 'gold (ohne Quotes)  ·  "gold" (richtig)',
                  result: '', probe: { zelle: 'gold', wert: '"gold"' } },
            ],
        },
        {
            category: 'Beispiel-Tabelle: Rabatt nach Alter',
            items: [
                { name: 'Decision Table',
                  desc: 'Klassisches FIRST-Hit-Policy-Beispiel. Erste matchende Regel gewinnt — Regel-Reihenfolge codiert die Priorität (jüngere Alter zuerst, da spezifischer).',
                  syntax: 'F (FIRST)',
                  example: 'Hit Policy: F\n\n#  alter      kundenstufe   |  rabatt\n1  < 18       -             |  50\n2  [18..25]   "premium"     |  30\n3  [18..25]   -             |  20\n4  -          "premium"     |  15\n5  -          -             |  10',
                  result: 'Eingabe (alter=22, kundenstufe="premium") → Regel 2 → rabatt = 30' },
                { name: 'UNIQUE-Variante',
                  desc: 'Gleiche Logik mit UNIQUE — funktioniert nur wenn Regeln disjunkt sind. Praktisch schwerer hinzubekommen.',
                  syntax: 'U (UNIQUE)',
                  example: 'Hit Policy: U\n\n#  alter        kundenstufe   |  rabatt\n1  < 18         -             |  50\n2  [18..25]     "premium"     |  30\n3  [18..25]     not("premium")|  20\n4  > 25         "premium"     |  15\n5  > 25         not("premium")|  10',
                  result: '' },
            ],
        },
        ];
    }
    const CATALOG = [].concat(dmnKonzepteHitPolicies(), dmnSpalten(), dmnSynixxBeispiel());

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
            .qs-dmnref-panel { width: 780px; height: 640px; }
            .qs-dmnref-panel.qs-fullscreen {
                width: 95vw !important; height: 95vh !important;
                left: 2.5vw !important; top: 2.5vh !important;
            }
            .qs-dmnref-body {
                height: 100%; overflow: auto;
                background: var(--qs-panel,#1a1d22);
                color: var(--qs-text,#e6e8eb);
                font-family: var(--qs-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
                font-size: 12px;
                line-height: 1.5;
            }
            .qs-dmnref-toplinks {
                padding: 10px 12px;
                border-top: 1px solid var(--qs-border-soft,#2a2e36);
                display: flex; gap: 12px; flex-wrap: wrap;
                font-size: 11px;
            }
            .qs-dmnref-toplinks a { color: var(--qs-accent,#7dd3fc); text-decoration: none; }
            .qs-dmnref-toplinks a:hover { text-decoration: underline; }
            .qs-dmnref-kopf { position: sticky; top: 0; z-index: 2;
                background: var(--qs-panel,#1a1d22); border-bottom: 1px solid var(--qs-border-soft,#2a2e36); }
            .qs-dmnref-search { padding: 8px 12px; display: flex; gap: 8px; }
            .qs-dmnref-search input {
                flex: 1; min-width: 0; background: var(--qs-panel,#1a1d22); color: var(--qs-text,#e6e8eb);
                border: 1px solid var(--qs-border,#334155); border-radius: 4px;
                padding: 5px 8px; font-size: 11px; font-family: inherit;
                box-sizing: border-box;
            }
            /* Farbsprache: Kategorien und Namen in Schriftfarbe, Akzentblau nur für Links und aktive
               Knöpfe, Amber nur für Warnungen. */
            .qs-dmnref-cat { margin: 0 4px; border-top: 1px solid var(--qs-border-soft,#2a2e36); }
            .qs-dmnref-kopf + .qs-dmnref-cat { border-top: 0; }
            .qs-dmnref-cat-head {
                padding: 9px 8px;
                font-size: 13px; font-weight: 600;
                display: flex; align-items: center; gap: 8px;
                cursor: pointer; user-select: none;
            }
            .qs-dmnref-cat-n { margin-left: auto; font-size: 11px; font-weight: 500; color: var(--qs-text-mute,#94a3b8); }
            .qs-dmnref-cat-caret { font-size: 10px; color: var(--qs-text-mute,#94a3b8); }
            .qs-dmnref-cat.collapsed .qs-dmnref-cat-items { display: none; }
            .qs-dmnref-cat.collapsed .qs-dmnref-cat-caret::after { content: '▶'; }
            .qs-dmnref-cat:not(.collapsed) .qs-dmnref-cat-caret::after { content: '▼'; }
            .qs-dmnref-item {
                padding: 10px 8px;
                border-bottom: 1px solid var(--qs-border-soft,#2a2e36);
                display: grid;
                grid-template-columns: 1fr;
                gap: 4px;
            }
            .qs-dmnref-item:last-child { border-bottom: none; }
            .qs-dmnref-item:hover { background: color-mix(in srgb, var(--qs-accent,#7dd3fc) 5%, transparent); }
            .qs-dmnref-name {
                font-weight: 600;
                display: flex; align-items: baseline; gap: 8px;
            }
            .qs-dmnref-syntax {
                font-family: ui-monospace, Menlo, monospace;
                font-size: 11px;
                color: var(--qs-text-dim,#cbd5e1);
                background: var(--qs-panel-3,#0f1115);
                padding: 1px 6px;
                border-radius: 3px;
            }
            .qs-dmnref-desc {
                color: var(--qs-text-dim,#cbd5e1);
                font-size: 11.5px;
            }
            .qs-dmnref-ex {
                background: var(--qs-panel-3,#0f1115); color: var(--qs-text,#e6e8eb);
                padding: 5px 8px; border-radius: 3px;
                border: 1px solid transparent;
                font-family: ui-monospace, Menlo, monospace;
                font-size: 11px;
                white-space: pre-wrap; word-break: break-word;
                margin-top: 3px;
            }
            .qs-dmnref-result {
                background: color-mix(in srgb, var(--qs-accent,#7dd3fc) 10%, var(--qs-panel,#1a1d22)); color: var(--qs-text,#e6e8eb);
                padding: 3px 8px; border-radius: 3px;
                border: 1px solid color-mix(in srgb, var(--qs-accent,#7dd3fc) 30%, var(--qs-panel,#1a1d22));
                font-family: ui-monospace, Menlo, monospace;
                font-size: 11px;
                margin-top: 2px;
                white-space: pre-wrap;
            }
            .qs-dmnref-note { --w: var(--qs-amber,#fbbf24);
                color: var(--w); font-size: 11px;
                background: color-mix(in srgb, var(--w) 9%, var(--qs-panel,#1a1d22));
                border-left: 2px solid var(--w);
                padding: 3px 8px;
                margin-top: 2px;
            }
            .qs-dmnref-probe-auf, .qs-dmnref-try {
                flex: 0 0 auto; font: inherit; font-size: 11px; cursor: pointer; border-radius: 4px; padding: 3px 9px;
                background: var(--qs-panel,#1a1d22); color: var(--qs-text,#e6e8eb); border: 1px solid var(--qs-border,#334155);
            }
            .qs-dmnref-probe-auf:hover, .qs-dmnref-try:hover { border-color: var(--qs-accent,#7dd3fc); }
            .qs-dmnref-probe-auf[aria-expanded="true"] { background: var(--qs-accent,#7dd3fc); border-color: var(--qs-accent,#7dd3fc); color: var(--qs-on-accent,#0a1f29); }
            .qs-dmnref-try { margin-left: auto; padding: 0 7px; font-weight: 400; opacity: 0; }
            .qs-dmnref-item:hover .qs-dmnref-try, .qs-dmnref-try:focus-visible { opacity: 1; }
            @media (hover: none) { .qs-dmnref-try { opacity: 1; } }
            .qs-dmnref-item.qs-hidden { display: none; }
            .qs-dmnref-cat.qs-hidden { display: none; }
        `;
        document.head.appendChild(s);
    }

    // FEEL-Engine für „Ausprobieren“: Simulations-Bündel bzw. Plugin-Entry. Fehlt sie, gibt es den Bereich nicht.
    function probeEngine() {
        const E = window.QsFeelEngine;
        return window.QsDmnProbe && window.QsFeelProbe && E && E.unaryTest ? E : null;
    }
    const PROBE_LS = 'qs-dmnref-probe';   // '1' = aufgeklappt
    // Bereich „Ausprobieren“ einhängen: Knopf neben der Suche, „Ausprobieren“ an den Beispielen für Zellen.
    function probeEinhaengen(div, viewer) {
        const engine = probeEngine(), knopf = div.querySelector('.qs-dmnref-probe-auf');
        if (!engine || !knopf) return;
        const probe = window.QsDmnProbe.baue(engine, { quellen: () => window.QsFeelProbe.modellQuellen(viewer) });
        div.querySelector('.qs-dmnref-kopf').appendChild(probe.el);
        const zeige = (auf) => {
            probe.el.hidden = !auf; knopf.setAttribute('aria-expanded', String(!!auf));
            try { localStorage.setItem(PROBE_LS, auf ? '1' : '0'); } catch { /* nur für dieses Fenster */ }
        };
        let auf = false;
        try { auf = localStorage.getItem(PROBE_LS) === '1'; } catch { /* Vorgabe: zu */ }
        zeige(auf);
        knopf.addEventListener('click', () => { zeige(probe.el.hidden); if (!probe.el.hidden) probe.fokus(); });
        div.addEventListener('click', (e) => {
            const b = e.target.closest('.qs-dmnref-try');
            if (!b) return;
            zeige(true); probe.setze(JSON.parse(b.getAttribute('data-probe'))); probe.fokus();
        });
    }

    function renderCatalog() {
        const out = [];
        const mitProbe = !!probeEngine();
        out.push('<div class="qs-dmnref-kopf"><div class="qs-dmnref-search"><input type="text" placeholder="Suche (Name, Syntax, Beschreibung)…" autofocus>'
            + (mitProbe ? '<button type="button" class="qs-dmnref-probe-auf" aria-expanded="false" title="Eigene Tabellenzelle eingeben und prüfen">Ausprobieren</button>' : '') + '</div></div>');
        for (const cat of CATALOG) {
            out.push('<div class="qs-dmnref-cat" data-cat="' + esc(cat.category) + '">');
            out.push('<div class="qs-dmnref-cat-head"><span>' + esc(cat.category) + '</span><span class="qs-dmnref-cat-n" title="Einträge">' + cat.items.length + '</span><span class="qs-dmnref-cat-caret"></span></div>');
            out.push('<div class="qs-dmnref-cat-items">');
            for (const it of cat.items) {
                const dataAttr = esc((it.name || '') + ' ' + (it.syntax || '') + ' ' + (it.desc || '')).toLowerCase();
                out.push('<div class="qs-dmnref-item" data-name="' + dataAttr + '">');
                out.push('<div class="qs-dmnref-name"><span>' + esc(it.name) + '</span>');
                if (it.syntax) out.push('<code class="qs-dmnref-syntax">' + esc(it.syntax) + '</code>');
                if (mitProbe && it.probe) out.push('<button type="button" class="qs-dmnref-try" title="Dieses Beispiel oben einsetzen" data-probe="' + esc(JSON.stringify(it.probe)) + '">Ausprobieren</button>');
                out.push('</div>');
                if (it.desc) out.push('<div class="qs-dmnref-desc">' + esc(it.desc) + '</div>');
                if (it.example) out.push('<div class="qs-dmnref-ex">' + esc(it.example) + '</div>');
                if (it.result) out.push('<div class="qs-dmnref-result">→ ' + esc(it.result) + '</div>');
                if (it.note) out.push('<div class="qs-dmnref-note">⚠ ' + esc(it.note) + '</div>');
                out.push('</div>');
            }
            out.push('</div></div>');
        }
        out.push('<div class="qs-dmnref-toplinks">');
        out.push('<strong style="color:var(--qs-text-dim,#cbd5e1);">Weiterführend:</strong>');
        out.push('<a href="' + esc(LINKS.omg) + '" target="_blank" rel="noopener">DMN-Spec (OMG)</a>');
        out.push('<a href="' + esc(LINKS.camDmn) + '" target="_blank" rel="noopener">Camunda DMN-Docs</a>');
        out.push('<a href="' + esc(LINKS.dmnTck) + '" target="_blank" rel="noopener">DMN-TCK</a>');
        out.push('<a href="' + esc(LINKS.feelinGh) + '" target="_blank" rel="noopener">feelin GitHub</a>');
        out.push('</div>');
        return out.join('');
    }

    function attachDmnReference(viewer) {
        if (!viewer) return null;
        if (viewer.__qsDmnReference) return viewer.__qsDmnReference;
        ensureStyle();
        try { if (window.qsCommentMedia && window.qsCommentMedia.ensureStyles) window.qsCommentMedia.ensureStyles(); } catch {}

        let panel = null;
        let onCloseCb = null;

        function applySearch(q) {
            if (!panel) return;
            q = (q || '').trim().toLowerCase();
            const items = panel.querySelectorAll('.qs-dmnref-item');
            const cats = panel.querySelectorAll('.qs-dmnref-cat');
            if (!q) {
                items.forEach((el) => el.classList.remove('qs-hidden'));
                cats.forEach((el) => { el.classList.remove('qs-hidden'); el.querySelector('.qs-dmnref-cat-n').textContent = String(el.querySelectorAll('.qs-dmnref-item').length); });
                return;
            }
            cats.forEach((cat) => {
                let anyVisible = false;
                cat.querySelectorAll('.qs-dmnref-item').forEach((el) => {
                    const txt = el.getAttribute('data-name') || '';
                    if (txt.indexOf(q) !== -1) { el.classList.remove('qs-hidden'); anyVisible = true; }
                    else el.classList.add('qs-hidden');
                });
                cat.classList.toggle('qs-hidden', !anyVisible);
                cat.querySelector('.qs-dmnref-cat-n').textContent = cat.querySelectorAll('.qs-dmnref-item:not(.qs-hidden)').length + ' von ' + cat.querySelectorAll('.qs-dmnref-item').length;
                if (anyVisible) cat.classList.remove('collapsed');
            });
        }

        function buildPanel() {
            const div = document.createElement('div');
            div.className = 'qs-cm-popup qs-cm-popup-pinned qs-dmnref-panel';
            div.innerHTML =
                '<div class="qs-cm-popup-header">' +
                  '<span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:600; color:var(--qs-text,#e6e8eb);"><span data-icon="table-2"></span>DMN-Referenz</span>' +
                  '<div class="qs-cm-popup-actions">' +
                    '<button class="qs-cm-popup-btn" data-act="fullscreen" title="Vollbild ein/aus"><span data-icon="maximize">⛶</span></button>' +
                    '<button class="qs-cm-popup-btn" data-act="close" title="Schließen"><span data-icon="x">✕</span></button>' +
                  '</div>' +
                '</div>' +
                '<div class="qs-cm-popup-body-wrap">' +
                  '<div class="qs-dmnref-body">' + renderCatalog() + '</div>' +
                '</div>';
            document.body.appendChild(div);
            div.style.left = '80px';
            div.style.top  = '360px';
            try { window.qsCommentMedia && window.qsCommentMedia.insBild && window.qsCommentMedia.insBild(div); } catch { /* bleibt, wo es ist */ }
            try { window.qsCommentMedia && window.qsCommentMedia.bringToFront && window.qsCommentMedia.bringToFront(div); } catch {}
            div.addEventListener('mousedown', () => {
                try { window.qsCommentMedia && window.qsCommentMedia.bringToFront && window.qsCommentMedia.bringToFront(div); } catch {}
            }, true);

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

            div.querySelector('[data-act="fullscreen"]').addEventListener('click', (e) => { e.stopPropagation(); div.classList.toggle('qs-fullscreen'); });
            div.querySelector('[data-act="close"]').addEventListener('click', closePanel);
            // Gemeinsame Fensterverwaltung, wenn die Seite sie hat (Lage/Andocken merken, Esc,
            // „Alle Fenster schließen“); im Camunda-Plugin gibt es qsWindow nicht → unverändert.
            try { if (window.qsWindow && window.qsWindow.adopt) window.qsWindow.adopt(div, { id: 'dmn-referenz', closeBtn: div.querySelector('[data-act="close"]') }); } catch { /* optional */ }
            div.tabIndex = -1;
            div.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanel(); });

            div.querySelectorAll('.qs-dmnref-cat-head').forEach((head) => {
                head.addEventListener('click', () => {
                    head.parentElement.classList.toggle('collapsed');
                });
            });

            probeEinhaengen(div, viewer);
            const searchInp = div.querySelector('.qs-dmnref-search input');
            if (searchInp) {
                searchInp.addEventListener('input', () => applySearch(searchInp.value));
                setTimeout(() => { try { searchInp.focus(); } catch {} }, 50);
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

        const api = { openPanel, closePanel, refresh, isPanelOpen, setOnClose };
        viewer.__qsDmnReference = api;
        return api;
    }

    window.attachDmnReference = attachDmnReference;
    window.QsDmnReferenceData = CATALOG;
})();
