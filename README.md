# Synixx — Camunda Modeler Plugins

Werkzeuge aus der [Synixx](https://www.smartbpm.de)-Familie für den
[Camunda Modeler](https://camunda.com/download/modeler/) (5+); der Synixx-Code steht unter MIT.

| Plugin | Zweck | Shortcut |
|---|---|---|
| [BPMN-Notation](plugins/notation/plugin/README.md) | Durchsuchbare Symbol-Legende zum Nachschlagen beim Modellieren | Alt+Shift+B |
| [FEEL-Referenz](plugins/feel-reference/plugin/README.md) | FEEL-Syntax, Operatoren und eingebaute Funktionen mit Beispielen, Ausdrücke gleich ausprobieren | Alt+Shift+F |
| [DMN-Referenz](plugins/dmn-reference/plugin/README.md) | Entscheidungstabellen, Hit-Policies und DRD-Elemente nachschlagen, Tabellenzellen gleich ausprobieren | Alt+Shift+D |
| [BPMN-XML-Vollansicht](plugins/xml-full/plugin/README.md) | Komplettes Modell-XML als einklappbarer Baum | Alt+Shift+M |
| [XML-Inspektor](plugins/xml-inspector/plugin/README.md) | Element-Knopf zeigt das XML GENAU dieses Elements (anpinnbar) | Alt+Shift+X |
| [Kommentare](plugins/kommentar/plugin/README.md) | documentation-Einträge als Marker-Badge + Hover-Tooltip | Alt+Shift+K |
| [BPMN-Strukturgraph (Graphviz)](plugins/bpmn-graphviz/plugin/README.md) | Abstrahierter Strukturgraph des Modells (viz.js, offline) | Alt+Shift+G |
| [DMN-Tester](plugins/dmn-tester/plugin/README.md) | DMN-Tabellen mit FEEL-Werten auswerten, Treffer im DRD und in der Tabelle | Pille „Test“ im DMN-Tab |

## Installation (ohne Build)

Aus den [Releases](../../releases) das Zip des gewünschten Plugins laden und
entpacken nach:

- **macOS / Linux**: `~/.camunda-modeler/plugins/`
- **Windows**: `%APPDATA%\camunda-modeler\plugins\`

Camunda Modeler neu starten — fertig.

## Im Modeler bedienen

Jedes Plugin steht im Menü **Plugins** des Camunda Modelers mit drei Einträgen: dem Zustand
(ein- oder ausgeschaltet), **öffnen** und **Ausschalten** bzw. **Einschalten**. Ausgeschaltet
verschwinden seine Einträge, Marken und Tastenkürzel sofort; der Zustand bleibt über den Neustart
erhalten. Im Diagramm selbst liegen die Werkzeuge im Menü **Synixx** oben rechts auf der Zeichenfläche.

## Selbst bauen

```bash
npm ci && npm run build   # erzeugt plugins/<name>/plugin/client.bundle.js
```

## Lizenz

MIT für den Synixx-Code (siehe LICENSE); Drittkomponenten in NOTICE.md, in jedem
Plugin-Ordner und jedem Release-Zip zusätzlich NOTICE.md und LICENSES/.

**bpmn-graphviz:** MIT für den Synixx-Code; enthält über viz.js 1.8.2 (MIT)
Graphviz 2.40.1 (Eclipse Public License 1.0, Quelltext: https://gitlab.com/graphviz/graphviz/-/tree/2.40.1)
und zlib (zlib-Lizenz), siehe `plugins/bpmn-graphviz/plugin/NOTICE.md`.

Entwickelt von SmartBPM, mit Unterstützung von Anthropic Claude.
