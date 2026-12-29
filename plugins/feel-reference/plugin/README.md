# FEEL-Referenz (Camunda Modeler Plugin)

Ein **FEEL-Nachschlagewerk** (Friendly Enough Expression Language) als
schwebendes Fenster: Syntax, Operatoren und die eingebauten Funktionen mit
Beispielen — direkt neben Gateway-Bedingungen und Eingabefeldern, in denen
man FEEL schreibt.

## Verwendung

- Pill **„FEEL"** in der Werkzeug-Leiste — oder **Alt+Shift+F**.
- Knopf **„Ausprobieren“** neben der Suche (oder an einem Beispiel): Ausdruck eingeben,
  Ergebnis und Datentyp sehen; bei `null` steht der Grund dabei. Namen ohne Wert
  erscheinen von selbst als Felder. Gerechnet wird mit `feelin`; Camunda 8 kann in
  Einzelfällen abweichen.
- Fenster ist ziehbar; erneuter Klick schließt.

## Installation

1. Diesen Ordner (`cm-plugin_feel-reference`) in das Plugin-Verzeichnis von Camunda
   Modeler kopieren:
   - **macOS / Linux**: `~/.camunda-modeler/plugins/cm-plugin_feel-reference/`
   - **Windows**: `%APPDATA%\camunda-modeler\plugins\cm-plugin_feel-reference\`
2. Camunda Modeler neu starten.

Alternativ: in eine Modeler-Instanz unter `<modeler>/resources/plugins/`
ablegen — dann nur in dieser Instanz aktiv. Kompatibel mit Camunda Modeler 5+.

## Lizenz

MIT für den Synixx-Code — Teil der Synixx-Werkzeugfamilie (SmartBPM).
Enthaltene Drittkomponenten und ihre Lizenzen: `NOTICE.md` und `LICENSES/`.
Entwickelt mit Unterstützung von Anthropic Claude (Co-Authored-By in der Historie).
