// SPDX-License-Identifier: MIT
// Copyright (c) 2024-2026 SmartBPM, Michael Ricken — Synixx-Werkzeugfamilie.
//
// Menu entry of this plug-in in the Camunda Modeler "Plugins" menu: open the tool, switch it on/off.
//
// Eintrag dieses Plugins im Menü „Plugins“ des Camunda Modelers: Werkzeug öffnen, ein- und
// ausschalten, dazu der Verweis auf die Webseite von Synixx. ERZEUGT von scripts/build-cm-plugins.mjs aus scripts/cm-plugin-menu.vorlage.js
// und der Tabelle PLUGINS in public/js/qs-cm-plugins.js — nicht von Hand ändern.
//
// Läuft im Hauptprozess des Modelers. Welche Plugins ausgeschaltet sind, steht in
// <Benutzerdaten des Modelers>/synixx-plugins.json; das Fenster bekommt die Liste nach
// jedem Umschalten und beim Start (localStorage „synixx-plugins-aus“ + Ereignis „synixx-plugins“).
// Ausgeschaltet heißt: Einträge, Marken und Kürzel sind weg. Das Plugin bleibt geladen,
// damit Dateien weiter vollständig gelesen und geschrieben werden.
'use strict';
const fs = require('fs');
const path = require('path');

const ID = "dmn-tester";
const OEFFNEN = { label: "Tabellentest öffnen (in einer DMN-Datei)", pill: "qs-dmn-pill" };
const SCHLUESSEL = "synixx-plugins-aus";
const WEBSEITE = 'https://www.synixx.de';

function datei(app) {
    try { return path.join(app.getPath('userData'), 'synixx-plugins.json'); } catch (e) { return null; }
}
function lies(app) {
    try {
        const l = JSON.parse(fs.readFileSync(datei(app), 'utf8')).aus;
        return Array.isArray(l) ? l.map(String) : [];
    } catch (e) { return []; }
}
function schreib(app, liste) {
    try { fs.writeFileSync(datei(app), JSON.stringify({ aus: liste }, null, 1)); return true; } catch (e) { return false; }
}
function imFenster(app, js) {
    try {
        const w = app.mainWindow;
        if (w && !w.isDestroyed() && w.webContents) w.webContents.executeJavaScript(js, true).catch(function () { /* Fenster lädt gerade */ });
    } catch (e) { /* kein Fenster */ }
}
function uebertrage(app) {
    imFenster(app, '(function(){try{localStorage.setItem(' + JSON.stringify(SCHLUESSEL) + ',' + JSON.stringify(JSON.stringify(lies(app))) +
        ');window.dispatchEvent(new CustomEvent("synixx-plugins"));}catch(e){}})()');
}

module.exports = function (app) {
    // einmal je Modeler-Start (alle Synixx-Plugins teilen sich das Merkmal): Liste ans Fenster geben, sobald es bereit ist
    if (!globalThis.__synixxPluginsBereit) {
        globalThis.__synixxPluginsBereit = true;
        try { app.on('app:client-ready', function () { uebertrage(app); }); } catch (e) { /* ohne Ereignis gilt der Stand im Fenster */ }
    }
    const aus = lies(app).indexOf(ID) >= 0;
    return [
        { label: aus ? 'Ausgeschaltet' : 'Eingeschaltet', enabled: false },
        { label: OEFFNEN.label, enabled: !aus, action: function () {
            imFenster(app, 'window.qsCmPlugins&&window.qsCmPlugins.oeffne(' + JSON.stringify(OEFFNEN.pill) + ')');
        } },
        { label: aus ? 'Einschalten' : 'Ausschalten', action: function () {
            const liste = lies(app).filter(function (x) { return x !== ID; });
            if (!aus) liste.push(ID);
            schreib(app, liste);
            uebertrage(app);
            try { app.emit('menu:update'); } catch (e) { /* Menü folgt beim nächsten Aufbau */ }
        } },
        // bleibt erreichbar, auch wenn das Plugin ausgeschaltet ist
        { label: 'Über Synixx – www.synixx.de', action: function () {
            try { require('electron').shell.openExternal(WEBSEITE); } catch (e) { /* außerhalb des Modelers */ }
        } },
    ];
};
