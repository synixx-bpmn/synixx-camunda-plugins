# DMN-Referenz (Camunda Modeler Plugin)

Ein **DMN-Nachschlagewerk** (Decision Model and Notation) als schwebendes
Fenster: Entscheidungstabellen, Hit-Policies, DRD-Elemente — zum Nachschlagen
beim Arbeiten an DMN-Verknüpfungen.

## Verwendung

- Pill **„DMN"** in der Werkzeug-Leiste — oder **Alt+Shift+D**.
- Knopf **„Ausprobieren“** neben der Suche (oder an einem Beispiel): eine Eingangszelle
  gegen einen Eingabewert prüfen („trifft zu“ oder „trifft nicht zu“, mit Grund) oder eine
  Ergebniszelle ausrechnen. Gerechnet wird mit feelin; Camunda 8 kann in Einzelfällen abweichen.
- Fenster ist ziehbar; erneuter Klick schließt.

## Installation

1. Diesen Ordner (`cm-plugin_dmn-reference`) in das Plugin-Verzeichnis von Camunda
   Modeler kopieren:
   - **macOS / Linux**: `~/.camunda-modeler/plugins/cm-plugin_dmn-reference/`
   - **Windows**: `%APPDATA%\camunda-modeler\plugins\cm-plugin_dmn-reference\`
2. Camunda Modeler neu starten.

Alternativ: in eine Modeler-Instanz unter `<modeler>/resources/plugins/`
ablegen — dann nur in dieser Instanz aktiv. Kompatibel mit Camunda Modeler 5+.

## Lizenz

MIT für den Synixx-Code — Teil der Synixx-Werkzeugfamilie (SmartBPM).
Enthaltene Drittkomponenten und ihre Lizenzen: `NOTICE.md` und `LICENSES/`.
Entwickelt mit Unterstützung von Anthropic Claude (Co-Authored-By in der Historie).
