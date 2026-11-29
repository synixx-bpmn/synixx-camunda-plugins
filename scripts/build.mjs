// Baut alle Plugin-Bundles (esbuild, IIFE — Camunda Modeler 5+ hat im
// Renderer kein nodeIntegration, requires müssen inline gebündelt sein).
import { build } from 'esbuild';
import { readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// feelin-Korrektur (nur wenn der DMN-Tester dabei ist): Vergleiche verschiedener Typen → null
const fix = join(ROOT, 'scripts', 'esbuild-feelin-fix.mjs');
const plugins = existsSync(fix) ? [(await import(pathToFileURL(fix).href)).feelinFixPlugin()] : [];
for (const name of readdirSync(join(ROOT, 'plugins'))) {
    const minify = name === 'bpmn-graphviz'; // viz.js ist groß
    await build({
        entryPoints: [join(ROOT, 'plugins', name, 'entry.js')],
        outfile: join(ROOT, 'plugins', name, 'plugin', 'client.bundle.js'),
        bundle: true, format: 'iife', target: 'es2020', minify,
        logLevel: 'warning', plugins,
    });
    console.log('📦', name);
}
