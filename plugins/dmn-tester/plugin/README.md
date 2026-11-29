# DMN-Tester (Camunda Modeler Plugin)

Bringt eine Test-Umgebung mit **FEEL-Auswertung** und **DRD-Highlighting**
direkt in die DMN-Tabs von Camunda Modeler 5+ — Modellieren und sofort testen
ohne externe DMN-Engine.

## Installation

1. Camunda Modeler starten
2. **Settings → Plugins → Open Plugins Folder** und das Verzeichnis
   `cm-plugin_dmn-tester` dort ablegen (oder via Symlink verlinken)
3. Modeler neu starten

Alternativ: in `~/.camunda-modeler/plugins/` (Linux/Mac) bzw.
`%APPDATA%\camunda-modeler\plugins\` (Windows) ablegen.

## Verwendung

1. `.dmn`-Datei öffnen
2. Pille **🧪 Test** oben rechts im Tab anklicken → Test-Panel öffnet rechts
3. FEEL-Werte für die Inputs eintragen (z.B. `25`, `"gold"`, `{a:1, b:2}`)
4. **▶ Auswerten** → Result-Trace zeigt für jede Decision die matched Rules
   und den berechneten Wert; im DRD werden Boxen grün (matched) oder
   orange-gestrichelt (∅) markiert mit Wert-Badge unten
5. Im DecisionTable-View: links zusätzlich **DRD-Übersicht** mit Klick-
   Navigation zu anderen Tabellen

## Features

- **Single-Decision + DRG**: einzelne Tabelle oder verkettete Mehr-Tabellen-
  DMN (informationRequirement / FEEL-Variablen-Aliase)
- **FEEL via [feelin](https://github.com/nikku/feelin)** — alle Cells werden
  als FEEL-Expressions geparst, inkl. Listen, Contexts, Datumsfunktionen
- **DRD-Highlighting**: matched/nomatch-Marker und Wert-Badges direkt im DRD
- **DRD-Übersicht-Panel**: bei aktiver DecisionTable links ein read-only DRD
  (Pan/Zoom bleibt erhalten, Klick navigiert im Haupt-Tab)
- **Typ-Mismatch-Warnung**: gelbe Warnung, wenn upstream-Output-typeRef ≠
  downstream-Input-typeRef
- **Strukturwechsel-Resilienz**: Eingabewerte überleben View-Wechsel; nur bei
  strukturellen XML-Edits wird das Eingabe-Panel neu aufgebaut

## Trade-offs / Limitationen

- **Nur FEEL** — Camunda-Java-Expression-Language (`${...}`) und JUEL werden
  nicht interpretiert.
- **Nur DRD + DecisionTable** — LiteralExpression-Views (boxed expressions)
  haben kein Test-Panel. Lassen sich aber als FEEL-Wert in der upstream-
  Decision testen.
- **Eval ist client-seitig** — kein Side-Effect, kein Backend-Call, keine
  Persistenz. Test-Inputs leben nur in der Tab-Session.
- **Test-Inputs nicht im DMN-XML gespeichert** — können beim Tab-Wechsel
  verloren gehen. (Wird ggf. in Phase 2 als `qs:testCase`-Extension ergänzt.)

## Build (Entwickler)

Im Repo `synixx-camunda-plugins`:

```
npm ci && npm run build   # erzeugt plugins/dmn-tester/plugin/client.bundle.js
```

Das Bündel (~550 KB, überwiegend feelin) liegt eingecheckt im Plugin-Ordner,
damit Anwender ohne Build-Schritt auskommen. Beim Bündeln ergänzt
`scripts/esbuild-feelin-fix.mjs` feelin um eine Typprüfung: Vergleiche
verschiedener Typen (`"express" >= 18`, `"x"` in `[18..30]`) ergeben `null`
statt `true`.

## Quelle

Die Auswertung (`lib/dmn-eval-core.js`) teilt sich der DMN-Tester mit dem
DMN-Editor von Synixx BPMN.

## Lizenz

MIT für den Synixx-Code — Teil der Synixx-Werkzeugfamilie (SmartBPM).
Enthaltene Drittkomponenten und ihre Lizenzen: `NOTICE.md` und `LICENSES/`.
Entwickelt mit Unterstützung von Anthropic Claude (Co-Authored-By in der Historie).
