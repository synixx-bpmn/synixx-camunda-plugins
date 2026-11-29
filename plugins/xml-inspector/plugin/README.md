# XML-Inspektor (Element-XML) (Camunda Modeler Plugin)

Hängt an jedes BPMN-Element einen kleinen Knopf, der das **XML genau dieses
Elements** in einem anpinnbaren Popup zeigt — die schnellste Antwort auf
„was steht für DIESEN Task wirklich im XML?". Mehrere Popups gleichzeitig
möglich (anpinnen), mit Umschalter für Zeilenumbruch.

## Verwendung

- Pill **„XML-Inspektor"** in der Werkzeug-Leiste schaltet die Element-Knöpfe
  ein/aus — oder **Alt+Shift+X**.
- Element-Knopf klicken → Popup mit dem Element-XML; 📌 pinnt es fest.

## Installation

1. Diesen Ordner (`cm-plugin_xml-inspector`) in das Plugin-Verzeichnis von Camunda
   Modeler kopieren:
   - **macOS / Linux**: `~/.camunda-modeler/plugins/cm-plugin_xml-inspector/`
   - **Windows**: `%APPDATA%\camunda-modeler\plugins\cm-plugin_xml-inspector\`
2. Camunda Modeler neu starten.

Alternativ: in eine Modeler-Instanz unter `<modeler>/resources/plugins/`
ablegen — dann nur in dieser Instanz aktiv. Kompatibel mit Camunda Modeler 5+.

## Lizenz

MIT für den Synixx-Code — Teil der Synixx-Werkzeugfamilie (SmartBPM).
Enthaltene Drittkomponenten und ihre Lizenzen: `NOTICE.md` und `LICENSES/`.
Entwickelt mit Unterstützung von Anthropic Claude (Co-Authored-By in der Historie).
