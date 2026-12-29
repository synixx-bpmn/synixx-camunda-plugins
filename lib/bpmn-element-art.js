// @ts-check
// SPDX-License-Identifier: MIT
// Copyright (c) 2024-2026 SmartBPM, Michael Ricken — Synixx-Werkzeugfamilie.
// Dieses Modul ist Teil der MIT-veröffentlichten Camunda-Modeler-Plugins
// (Repo synixx-camunda-plugins); die MIT-Lizenz gilt für DIESE Datei auch
// innerhalb des Synixx-Gesamtprojekts.
// Deutsche Namen der BPMN-Elementarten und die Angaben für Fenstertitel eines Elements.
// EN: German names of BPMN element types and the parts of an element's window title.
// Im Browser VOR qs-bericht.js und bpmn-xml-inspector.js laden (window.QsElementArt); in Bündeln per require.

(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) root.QsElementArt = api;
})(typeof window !== 'undefined' ? window : null, function () {
    'use strict';
    /** @type {Record<string, string>} */
    const ART = { StartEvent: 'Startereignis', EndEvent: 'Endereignis', IntermediateCatchEvent: 'Zwischenereignis (fangend)', IntermediateThrowEvent: 'Zwischenereignis (auslösend)',
        BoundaryEvent: 'Angeheftetes Ereignis', Task: 'Aufgabe', UserTask: 'Benutzeraufgabe', ManualTask: 'Manuelle Aufgabe', ServiceTask: 'Service-Aufgabe', ScriptTask: 'Skriptaufgabe',
        SendTask: 'Sendeaufgabe', ReceiveTask: 'Empfangsaufgabe', BusinessRuleTask: 'Geschäftsregelaufgabe', CallActivity: 'Aufrufaktivität', SubProcess: 'Teilprozess',
        AdHocSubProcess: 'Ad-hoc-Teilprozess', Transaction: 'Transaktion', ExclusiveGateway: 'Exklusives Gateway', ParallelGateway: 'Paralleles Gateway',
        InclusiveGateway: 'Inklusives Gateway', EventBasedGateway: 'Ereignisbasiertes Gateway', ComplexGateway: 'Komplexes Gateway',
        SequenceFlow: 'Sequenzfluss', MessageFlow: 'Nachrichtenfluss', Association: 'Assoziation', DataInputAssociation: 'Datenassoziation', DataOutputAssociation: 'Datenassoziation',
        Participant: 'Pool', Lane: 'Lane', DataObjectReference: 'Datenobjekt', DataStoreReference: 'Datenspeicher', TextAnnotation: 'Textanmerkung', Group: 'Gruppe',
        Process: 'Prozess', Collaboration: 'Kollaboration' };

    /** @param {{ id?: string, type?: string, businessObject?: any } | null} element */
    function titel(element) {
        const typ = String((element && element.type) || '').replace(/^bpmn:/, '');
        const bo = element && element.businessObject;
        return { art: ART[typ] || typ || 'Element', name: String((bo && bo.name) || '').replace(/\s+/g, ' ').trim(), id: String((element && element.id) || '?') };
    }

    return { ART, titel };
});
