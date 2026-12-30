// SPDX-License-Identifier: MIT
// Copyright (c) 2024-2026 SmartBPM, Michael Ricken — Synixx-Werkzeugfamilie.
// Dieses Modul ist Teil der MIT-veröffentlichten Camunda-Modeler-Plugins
// (Repo synixx-camunda-plugins); die MIT-Lizenz gilt für DIESE Datei auch
// innerhalb des Synixx-Gesamtprojekts.
// Interaktive BPMN-Notationsuebersicht.
// Toggle-Pille im Admin-Header oeffnet ein floating Pin-Panel; drinnen ein
// kategorisierter Katalog der BPMN-2.0-Elemente mit Kurzbeschreibung, externen
// Links (OMG, BPMN-Poster, Camunda-Reference) und bidirektionalem Selection-
// Sync mit dem bpmn-js-Modeler.
//
// API: attachBpmnNotation(viewer) → { isPanelOpen, openPanel, closePanel, refresh, setOnClose }

/* global require */
(function () {
    'use strict';

    // Die Stile stehen in bpmn-notation-stile.js (im Browser davor geladen, in Bündeln eingebunden).
    const { ensureStyle } = (typeof window !== 'undefined' && window.qsNotationStile)
        || (typeof require === 'function' ? require('./bpmn-notation-stile.js') : { ensureStyle() {} });

    // Symbole und die Tabelle der Ereignisse stehen in bpmn-notation-symbole.js.
    const SYM = (typeof window !== 'undefined' && window.qsNotationSymbole)
        || (typeof require === 'function' ? require('./bpmn-notation-symbole.js') : null);
    const BPMN_ICONS = SYM.symbole;

    // --------- Katalog -----------------------------------------------------
    // Schlüssel: matchTypes (bpmn:-prefixe optional) zum Mapping zwischen
    // bpmn-js-Element-Typen und Katalog-Eintraegen.
    const LINKS = {
        omg:     'https://www.omg.org/spec/BPMN/2.0.2/About-BPMN',
        poster:  'https://bpm-conference.org/assets/docs/bpmn-poster/BPMN2_0_Poster_DE.pdf',
        camunda: 'https://camunda.com/de/bpmn/bpmn-2-0-symbol-reference/',
    };
    function camRef(slug) { return 'https://camunda.com/de/bpmn/bpmn-2-0-symbol-reference/#' + slug; }
    function bpmnKatalog() {
        return [
        {
            category: 'Activities (Aktivitäten)',
            items: [
                { types: ['Task'], name: 'Task (generisch)', symbol: '▭', desc: 'Atomare Aktivität ohne Spezialisierung. Rechteck mit abgerundeten Ecken. Wird durch Marker zu spezifischen Tasks (User, Service, ...).', cam: camRef('activities-task') },
                { types: ['UserTask'], name: 'User Task', symbol: '👤', desc: 'Manuelle Aktivität, die ein Mensch über Software (z.B. Formular) ausführt. Marker: kleiner User-Icon oben links.', cam: camRef('activities-task') },
                { types: ['ServiceTask'], name: 'Service Task', symbol: '⚙', desc: 'Automatisierte Aktivität, ausgeführt durch System/Service. Marker: Zahnradsymbol.', cam: camRef('activities-task') },
                { types: ['SendTask'], name: 'Send Task', symbol: '✉', desc: 'Sendet eine Nachricht an einen Empfänger (anderer Pool). Marker: gefüllter Briefumschlag.', cam: camRef('activities-task') },
                { types: ['ReceiveTask'], name: 'Receive Task', symbol: '📨', desc: 'Wartet auf eingehende Nachricht. Marker: leerer Briefumschlag.', cam: camRef('activities-task') },
                { types: ['ManualTask'], name: 'Manual Task', symbol: '✋', desc: 'Manuelle Tätigkeit ohne Systemunterstützung. Marker: Hand-Icon.', cam: camRef('activities-task') },
                { types: ['BusinessRuleTask'], name: 'Business Rule Task', symbol: '📋', desc: 'Wendet eine Entscheidungstabelle / Regelsatz an. Marker: tabellenartiges Icon.', cam: camRef('activities-task') },
                { types: ['ScriptTask'], name: 'Script Task', symbol: '𝓢', desc: 'Führt ein Skript in einer Engine aus. Marker: Schriftrolle.', cam: camRef('activities-task') },
                { types: ['SubProcess'], name: 'SubProcess (eingebettet)', symbol: '▭+', desc: 'Untergeordneter Prozess innerhalb des Parents. Erweiterte Darstellung zeigt interne Schritte, kollabierte Darstellung als Aktivität mit "+"-Marker.', cam: camRef('activities-subprocess') },
                { types: ['AdHocSubProcess'], name: 'Ad-hoc SubProcess', desc: 'Teilprozess, dessen Schritte in beliebiger Reihenfolge laufen dürfen. Marker: Tilde.', cam: camRef('activities-subprocess') },
                { iconKey: 'eventSubProcess', name: 'Event SubProcess', desc: 'Teilprozess, der durch ein Ereignis startet und keinen Sequenzfluss hat. Rahmen gepunktet, zugeklappt mit dem Startereignis oben links.', cam: camRef('activities-subprocess') },
                { types: ['Transaction'], name: 'Transaction', symbol: '▭▭', desc: 'SubProcess mit Transaktions-Semantik (alles-oder-nichts). Doppelte Umrandung.', cam: camRef('activities-subprocess') },
                { types: ['CallActivity'], name: 'Call Activity', symbol: '▭', desc: 'Verweis auf einen wiederverwendbaren globalen Prozess oder eine Task-Definition. Dicker Rahmen; ruft sie einen Prozess auf, zeigt sie zugeklappt einen „+"-Marker (Box) unten Mitte.', cam: camRef('activities-call-activity') },
            ],
        },
        {
            category: 'Marker an Aktivitäten (unten in der Mitte)',
            items: [
                { iconKey: 'markerSchleife', name: 'Loop', desc: 'Die Aktivität wird wiederholt, solange eine Bedingung gilt. Marker: Kreispfeil.', cam: LINKS.camunda },
                { iconKey: 'markerNacheinander', name: 'Multi-Instance (sequential)', desc: 'Einmal je Eintrag einer Liste, nacheinander. Marker: drei waagrechte Striche.', cam: LINKS.camunda },
                { iconKey: 'markerParallel', name: 'Multi-Instance (parallel)', desc: 'Einmal je Eintrag einer Liste, gleichzeitig. Marker: drei senkrechte Striche.', cam: LINKS.camunda },
                { iconKey: 'markerKompensation', name: 'Compensation Activity', desc: 'Ausgleichsaktivität: macht einen abgeschlossenen Schritt rückgängig. Hängt per Assoziation an einem angehefteten Kompensationsereignis.', cam: camRef('events-compensation') },
            ],
        },
        {
            category: 'Gateways (Verzweigungen)',
            items: [
                { types: ['ExclusiveGateway'], name: 'Exclusive Gateway (XOR)', symbol: '◇✕', desc: 'Datenbasierte Verzweigung: genau EIN Ausgang wird gewählt, basierend auf Bedingungen. Raute mit optionalem "X"-Marker.', cam: camRef('gateways-data-based-exclusive-gateways') },
                { types: ['InclusiveGateway'], name: 'Inclusive Gateway (OR)', symbol: '◇○', desc: 'Datenbasiert: ein ODER mehrere Ausgänge werden gewählt. Raute mit Kreis-Marker.', cam: camRef('gateways-data-based-inclusive-gateways') },
                { types: ['ParallelGateway'], name: 'Parallel Gateway (AND)', symbol: '◇+', desc: 'Alle ausgehenden Pfade werden gleichzeitig aktiviert. Beim Join: wartet auf alle eingehenden Pfade. Raute mit "+"-Marker.', cam: camRef('gateways-parallel-gateways') },
                { types: ['EventBasedGateway'], name: 'Event-Based Gateway', symbol: '◇⊙', desc: 'Verzweigung basiert auf Ereignis-Eintreten (welches Event zuerst eintritt, gewinnt). Raute mit Fünfeck im doppelten Kreis.', cam: camRef('gateways-event-based-gateways') },
                { iconKey: 'eventBasedStart', name: 'Event-Based Gateway (starts process)', desc: 'Steht am Anfang und startet den Prozess mit dem ersten eintretenden Ereignis. Fünfeck im einfachen Kreis, kein Zulauf.', cam: camRef('gateways-event-based-gateways') },
                { iconKey: 'eventBasedStartParallel', name: 'Parallel Event-Based Gateway (starts process)', desc: 'Startet den Prozess mit dem ersten Ereignis und wartet danach auf alle übrigen. Offenes Plus im einfachen Kreis, kein Zulauf.', cam: camRef('gateways-event-based-gateways') },
                { types: ['ComplexGateway'], name: 'Complex Gateway', symbol: '◇*', desc: 'Komplexe Synchronisation mit eigener Aktivierungs-Logik. Selten verwendet. Raute mit "*"-Marker.', cam: LINKS.camunda },
            ],
        },
        {
            category: 'Data (Datenobjekte)',
            items: [
                { types: ['DataObjectReference', 'DataObject'], name: 'Data Object', symbol: '🗎', desc: 'Repräsentiert Daten, die in/aus einer Aktivität fließen. Eselsohr-Symbol. Hat oft mehrere Referenzen auf dasselbe Datenobjekt.', cam: LINKS.camunda },
                { iconKey: 'dataObjectCollection', name: 'Data Object Collection', desc: 'Liste gleichartiger Datenobjekte, z. B. alle Positionen einer Bestellung. Marker: drei senkrechte Striche.', cam: LINKS.camunda },
                { types: ['DataStoreReference'], name: 'Data Store', symbol: '🗃', desc: 'Persistenter Datenspeicher (z.B. Datenbank). Zylinder-Symbol. Lebt länger als der Prozess.', cam: LINKS.camunda },
                { types: ['DataInput'], name: 'Data Input', symbol: '⇒🗎', desc: 'Daten, die ein Prozess zum Start braucht. Dokument mit offenem Pfeil nach rechts.', cam: LINKS.camunda },
                { types: ['DataOutput'], name: 'Data Output', symbol: '🗎⇒', desc: 'Daten, die ein Prozess als Ergebnis liefert. Dokument mit gefülltem Pfeil nach rechts.', cam: LINKS.camunda },
            ],
        },
        {
            category: 'Flows (Verbindungen)',
            items: [
                { types: ['SequenceFlow'], name: 'Sequence Flow', symbol: '⟶', desc: 'Steuerflusspfeil zwischen Aktivitäten/Events/Gateways INNERHALB eines Pools. Durchgehender Pfeil mit gefüllter Pfeilspitze.', cam: LINKS.camunda },
                { types: ['MessageFlow'], name: 'Message Flow', symbol: '⤳', desc: 'Nachrichtenfluss ZWISCHEN Pools (zwischen Beteiligten). Gestrichelter Pfeil mit Kreis am Anfang, offener Pfeilspitze.', cam: LINKS.camunda },
                { types: ['Association'], name: 'Association', symbol: '⋯', desc: 'Verknüpft Artefakte/DataObjects mit Flow-Elementen. Gepunktete Linie, optional mit Pfeilspitze (für Datenfluss).', cam: LINKS.camunda },
                { name: 'Default Flow', iconKey: 'defaultFlow', symbol: '⟶⟍', desc: 'Standard-Sequenz-Flow bei XOR/OR-Gateway, wenn keine Bedingung zutrifft. Schrägstrich-Markierung am Anfang.', cam: LINKS.camunda },
                { name: 'Conditional Flow', iconKey: 'conditionalFlow', symbol: '⟶◇', desc: 'Sequenz-Flow mit Bedingung (Mini-Raute am Anfang). Nur ohne Gateway sinnvoll.', cam: LINKS.camunda },
            ],
        },
        {
            category: 'Swimlanes (Verantwortlichkeiten)',
            items: [
                { types: ['Participant'], name: 'Pool (Participant)', symbol: '▭', desc: 'Repräsentiert einen Beteiligten/Organisation. Beinhaltet einen Prozess. Kommunikation zwischen Pools nur via Message Flow.', cam: camRef('participants-pool') },
                { types: ['Lane'], name: 'Lane', symbol: '▤', desc: 'Unterteilung innerhalb eines Pools (Rolle, Abteilung, System). Sequence Flows dürfen Lanes innerhalb des Pools queren.', cam: camRef('participants-lane') },
            ],
        },
        {
            category: 'Konversationsdiagramm',
            items: [
                { types: ['Conversation'], name: 'Conversation', desc: 'Zusammengehörige Nachrichten zwischen Teilnehmern. Sechseck.', cam: LINKS.omg, quelle: 'OMG' },
                { types: ['SubConversation'], name: 'Sub-Conversation', desc: 'Fasst mehrere Konversationen zusammen. Sechseck mit Plus.', cam: LINKS.omg, quelle: 'OMG' },
                { types: ['CallConversation'], name: 'Call Conversation', desc: 'Ruft eine wiederverwendbare Konversation auf. Sechseck mit dickem Rand; ruft sie eine Kollaboration auf, zusätzlich mit Plus.', cam: LINKS.omg, quelle: 'OMG' },
                { types: ['ConversationLink'], name: 'Conversation Link', desc: 'Verbindet Teilnehmer und Konversation. Dünne Doppellinie.', cam: LINKS.omg, quelle: 'OMG' },
            ],
        },
        {
            category: 'Choreographiediagramm',
            items: [
                { types: ['ChoreographyTask'], name: 'Choreography Task', desc: 'Ein Nachrichtenaustausch zwischen zwei Teilnehmern. Zwei Bänder mit ihren Namen: Der Initiator ist weiß, der Empfänger grau.', cam: LINKS.omg, quelle: 'OMG' },
                { types: ['SubChoreography'], name: 'Sub-Choreography', desc: 'Fasst mehrere Choreographie-Aufgaben zusammen, auch mit mehr als zwei Teilnehmern. Mit Plus, wenn zugeklappt.', cam: LINKS.omg, quelle: 'OMG' },
                { types: ['CallChoreography'], name: 'Call Choreography', desc: 'Ruft eine wiederverwendbare Choreographie auf. Dicker Rahmen.', cam: LINKS.omg, quelle: 'OMG' },
            ],
        },
        {
            category: 'Artifacts (Anmerkungen)',
            items: [
                { types: ['Group'], name: 'Group', symbol: '▭', desc: 'Visuelle Gruppierung zusammengehöriger Elemente. Gestrichelter Rahmen mit Strichpunkt-Linie. Hat KEINE Auswirkung auf den Flow.', cam: LINKS.camunda },
                { types: ['TextAnnotation'], name: 'Text Annotation', symbol: '[', desc: 'Freitext-Kommentar im Diagramm. Eckige Klammer + Text. Wird per Association an Elemente gehängt.', cam: LINKS.camunda },
            ],
        },
    ];
    }
    const CATALOG = bpmnKatalog();

    function getIcon(item) {
        if (!item) return '';
        if (item.iconKey && BPMN_ICONS[item.iconKey]) return BPMN_ICONS[item.iconKey];
        if (item.types && item.types[0]) {
            const k = item.types[0].replace(/^bpmn:/i, '');
            if (BPMN_ICONS[k]) return BPMN_ICONS[k];
            const k2 = k.charAt(0).toLowerCase() + k.slice(1);
            if (BPMN_ICONS[k2]) return BPMN_ICONS[k2];
        }
        return '';
    }

    // type-suffix → catalog-item Lookup
    const TYPE_TO_ITEM = (() => {
        const m = {};
        for (const cat of CATALOG) {
            for (const it of cat.items) {
                if (!it.types) continue;
                for (const t of it.types) m[t.toLowerCase()] = it;
            }
        }
        return m;
    })();
    function findItemForBpmnType(bpmnType) {
        if (!bpmnType) return null;
        const t = String(bpmnType).replace(/^bpmn:/i, '').toLowerCase();
        if (TYPE_TO_ITEM[t]) return TYPE_TO_ITEM[t];
        for (const k of Object.keys(TYPE_TO_ITEM)) {
            if (t.indexOf(k) !== -1 || k.indexOf(t) !== -1) return TYPE_TO_ITEM[k];
        }
        return null;
    }
    function findItemByIconKey(key) {
        for (const cat of CATALOG) {
            for (const it of cat.items) {
                if (it.iconKey === key) return it;
            }
        }
        return null;
    }
    function itemKeyOf(it) {
        if (!it) return null;
        return it.iconKey || (it.types && it.types[0]) || null;
    }

    // Ereignisse: Zeile = Art des Auslösers, Spalte = Stelle im Prozess (wie Tabelle 10.93).
    const EREIGNIS_ART = {
        messageeventdefinition: 'message', timereventdefinition: 'timer', signaleventdefinition: 'signal',
        erroreventdefinition: 'error', escalationeventdefinition: 'escalation', conditionaleventdefinition: 'conditional',
        linkeventdefinition: 'link', compensateeventdefinition: 'compensation', canceleventdefinition: 'cancel',
        terminateeventdefinition: 'terminate',
    };
    function ereignisArt(bo) {
        const defs = Array.isArray(bo.eventDefinitions) ? bo.eventDefinitions : [];
        if (!defs.length) return 'none';
        if (defs.length > 1) return bo.parallelMultiple ? 'parallel' : 'multiple';
        return EREIGNIS_ART[String((defs[0] && defs[0].$type) || '').replace(/^bpmn:/i, '').toLowerCase()] || 'none';
    }
    function ereignisSpalte(t, element, bo) {
        if (t === 'startevent') {
            const eltern = bo.$parent || (element.parent && element.parent.businessObject) || {};
            if (!eltern.triggeredByEvent) return 'start';
            return bo.isInterrupting === false ? 'espNon' : 'esp';
        }
        if (t === 'boundaryevent') return bo.cancelActivity === false ? 'boundaryNon' : 'boundary';
        // ohne Auslöser kennt BPMN nur das auslösende Zwischenereignis
        if (t === 'intermediatecatchevent') return ereignisArt(bo) === 'none' ? 'throw' : 'catch';
        if (t === 'intermediatethrowevent') return 'throw';
        return t === 'endevent' ? 'end' : '';
    }

    // Bekommt das bpmn-js-Element selbst: Ereignisse führen zu ihrer Zelle der Tabelle.
    function findItemForBpmnElement(element) {
        if (!element || !element.type) return null;
        const t = String(element.type).replace(/^bpmn:/i, '').toLowerCase();
        const bo = element.businessObject || {};

        // SequenceFlow: bpmn-js typisiert alle drei (normal/conditional/default)
        // als bpmn:SequenceFlow. Differenzierung anhand der Properties:
        //   - Default:     source-Element hat `default`-Referenz auf diesen Flow
        //   - Conditional: bo.conditionExpression vorhanden
        //   - sonst:       normaler Sequence Flow
        if (t === 'sequenceflow') {
            const src = element.source;
            const srcBo = src && src.businessObject;
            if (srcBo && srcBo.default && srcBo.default.id === bo.id) {
                return findItemByIconKey('defaultFlow');
            }
            if (bo.conditionExpression) {
                return findItemByIconKey('conditionalFlow');
            }
            return findItemForBpmnType(element.type);
        }

        const spalte = ereignisSpalte(t, element, bo);
        if (spalte) return { iconKey: 'ev_' + ereignisArt(bo) + '_' + spalte };
        if (t === 'subprocess' && bo.triggeredByEvent) return findItemByIconKey('eventSubProcess');
        if (t === 'eventbasedgateway' && bo.instantiate) {
            return findItemByIconKey(bo.eventGatewayType === 'Parallel' ? 'eventBasedStartParallel' : 'eventBasedStart');
        }
        if (t === 'dataobjectreference' && bo.dataObjectRef && bo.dataObjectRef.isCollection) return findItemByIconKey('dataObjectCollection');
        return findItemForBpmnType(element.type);
    }

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    // Klein, Umlaute umgeschrieben: „Gateway exkl“ findet „Exklusives Gateway“,
    // „uebergabe“ findet „Übergabe“.
    function suchText(t) {
        return String(t || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe')
            .replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/\s+/g, ' ');
    }

    // Ereignisse als Tabelle: 13 Arten × 8 Stellen, leere Zelle = in BPMN nicht vorgesehen.
    function renderEreignisse() {
        const S = SYM.SPALTEN, out = [];
        out.push('<div class="qs-notation-cat qs-notation-ereignisse"><div class="qs-notation-cat-head">Ereignisse</div>');
        out.push('<div class="qs-notation-legende">' + SYM.LEGENDE.map((l) => `<span>${l.svg}${esc(l.text)}</span>`).join('') + '</div>');
        out.push('<table class="qs-notation-tab"><thead><tr class="g"><th rowspan="2" class="art">Art</th>');
        for (const g of ['Start', 'Zwischen', 'Ende']) out.push(`<th colspan="${S.filter((s) => s.gruppe === g).length}" class="neu">${g}</th>`);
        out.push('</tr><tr class="s">' + S.map((s, i) => `<th data-spalte="${s.key}" class="${i === 0 || S[i - 1].gruppe !== s.gruppe ? 'neu' : ''}"><span>${esc(s.kopf)}</span></th>`).join('') + '</tr></thead><tbody>');
        for (const z of SYM.ZEILEN) {
            const stellen = S.filter((s) => z.wo.includes(s.key)).map((s) => s.name).join(' ');
            out.push(`<tr class="qs-notation-zeile" data-art="${z.key}" data-search="${esc(suchText([z.de, z.en, z.desc, stellen, 'Ereignis Event'].join(' ')))}">`);
            out.push(`<th class="art" title="${esc(z.desc)}"><div class="name" lang="de">${esc(z.de)}${z.de !== z.en ? ` <span class="en">${esc(z.en)}</span>` : ''}</div><div class="desc">${esc(z.desc)} <a href="${esc(camRef(z.cam))}" target="_blank" rel="noopener" title="Dieses Ereignis im Nachschlagewerk von Camunda öffnen">Camunda</a></div></th>`);
            S.forEach((s, i) => {
                const svg = SYM.ereignis(z.key, s.key);
                const neu = i === 0 || S[i - 1].gruppe !== s.gruppe ? ' neu' : '';
                out.push(`<td class="qs-notation-ev${svg ? '' : ' leer'}${neu}" data-item-key="ev_${z.key}_${s.key}" title="${esc(z.de + ' · ' + s.name + (svg ? '' : ': in BPMN nicht vorgesehen'))}">${svg ? `<span class="qs-notation-symbol">${svg}</span>` : ''}</td>`);
            });
            out.push('</tr>');
        }
        out.push('</tbody></table><div class="qs-notation-tabfuss">Leere Felder: in BPMN nicht vorgesehen.</div></div>');
        return out.join('');
    }

    function renderCatalog() {
        // Deutsche Namen wie im Editor; der englische Name der Norm steht grau dahinter.
        const NAME_DE = {
            'Task (generisch)': 'Aufgabe', 'User Task': 'Benutzeraufgabe',
            'Service Task': 'Service-Aufgabe', 'Send Task': 'Sendeaufgabe', 'Receive Task': 'Empfangsaufgabe', 'Manual Task': 'Manuelle Aufgabe',
            'Business Rule Task': 'Geschäftsregelaufgabe', 'Script Task': 'Skriptaufgabe', 'SubProcess (eingebettet)': 'Teilprozess (eingebettet)', 'Transaction': 'Transaktion',
            'Call Activity': 'Aufrufaktivität', 'Exclusive Gateway (XOR)': 'Exklusives Gateway', 'Inclusive Gateway (OR)': 'Inklusives Gateway', 'Parallel Gateway (AND)': 'Paralleles Gateway',
            'Event-Based Gateway': 'Ereignisbasiertes Gateway', 'Complex Gateway': 'Komplexes Gateway', 'Data Object': 'Datenobjekt', 'Data Store': 'Datenspeicher',
            'Data Input': 'Dateneingabe', 'Data Output': 'Datenausgabe', 'Sequence Flow': 'Sequenzfluss', 'Message Flow': 'Nachrichtenfluss',
            'Association': 'Assoziation', 'Default Flow': 'Standardfluss', 'Conditional Flow': 'Bedingter Fluss', 'Pool (Participant)': 'Pool (Teilnehmer)',
            'Ad-hoc SubProcess': 'Ad-hoc-Teilprozess', 'Event SubProcess': 'Ereignis-Teilprozess', 'Loop': 'Schleife', 'Multi-Instance (sequential)': 'Mehrfach, nacheinander',
            'Multi-Instance (parallel)': 'Mehrfach, parallel', 'Compensation Activity': 'Ausgleichsaktivität', 'Event-Based Gateway (starts process)': 'Ereignisbasiertes Gateway, startet den Prozess',
            'Parallel Event-Based Gateway (starts process)': 'Paralleles ereignisbasiertes Gateway, startet den Prozess', 'Data Object Collection': 'Liste von Datenobjekten',
            'Conversation': 'Konversation', 'Sub-Conversation': 'Teil-Konversation', 'Call Conversation': 'Aufruf-Konversation', 'Conversation Link': 'Konversationsverbindung',
            'Choreography Task': 'Choreographie-Aufgabe', 'Sub-Choreography': 'Teil-Choreographie', 'Call Choreography': 'Aufruf-Choreographie',
            'Lane': 'Lane', 'Group': 'Gruppe', 'Text Annotation': 'Textanmerkung',
        };
        const out = [];
        out.push('<div class="qs-notation-search">' +
            '<input type="text" placeholder="Symbol suchen (deutsch oder englisch) …" aria-label="Symbol suchen">' +
            '<button type="button" class="qs-notation-x" title="Suche leeren" aria-label="Suche leeren" hidden>✕</button>' +
            '<span class="qs-notation-treffer" aria-live="polite"></span></div>');
        out.push(renderEreignisse());
        for (const cat of CATALOG) {
            out.push(`<div class="qs-notation-cat">`);
            out.push(`<div class="qs-notation-cat-head">${esc(cat.category)}</div>`);
            for (const it of cat.items) {
                const dataType = (it.types && it.types[0]) ? ` data-bpmn-type="${esc(it.types[0])}"` : '';
                const itemKey = it.iconKey || (it.types && it.types[0]) || ('item-' + (it.name || '').replace(/\s+/g, '-').toLowerCase());
                const dataKey = ` data-item-key="${esc(itemKey)}"`;
                const such = suchText([NAME_DE[it.name], it.name, it.desc, cat.category, (it.types || []).join(' ')].join(' '));
                out.push(`<div class="qs-notation-item"${dataKey}${dataType} data-search="${esc(such)}">`);
                const iconHtml = getIcon(it);
                out.push(`<div class="qs-notation-symbol">${iconHtml || esc(it.symbol || '·')}</div>`);
                out.push('<div class="qs-notation-info">');
                { const de = NAME_DE[it.name]; out.push(de && de !== it.name ? `<div class="name">${esc(de)} <span class="en">${esc(it.name)}</span></div>` : `<div class="name">${esc(it.name)}</div>`); }
                out.push(`<div class="desc">${esc(it.desc)}</div>`);
                out.push('</div>');
                out.push('<div class="qs-notation-links">');
                if (it.cam) out.push(`<a href="${esc(it.cam)}" target="_blank" rel="noopener" title="${it.quelle ? 'Norm der OMG öffnen' : 'Dieses Symbol im Nachschlagewerk von Camunda öffnen'}">${esc(it.quelle || 'Camunda')}</a>`);
                out.push('</div>');
                out.push('</div>');
            }
            out.push('</div>');
        }
        out.push('<div class="qs-notation-leer" hidden>Kein Symbol gefunden.</div>');
        out.push('<div class="qs-notation-toplinks">');
        out.push('<strong style="color:var(--qs-text-dim,#cbd5e1);">Weiterführend:</strong>');
        out.push(`<a href="${esc(LINKS.omg)}" target="_blank" rel="noopener">OMG BPMN-Spec</a>`);
        out.push(`<a href="${esc(LINKS.poster)}" target="_blank" rel="noopener">BPMN-Poster (DE)</a>`);
        out.push(`<a href="${esc(LINKS.camunda)}" target="_blank" rel="noopener">Camunda Symbol Reference</a>`);
        out.push('</div>');
        return out.join('');
    }

    function attachBpmnNotation(viewer) {
        if (!viewer) return null;
        if (viewer.__qsBpmnNotation) return viewer.__qsBpmnNotation;
        ensureStyle();
        try { if (window.qsCommentMedia && window.qsCommentMedia.ensureStyles) window.qsCommentMedia.ensureStyles(); } catch {}

        let panel = null;
        let onCloseCb = null;
        let onStateChangeCb = null;
        let stateChangeTimer = null;
        let suppressStateEcho = false;
        let selectionListenerInstalled = false;
        let lastSelectedItem = null;
        function notifyStateChange() {
            if (suppressStateEcho || !onStateChangeCb) return;
            clearTimeout(stateChangeTimer);
            stateChangeTimer = setTimeout(() => { try { onStateChangeCb(getState()); } catch {} }, 200);
        }
        function getState() {
            return {
                fullscreen: !!(panel && panel.classList.contains('qs-fullscreen')),
            };
        }
        function setState(s, opts) {
            if (!s || !panel) return;
            const silent = opts && opts.silent;
            if (silent) suppressStateEcho = true;
            try {
                if (typeof s.fullscreen === 'boolean') panel.classList.toggle('qs-fullscreen', s.fullscreen);
            } finally {
                if (silent) suppressStateEcho = false;
            }
        }

        function sucheNeu() {
            const inp = panel && panel.querySelector('.qs-notation-search input');
            if (inp && inp.value.trim()) applySearch(inp.value);
        }
        function clearItemHighlight() {
            if (lastSelectedItem) {
                lastSelectedItem.classList.remove('qs-selected');
                panel && panel.querySelectorAll('.qs-spalte-an').forEach((x) => x.classList.remove('qs-spalte-an'));
                lastSelectedItem = null;
            }
        }
        function highlightByItem(item, scroll) {
            if (!panel) return;
            const body = panel.querySelector('.qs-notation-body');
            if (!body) return;
            clearItemHighlight();
            const key = itemKeyOf(item);
            if (!key) return;
            const sel = '[data-item-key="' + (window.CSS && CSS.escape ? CSS.escape(key) : key) + '"]';
            const el = body.querySelector(sel);
            if (!el) return;
            el.classList.add('qs-selected');
            lastSelectedItem = el;
            // bei aktiver Suche bleibt das gewählte Element sichtbar
            el.classList.remove('qs-notation-hidden');
            const zeile = el.closest('.qs-notation-zeile');
            if (zeile) {
                zeile.classList.remove('qs-notation-hidden');
                const kopf = body.querySelector(`th[data-spalte="${key.split('_').pop()}"]`);
                if (kopf) kopf.classList.add('qs-spalte-an');
            }
            const cat = el.closest('.qs-notation-cat');
            if (cat) cat.classList.remove('qs-notation-hidden');
            if (scroll) {
                try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
                catch { try { el.scrollIntoView(); } catch {} }
            }
        }

        // Suche: alle Wörter müssen passen. Das automatisch gezeigte Element (Auswahl im
        // Diagramm) bleibt beim Suchen stehen; Leeren springt zu ihm zurück.
        function applySearch(q) {
            if (!panel) return;
            const woerter = suchText(q).trim().split(' ').filter(Boolean);
            let n = 0;
            panel.querySelectorAll('.qs-notation-cat').forEach((cat) => {
                let da = false;
                cat.querySelectorAll('.qs-notation-item, .qs-notation-zeile').forEach((el) => {
                    const hay = el.getAttribute('data-search') || '';
                    const passt = woerter.every((w) => hay.indexOf(w) !== -1);
                    if (passt) n++;
                    const zeigen = passt || (!!lastSelectedItem && el.contains(lastSelectedItem));
                    el.classList.toggle('qs-notation-hidden', !zeigen);
                    if (zeigen) da = true;
                });
                cat.classList.toggle('qs-notation-hidden', !da);
            });
            const leer = panel.querySelector('.qs-notation-leer');
            if (leer) leer.hidden = !(woerter.length && n === 0);
            const tr = panel.querySelector('.qs-notation-treffer');
            if (tr) tr.textContent = woerter.length ? (n === 1 ? '1 Treffer' : n + ' Treffer') : '';
            const x = panel.querySelector('.qs-notation-x');
            if (x) x.hidden = !woerter.length;
            return n;
        }
        function sucheVerdrahten(div) {
            const inp = div.querySelector('.qs-notation-search input');
            const x = div.querySelector('.qs-notation-x');
            if (!inp) return;
            const leeren = () => {
                inp.value = '';
                applySearch('');
                if (lastSelectedItem) { try { lastSelectedItem.scrollIntoView({ block: 'center' }); } catch {} }
            };
            inp.addEventListener('input', () => {
                applySearch(inp.value);
                const body = div.querySelector('.qs-notation-body');
                if (body && inp.value.trim()) body.scrollTop = 0;
            });
            inp.addEventListener('keydown', (e) => {
                // Esc leert zuerst die Suche; erst ein leeres Feld schließt das Fenster.
                if (e.key === 'Escape' && inp.value) { e.preventDefault(); e.stopPropagation(); leeren(); }
            });
            if (x) x.addEventListener('click', () => { leeren(); inp.focus(); });
        }

        function installSelectionListener() {
            if (selectionListenerInstalled) return;
            try {
                const eb = viewer.get('eventBus', false);
                if (!eb) return;
                eb.on('selection.changed', (event) => {
                    if (!panel) return;
                    const sel = (event && event.newSelection) || [];
                    if (sel.length === 0) { clearItemHighlight(); sucheNeu(); return; }
                    const item = findItemForBpmnElement(sel[0]);
                    if (item) highlightByItem(item, true);
                    sucheNeu();
                });
                selectionListenerInstalled = true;
            } catch {}
        }

        function buildPanel() {
            const div = document.createElement('div');
            div.className = 'qs-cm-popup qs-cm-popup-pinned qs-notation-panel';
            div.innerHTML =
                `<div class="qs-cm-popup-header">` +
                  `<span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:600; color:var(--qs-text,#e6e8eb);"><span data-icon="book-open"></span>BPMN-Referenz</span>` +
                  `<div class="qs-cm-popup-actions">` +
                    `<button class="qs-cm-popup-btn" data-act="fullscreen" title="Vollbild ein/aus"><span data-icon="maximize">⛶</span></button>` +
                    `<button class="qs-cm-popup-btn" data-act="close" title="Schließen"><span data-icon="x">✕</span></button>` +
                  `</div>` +
                `</div>` +
                `<div class="qs-cm-popup-body-wrap">` +
                  `<div class="qs-notation-body">${renderCatalog()}</div>` +
                `</div>`;
            document.body.appendChild(div);
            // Links-unten positionieren, damit das Analyse-Hover-Dropdown im Header
            // (rechts oben) nicht ueberdeckt wird.
            div.style.left = '40px';
            div.style.top  = '320px';
            try { window.qsCommentMedia && window.qsCommentMedia.insBild && window.qsCommentMedia.insBild(div); } catch { /* bleibt, wo es ist */ }
            try { window.qsCommentMedia && window.qsCommentMedia.bringToFront && window.qsCommentMedia.bringToFront(div); } catch {}
            div.addEventListener('mousedown', () => {
                try { window.qsCommentMedia && window.qsCommentMedia.bringToFront && window.qsCommentMedia.bringToFront(div); } catch {}
            }, true);

            // Drag
            const header = div.querySelector('.qs-cm-popup-header');
            let dragOff = null;
            header.addEventListener('mousedown', (e) => {
                if (e.target.closest('button')) return;
                const r = div.getBoundingClientRect();
                dragOff = { x: e.clientX - r.left, y: e.clientY - r.top };
                div.style.left = r.left + 'px'; div.style.top = r.top + 'px';
                e.preventDefault();
            });
            function onMove(e) {
                if (!dragOff) return;
                div.style.left = (e.clientX - dragOff.x) + 'px';
                div.style.top  = (e.clientY - dragOff.y) + 'px';
            }
            function onUp() { dragOff = null; }
            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', onUp);
            div.querySelector('[data-act="fullscreen"]').addEventListener('click', (e) => { e.stopPropagation(); div.classList.toggle('qs-fullscreen'); notifyStateChange(); });
            div.querySelector('[data-act="close"]').addEventListener('click', closePanel);
            // Gemeinsame Fensterverwaltung, wenn die Seite sie hat (Lage/Andocken merken, Esc,
            // „Alle Fenster schließen“); im Camunda-Plugin gibt es qsWindow nicht → unverändert.
            try { if (window.qsWindow && window.qsWindow.adopt) window.qsWindow.adopt(div, { id: 'bpmn-referenz', closeBtn: div.querySelector('[data-act="close"]') }); } catch { /* optional */ }
            div.tabIndex = -1;
            div.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanel(); });
            sucheVerdrahten(div);

            function destroy() {
                document.removeEventListener('mousemove', onMove);
                document.removeEventListener('mouseup', onUp);
                div.remove();
                panel = null;
            }
            div.__qsDestroy = destroy;
            return div;
        }

        function openPanel() {
            if (panel) { try { window.qsCommentMedia && window.qsCommentMedia.bringToFront && window.qsCommentMedia.bringToFront(panel); } catch {} return; }
            panel = buildPanel();
            installSelectionListener();
            // Falls beim Oeffnen schon was selektiert ist: gleich highlighten.
            try {
                const sel = viewer.get('selection', false);
                if (sel) {
                    const cur = sel.get();
                    if (cur && cur.length) {
                        const item = findItemForBpmnElement(cur[0]);
                        if (item) highlightByItem(item, true);
                    }
                }
            } catch {}
        }
        function closePanel() {
            if (panel && panel.__qsDestroy) panel.__qsDestroy();
            panel = null;
            try { if (typeof onCloseCb === 'function') onCloseCb(); } catch {}
        }
        function refresh() { /* katalog ist statisch */ }
        function isPanelOpen() { return !!panel; }
        function setOnClose(fn) { onCloseCb = (typeof fn === 'function') ? fn : null; }

        function setOnStateChange(cb) { onStateChangeCb = (typeof cb === 'function') ? cb : null; }
        const api = { openPanel, closePanel, refresh, isPanelOpen, setOnClose, getState, setState, setOnStateChange };
        viewer.__qsBpmnNotation = api;
        return api;
    }

    window.attachBpmnNotation = attachBpmnNotation;
})();
