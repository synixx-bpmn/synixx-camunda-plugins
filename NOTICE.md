# Drittkomponenten

Je Plugin stehen die enthaltenen Komponenten in `plugins/<name>/plugin/NOTICE.md`, die Lizenztexte in
`plugins/<name>/plugin/LICENSES/` — beides liegt auch in jedem Release-Zip.

- **camunda-modeler-plugin-helpers** (MIT, © Camunda Services GmbH) — Plugin-Registrierung, in jedem Plugin.
- **viz.js 1.8.2** (MIT, © Michael Daines), Datei `viz-lite.js` — Graphviz-Renderer im Plugin bpmn-graphviz.
  Enthält als Objektcode (asm.js):
  - **Graphviz 2.40.1** — Eclipse Public License 1.0 (Text: `LICENSES/EPL-1.0.txt`), © AT&T und die Graphviz-Autorinnen und -Autoren.
    Der Quelltext von Graphviz 2.40.1 ist unter der Eclipse Public License 1.0 erhältlich unter https://gitlab.com/graphviz/graphviz/-/tree/2.40.1 (Bau-Rezept: https://github.com/mdaines/viz-js/tree/v1.8.2).
  - **zlib** — zlib-Lizenz (Text: `LICENSES/zlib.txt`), © 1995–2013 Jean-loup Gailly und Mark Adler.
  - `viz-lite.js` enthält kein Expat.
- **feelin** (MIT, © Nico Rehwaldt) mit lezer-feel, @lezer/*, min-dash, temporal-polyfill und
  temporal-utils (alle MIT) — FEEL-Auswertung in den Plugins dmn-tester, feel-reference und dmn-reference. `scripts/esbuild-feelin-fix.mjs` ergänzt
  feelin beim Bündeln um eine Typprüfung in Vergleichen (verschiedene Typen ergeben `null`).
- Camunda Modeler und bpmn.io sind Marken/Projekte der Camunda Services GmbH;
  dieses Repo ist ein unabhängiges Community-Projekt von SmartBPM.

Teile der Software wurden mit Unterstützung von Anthropic Claude entwickelt
(Kennzeichnung je Commit als Co-Authored-By im Ursprungsprojekt).
