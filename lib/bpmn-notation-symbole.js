// @ts-check
// SPDX-License-Identifier: MIT
// Copyright (c) 2024-2026 SmartBPM, Michael Ricken — Synixx-Werkzeugfamilie.
// Dieses Modul ist Teil der MIT-veröffentlichten Camunda-Modeler-Plugins
// (Repo synixx-camunda-plugins); die MIT-Lizenz gilt für DIESE Datei auch
// innerhalb des Synixx-Gesamtprojekts.
// Symbole der BPMN-Referenz: Ereignisse (Ring + Innensymbol) nach Tabelle 10.93 der Norm
// BPMN 2.0.2, dazu Aufgaben, Gateways, Daten, Flüsse, Konversation und Choreographie.
// EN: symbols of the BPMN reference, events built from ring and inner symbol (table 10.93).
// Im Browser VOR bpmn-notation.js laden; in Bündeln bindet bpmn-notation.js die Datei ein.

(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (typeof root !== 'undefined') root.qsNotationSymbole = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
    'use strict';

    const C = '#1f2937';      // Linienfarbe; die Symbole stehen immer auf hellem Grund
    const DASH = '2.6 1.9';   // gestrichelt = nicht unterbrechend

    // ---- Ereignisse: der Ring sagt, WO das Ereignis steht -----------------
    /** @param {number} r @param {boolean} [dashed] @param {string} [fill] */
    function ring(r, dashed, fill) {
        return `<circle cx="18" cy="18" r="${r}" fill="${fill || 'none'}" stroke="${C}" stroke-width="1.2"${dashed ? ` stroke-dasharray="${DASH}"` : ''}/>`;
    }
    /** @type {Record<string, (dashed?: boolean) => string>} */
    const RING = {
        start: (d) => ring(14.5, d, '#fff'),
        zwischen: (d) => ring(14.5, d, '#fff') + ring(12, d),
        ende: () => `<circle cx="18" cy="18" r="13.8" fill="#fff" stroke="${C}" stroke-width="3"/>`,
    };

    // ---- Innensymbole: offen = eintretend (wartet), gefüllt = auslösend ---
    /** @param {boolean} f */
    const fuell = (f) => (f ? C : '#fff');
    /** @param {string} punkte @param {boolean} f */
    const form = (punkte, f) => `<polygon points="${punkte}" fill="${fuell(f)}" stroke="${C}" stroke-width="1" stroke-linejoin="round"/>`;
    const KREUZ = '16,10.5 20,10.5 20,16 25.5,16 25.5,20 20,20 20,25.5 16,25.5 16,20 10.5,20 10.5,16 16,16';

    /** @param {boolean} f */
    function innerMessage(f) {
        return `<rect x="11.2" y="13.4" width="13.6" height="9.2" fill="${fuell(f)}" stroke="${C}" stroke-width="1"/>` +
            `<path d="M11.2 13.4 L18 18.6 L24.8 13.4" fill="none" stroke="${f ? '#fff' : C}" stroke-width="1"/>`;
    }
    function innerTimer() {
        const striche = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]
            .map((w) => `<line x1="18" y1="11.6" x2="18" y2="13" transform="rotate(${w} 18 18)" stroke-width="0.8"/>`).join('');
        return `<g stroke="${C}" fill="none" stroke-linecap="round"><circle cx="18" cy="18" r="7.4" stroke-width="1"/>${striche}<path d="M18.8 13.2 L18 18 L21.8 18.6" stroke-width="1.1"/></g>`;
    }
    function innerConditional() {
        return `<rect x="12.5" y="11" width="11" height="14" fill="#fff" stroke="${C}" stroke-width="1"/>` +
            `<path d="M14.3 13.8 H21.7 M14.3 16.6 H21.7 M14.3 19.4 H21.7 M14.3 22.2 H21.7" stroke="${C}" stroke-width="0.9"/>`;
    }
    /** @param {boolean} f */
    const innerMultiple = (f) => form('18,10.6 25.2,15.9 22.4,24.3 13.6,24.3 10.8,15.9', f);
    const innerParallelMultiple = () => form(KREUZ, false);
    /** @type {Record<string, (f: boolean) => string>} */
    const INNEN = {
        none: () => '',
        message: innerMessage,
        timer: innerTimer,
        error: (f) => form('10.6,25 14.6,11.6 19.2,17.8 25.4,10.8 21.4,24.4 16.8,18.4', f),
        escalation: (f) => form('18,10 23.4,24.6 18,19 12.6,24.6', f),
        cancel: (f) => `<g transform="rotate(45 18 18)">${form(KREUZ, f)}</g>`,
        compensation: (f) => form('17.6,12.6 10.6,18 17.6,23.4', f) + form('24.6,12.6 17.6,18 24.6,23.4', f),
        conditional: innerConditional,
        link: (f) => form('10.4,15 19,15 19,11.8 25.8,18 19,24.2 19,21 10.4,21', f),
        signal: (f) => form('18,10.4 25,22.6 11,22.6', f),
        terminate: () => `<circle cx="18" cy="18" r="7.8" fill="${C}"/>`,
        multiple: innerMultiple,
        parallel: innerParallelMultiple,
    };

    // ---- Tabelle 10.93: welche Ereignisart an welcher Stelle erlaubt ist --
    const SPALTEN = [
        { key: 'start',       gruppe: 'Start',    kopf: 'Prozess',              name: 'Start des Prozesses',                                     ring: 'start' },
        { key: 'esp',         gruppe: 'Start',    kopf: 'Ereignis-Teilprozess, unterbrechend',       name: 'Start eines Ereignis-Teilprozesses, unterbrechend',       ring: 'start' },
        { key: 'espNon',      gruppe: 'Start',    kopf: 'Ereignis-Teilprozess, nicht unterbrechend', name: 'Start eines Ereignis-Teilprozesses, nicht unterbrechend', ring: 'start', dashed: true },
        { key: 'catch',       gruppe: 'Zwischen', kopf: 'eintretend',           name: 'Eintretendes Zwischenereignis',                           ring: 'zwischen' },
        { key: 'boundary',    gruppe: 'Zwischen', kopf: 'angeheftet, unterbrechend',       name: 'Angeheftetes Ereignis, unterbrechend',         ring: 'zwischen' },
        { key: 'boundaryNon', gruppe: 'Zwischen', kopf: 'angeheftet, nicht unterbrechend', name: 'Angeheftetes Ereignis, nicht unterbrechend',   ring: 'zwischen', dashed: true },
        { key: 'throw',       gruppe: 'Zwischen', kopf: 'auslösend',            name: 'Auslösendes Zwischenereignis',                            ring: 'zwischen', filled: true },
        { key: 'end',         gruppe: 'Ende',     kopf: 'auslösend',            name: 'Endereignis',                                             ring: 'ende', filled: true },
    ];
    const UEBERALL = ['start', 'esp', 'espNon', 'catch', 'boundary', 'boundaryNon', 'throw', 'end'];
    const NUR_EIN = ['start', 'esp', 'espNon', 'catch', 'boundary', 'boundaryNon'];
    const ZEILEN = [
        { key: 'none',         de: 'Ohne Auslöser',     en: 'None',              cam: 'events-basic-concepts', wo: ['start', 'throw', 'end'],
            desc: 'Beginnt bzw. beendet einen Ablauf. Als Zwischenereignis markiert es einen erreichten Zustand.' },
        { key: 'message',      de: 'Nachricht',         en: 'Message',           cam: 'events-message', wo: UEBERALL,
            desc: 'Genau ein Empfänger, meist ein anderer Teilnehmer.' },
        { key: 'timer',        de: 'Zeit',              en: 'Timer',             cam: 'events-timer', wo: NUR_EIN,
            desc: 'Zeitpunkt, Dauer oder Wiederholung. Tritt nur ein, wird nie ausgelöst.' },
        { key: 'error',        de: 'Fehler',            en: 'Error',             cam: 'events-error', wo: ['esp', 'boundary', 'end'],
            desc: 'Nur ein Endereignis löst ihn aus. Gefangen wird er angeheftet oder im Ereignis-Teilprozess, immer unterbrechend.' },
        { key: 'escalation',   de: 'Eskalation',        en: 'Escalation',        cam: 'events-escalation', wo: ['esp', 'espNon', 'boundary', 'boundaryNon', 'throw', 'end'],
            desc: 'Meldung an die übergeordnete Ebene. Der Ablauf darf dabei weiterlaufen.' },
        { key: 'cancel',       de: 'Abbruch',           en: 'Cancel',            cam: 'events-cancel', wo: ['boundary', 'end'],
            desc: 'Bricht eine Transaktion ab. Endereignis in der Transaktion, gefangen an ihrem Rand.' },
        { key: 'compensation', de: 'Kompensation',      en: 'Compensation',      cam: 'events-compensation', wo: ['esp', 'boundary', 'throw', 'end'],
            desc: 'Macht abgeschlossene Schritte rückgängig. Angeheftet zeigt es auf die Ausgleichsaktivität.' },
        { key: 'conditional',  de: 'Bedingung',         en: 'Conditional',       cam: 'events-conditional', wo: NUR_EIN,
            desc: 'Tritt ein, sobald eine Bedingung wahr wird.' },
        { key: 'link',         de: 'Link',              en: 'Link',              cam: 'events-link', wo: ['catch', 'throw'],
            desc: 'Sprungstelle im selben Prozess, ersetzt einen langen Sequenzfluss.' },
        { key: 'signal',       de: 'Signal',            en: 'Signal',            cam: 'events-signal', wo: UEBERALL,
            desc: 'Geht an alle, die darauf warten, auch in anderen Prozessen.' },
        { key: 'terminate',    de: 'Terminierung',      en: 'Terminate',         cam: 'events-termination', wo: ['end'],
            desc: 'Beendet den Prozess sofort, auch alle parallelen Wege.' },
        { key: 'multiple',     de: 'Mehrfach',          en: 'Multiple',          cam: 'events-multiple', wo: UEBERALL,
            desc: 'Mehrere Auslöser, einer genügt. Auslösend: alle werden ausgelöst.' },
        { key: 'parallel',     de: 'Mehrfach parallel', en: 'Parallel Multiple', cam: 'events-parallel', wo: NUR_EIN,
            desc: 'Mehrere Auslöser, alle müssen eintreten.' },
    ];

    /** @param {string} aussen @param {string} [innen] */
    function eventIcon(aussen, innen) {
        return `<svg viewBox="0 0 36 36" width="34" height="34" xmlns="http://www.w3.org/2000/svg">${aussen}${innen || ''}</svg>`;
    }
    /** Symbol einer Zelle der Tabelle; '' = in BPMN nicht vorgesehen.
     * @param {string} art @param {string} spalte */
    function ereignis(art, spalte) {
        const z = ZEILEN.find((x) => x.key === art), s = SPALTEN.find((x) => x.key === spalte);
        if (!z || !s || !z.wo.includes(spalte)) return '';
        return eventIcon(RING[s.ring](!!s.dashed), INNEN[art](!!s.filled));
    }
    const LEGENDE = [
        { svg: eventIcon(RING.start()), text: 'dünner Kreis: Start' },
        { svg: eventIcon(RING.zwischen()), text: 'doppelter Kreis: Zwischenereignis' },
        { svg: eventIcon(RING.ende()), text: 'dicker Kreis: Ende' },
        { svg: eventIcon(RING.start(true)), text: 'gestrichelt: nicht unterbrechend' },
        { svg: eventIcon('', innerMessage(false)), text: 'Symbol offen: eintretend, wartet' },
        { svg: eventIcon('', innerMessage(true)), text: 'Symbol gefüllt: auslösend, sendet' },
    ];

    // ---- Bausteine der übrigen Symbole ------------------------------------
    /** @param {string} [innerMarker] */
    function svgGateway(innerMarker) {
        return `<svg viewBox="0 0 36 36" width="34" height="34" xmlns="http://www.w3.org/2000/svg">` +
            `<polygon points="18,2 34,18 18,34 2,18" fill="#fff" stroke="${C}" stroke-width="1.5"/>` +
            (innerMarker || '') + `</svg>`;
    }
    /** @param {string} strokeWidth @param {string | null} [innerMarker] @param {string} [extraOuterRect] @param {string} [strich] */
    function svgTask(strokeWidth, innerMarker, extraOuterRect, strich) {
        return `<svg viewBox="0 0 52 30" width="50" height="30" xmlns="http://www.w3.org/2000/svg">` +
            (extraOuterRect || '') +
            `<rect x="2" y="2" width="48" height="26" rx="5" ry="5" fill="#fff" stroke="${C}" stroke-width="${strokeWidth}"${strich ? ` stroke-dasharray="${strich}" stroke-linecap="round"` : ''}/>` +
            (innerMarker || '') + `</svg>`;
    }
    /** @param {string} marker */
    function svgDokument(marker) {
        return `<svg viewBox="0 0 28 36" width="22" height="30" xmlns="http://www.w3.org/2000/svg"><path d="M2 2 L20 2 L26 8 L26 34 L2 34 Z" fill="#fff" stroke="${C}" stroke-width="1.5"/><path d="M20 2 L20 8 L26 8" fill="none" stroke="${C}" stroke-width="1.2"/>${marker}</svg>`;
    }
    /** @param {boolean} f */
    const blockPfeil = (f) => `<polygon points="5,7.6 11,7.6 11,5 16.4,9.6 11,14.2 11,11.6 5,11.6" fill="${fuell(f)}" stroke="${C}" stroke-width="1" stroke-linejoin="round"/>`;
    /** Marker unten in der Mitte einer Aktivität; x = linke Kante
     * @type {Record<string, (x: number) => string>} */
    const MARKER = {
        plus: (x) => `<g transform="translate(${x} 20)" stroke="${C}" stroke-width="1" fill="none"><rect x="0" y="0" width="7" height="7"/><path d="M3.5 1.5 V5.5 M1.5 3.5 H5.5"/></g>`,
        schleife: (x) => `<g transform="translate(${x} 19)" stroke="${C}" stroke-width="1.1" fill="none"><path d="M2.2 6.8 A3.4 3.4 0 1 1 5 7.2"/><path d="M0.2 6.9 H2.5 V4.6" /></g>`,
        parallel: (x) => `<path d="M${x + 1} 19.5 V26.5 M${x + 3.5} 19.5 V26.5 M${x + 6} 19.5 V26.5" stroke="${C}" stroke-width="1.4"/>`,
        nacheinander: (x) => `<path d="M${x} 20.5 H${x + 7} M${x} 23 H${x + 7} M${x} 25.5 H${x + 7}" stroke="${C}" stroke-width="1.4"/>`,
        adhoc: (x) => `<path d="M${x} 24.2 C${x + 1.6} 20.6 ${x + 3} 21.6 ${x + 4} 22.8 S${x + 6.6} 25 ${x + 8} 21.6" stroke="${C}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
        kompensation: (x) => `<path d="M${x + 4} 20 L${x} 23 L${x + 4} 26 Z M${x + 8} 20 L${x + 4} 23 L${x + 8} 26 Z" fill="#fff" stroke="${C}" stroke-width="0.9" stroke-linejoin="round"/>`,
    };
    // Hand: Daumen oben, vier Finger nach rechts
    const HAND = `<path d="M4.5 9.2 L8.2 5.2 Q9.4 4.4 10 5.4 Q10.2 6 9.4 6.9 L8.6 7.8 H15.2 Q16.3 8.4 15.2 9.3 H11.8 M15 9.3 Q16.3 10 15 10.8 H11.8 M14.6 10.8 Q15.6 11.6 14.4 12.3 H11.8 M13.8 12.3 Q14.6 13.2 13.4 13.8 H6.4 L4.5 12.6 Z" fill="none" stroke="${C}" stroke-width="0.8" stroke-linejoin="round" stroke-linecap="round"/>`;
    /** Gleich lange Kanten wie in Abb. 9.23 bis 9.26 der Norm.
     * @param {number} dicke @param {string} [marker] */
    function svgSechseck(dicke, marker) {
        return `<svg viewBox="0 0 52 30" width="50" height="30" xmlns="http://www.w3.org/2000/svg"><polygon points="18.5,2 33.5,2 41,15 33.5,28 18.5,28 11,15" fill="#fff" stroke="${C}" stroke-width="${dicke}" stroke-linejoin="round"/>${marker || ''}</svg>`;
    }
    /** Choreographie: Band des Initiators weiß, das des Empfängers grau.
     * @param {number} dicke @param {string} [marker] */
    function svgChoreographie(dicke, marker) {
        return `<svg viewBox="0 0 52 40" width="50" height="38" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="48" height="36" rx="5" fill="#fff"/>` +
            `<path d="M2 30 H50 V33 A5 5 0 0 1 45 38 H7 A5 5 0 0 1 2 33 Z" fill="#d1d5db"/><path d="M2 10 H50 M2 30 H50" stroke="${C}" stroke-width="1"/>` +
            `<rect x="2" y="2" width="48" height="36" rx="5" fill="none" stroke="${C}" stroke-width="${dicke}"/>${marker || ''}</svg>`;
    }

    function bpmnSymbole() {
        return {
        // --- Gateways (Innen-Marker innerhalb der Raute) ---
        exclusiveGateway: svgGateway(`<path d="M12 12 L24 24 M24 12 L12 24" stroke="${C}" stroke-width="2.5" stroke-linecap="round"/>`),
        inclusiveGateway: svgGateway(`<circle cx="18" cy="18" r="6.5" fill="none" stroke="${C}" stroke-width="2.5"/>`),
        parallelGateway:  svgGateway(`<path d="M18 8 V28 M8 18 H28" stroke="${C}" stroke-width="2.5" stroke-linecap="round"/>`),
        eventBasedGateway: svgGateway(ring(9.6) + ring(7.8) + `<g transform="translate(18 18.3) scale(0.68) translate(-18 -18)">${innerMultiple(false)}</g>`),
        // Ein einfacher Kreis heißt: Das Gateway startet den Prozess.
        eventBasedStart:    svgGateway(ring(9.2) + `<g transform="translate(18 18.3) scale(0.75) translate(-18 -18)">${innerMultiple(false)}</g>`),
        eventBasedStartParallel: svgGateway(ring(9.2) + `<g transform="translate(18 18) scale(0.75) translate(-18 -18)">${innerParallelMultiple()}</g>`),
        complexGateway:   svgGateway(`<path d="M18 8 V28 M8 18 H28 M11 11 L25 25 M25 11 L11 25" stroke="${C}" stroke-width="1.6" stroke-linecap="round"/>`),
        // --- Activities ---
        task:             svgTask('1.5'),
        userTask:         svgTask('1.5', `<circle cx="9" cy="8" r="2.3" fill="none" stroke="${C}" stroke-width="1"/><path d="M5 14 Q9 11 13 14" fill="none" stroke="${C}" stroke-width="1"/>`),
        serviceTask:      svgTask('1.5', `<g transform="translate(5 5)" stroke="${C}" stroke-width="0.8" fill="none"><circle cx="5" cy="5" r="2.6"/><circle cx="5" cy="5" r="1" fill="${C}" stroke="none"/><path d="M5 1 V2.5 M5 7.5 V9 M1 5 H2.5 M7.5 5 H9 M2.2 2.2 L3.2 3.2 M6.8 6.8 L7.8 7.8 M7.8 2.2 L6.8 3.2 M3.2 6.8 L2.2 7.8"/></g>`),
        sendTask:         svgTask('1.5', `<g transform="translate(4 4)"><rect x="0" y="0" width="11" height="7" fill="${C}"/><path d="M0 0 L5.5 4 L11 0" stroke="#fff" stroke-width="0.8" fill="none"/></g>`),
        receiveTask:      svgTask('1.5', `<g transform="translate(4 4)"><rect x="0" y="0" width="11" height="7" fill="#fff" stroke="${C}" stroke-width="1"/><path d="M0 0 L5.5 4 L11 0" stroke="${C}" stroke-width="0.8" fill="none"/></g>`),
        manualTask:       svgTask('1.5', HAND),
        businessRuleTask: svgTask('1.5', `<g transform="translate(4 4)" stroke="${C}" stroke-width="0.7" fill="none"><rect x="0" y="0" width="13" height="9"/><line x1="0" y1="3" x2="13" y2="3"/><line x1="0" y1="6" x2="13" y2="6"/><line x1="4" y1="0" x2="4" y2="9"/></g>`),
        scriptTask:       svgTask('1.5', `<g transform="translate(4 4)" stroke="${C}" stroke-width="0.8" fill="none"><path d="M0 1 Q3 -1 6 1 Q9 3 12 1 L12 8 Q9 10 6 8 Q3 6 0 8 Z"/><line x1="2" y1="3" x2="8" y2="3"/><line x1="2" y1="5" x2="8" y2="5"/></g>`),
        subProcess:       svgTask('1.5', MARKER.plus(22.5)),
        transaction:      svgTask('1.1', `<rect x="4.6" y="4.6" width="42.8" height="20.8" rx="3.5" fill="none" stroke="${C}" stroke-width="1.1"/>`),
        // Call Activity: dicker Rahmen + zugeklappt-Marker (Box mit „+") unten Mitte —
        // wie bpmn.io eine Call Activity darstellt, die einen wiederverwendbaren
        // Prozess aufruft (collapsed). Marker zentriert am unteren Rand (viewBox 52×30).
        callActivity:     svgTask('3', MARKER.plus(22.5)),
        // --- Data ---
        dataObjectReference: svgDokument(''),
        dataObjectCollection: svgDokument(`<path d="M10.5 25 V32 M14 25 V32 M17.5 25 V32" stroke="${C}" stroke-width="1.6"/>`),
        dataStoreReference:  `<svg viewBox="0 0 36 30" width="32" height="28" xmlns="http://www.w3.org/2000/svg"><path d="M4 4 L4 26 A14 3 0 0 0 32 26 L32 4" fill="#fff" stroke="${C}" stroke-width="1.2"/><ellipse cx="18" cy="4" rx="14" ry="3" fill="#fff" stroke="${C}" stroke-width="1.2"/><ellipse cx="18" cy="9" rx="14" ry="3" fill="none" stroke="${C}" stroke-width="0.8"/></svg>`,
        dataInput:           svgDokument(blockPfeil(false)),
        dataOutput:          svgDokument(blockPfeil(true)),
        // --- Swimlanes ---
        participant: `<svg viewBox="0 0 64 24" width="62" height="24" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="62" height="22" fill="#fff" stroke="${C}" stroke-width="1.5"/><rect x="1" y="1" width="14" height="22" fill="#f3f4f6" stroke="${C}" stroke-width="1.5"/></svg>`,
        lane:        `<svg viewBox="0 0 64 18" width="62" height="18" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="62" height="16" fill="#fff" stroke="${C}" stroke-width="1"/><rect x="1" y="1" width="12" height="16" fill="#f3f4f6" stroke="${C}" stroke-width="1"/></svg>`,
        // --- Artifacts ---
        group:       `<svg viewBox="0 0 52 30" width="50" height="30" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="48" height="26" rx="3" ry="3" fill="none" stroke="${C}" stroke-width="1.5" stroke-dasharray="5 3 1 3"/></svg>`,
        textAnnotation: `<svg viewBox="0 0 40 28" width="36" height="26" xmlns="http://www.w3.org/2000/svg"><path d="M8 2 L2 2 L2 26 L8 26" fill="none" stroke="${C}" stroke-width="1.5"/><line x1="12" y1="9" x2="38" y2="9" stroke="${C}" stroke-width="0.8"/><line x1="12" y1="15" x2="38" y2="15" stroke="${C}" stroke-width="0.8"/><line x1="12" y1="21" x2="32" y2="21" stroke="${C}" stroke-width="0.8"/></svg>`,
        // --- Flows ---
        sequenceFlow: `<svg viewBox="0 0 52 14" width="50" height="14" xmlns="http://www.w3.org/2000/svg"><line x1="2" y1="7" x2="42" y2="7" stroke="${C}" stroke-width="1.5"/><polygon points="42,2 42,12 50,7" fill="${C}"/></svg>`,
        messageFlow:  `<svg viewBox="0 0 52 14" width="50" height="14" xmlns="http://www.w3.org/2000/svg"><circle cx="3" cy="7" r="2" fill="#fff" stroke="${C}" stroke-width="1"/><line x1="5" y1="7" x2="42" y2="7" stroke="${C}" stroke-width="1" stroke-dasharray="4 2"/><polygon points="42,3 42,11 50,7" fill="#fff" stroke="${C}" stroke-width="1"/></svg>`,
        association:  `<svg viewBox="0 0 52 14" width="50" height="14" xmlns="http://www.w3.org/2000/svg"><line x1="2" y1="7" x2="50" y2="7" stroke="${C}" stroke-width="1" stroke-dasharray="1 3"/></svg>`,
        defaultFlow:  `<svg viewBox="0 0 52 14" width="50" height="14" xmlns="http://www.w3.org/2000/svg"><line x1="2" y1="7" x2="42" y2="7" stroke="${C}" stroke-width="1.5"/><polygon points="42,2 42,12 50,7" fill="${C}"/><line x1="6" y1="3" x2="11" y2="11" stroke="${C}" stroke-width="1.2"/></svg>`,
        conditionalFlow: `<svg viewBox="0 0 60 14" width="58" height="14" xmlns="http://www.w3.org/2000/svg"><polygon points="2,7 8,3 14,7 8,11" fill="#fff" stroke="${C}" stroke-width="1"/><line x1="14" y1="7" x2="50" y2="7" stroke="${C}" stroke-width="1.5"/><polygon points="50,2 50,12 58,7" fill="${C}"/></svg>`,
        // --- Teilprozess-Arten und Marker ---
        eventSubProcess:  svgTask('1.5', MARKER.plus(22.5) + `<g transform="translate(3.5 3.5) scale(0.28)">${RING.start()}${innerMessage(false)}</g>`, '', '0.2 3'),
        adHocSubProcess:  svgTask('1.5', MARKER.plus(17) + MARKER.adhoc(27)),
        markerSchleife:     svgTask('1.5', MARKER.schleife(22.5)),
        markerParallel:     svgTask('1.5', MARKER.parallel(22.5)),
        markerNacheinander: svgTask('1.5', MARKER.nacheinander(22.5)),
        markerKompensation: svgTask('1.5', MARKER.kompensation(22)),
        // --- Konversation ---
        conversation:     svgSechseck(1.5),
        subConversation:  svgSechseck(1.5, MARKER.plus(22.5)),
        callConversation: svgSechseck(3),
        conversationLink: `<svg viewBox="0 0 52 14" width="50" height="14" xmlns="http://www.w3.org/2000/svg"><path d="M2 5.5 H50 M2 8.5 H50" stroke="${C}" stroke-width="1"/></svg>`,
        // --- Choreographie ---
        choreographyTask: svgChoreographie(1.5),
        subChoreography:  svgChoreographie(1.5, MARKER.plus(22.5)),
        callChoreography: svgChoreographie(3),
        };
    }

    return { SPALTEN, ZEILEN, LEGENDE, ereignis, symbole: bpmnSymbole() };
});
