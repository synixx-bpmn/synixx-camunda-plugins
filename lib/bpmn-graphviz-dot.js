// @ts-check
// SPDX-License-Identifier: MIT
// Copyright (c) 2024-2026 SmartBPM, Michael Ricken — Synixx-Werkzeugfamilie.
// Dieses Modul ist Teil der MIT-veröffentlichten Camunda-Modeler-Plugins
// (Repo synixx-camunda-plugins); die MIT-Lizenz gilt für DIESE Datei auch
// innerhalb des Synixx-Gesamtprojekts.
// BPMN-Strukturgraph: erzeugt aus dem BPMN-XML den Graphviz-Quelltext (DOT).
// EN: builds the Graphviz DOT source of the structure graph from BPMN XML.
// Im Browser VOR bpmn-graphviz.js laden; in Bündeln bindet bpmn-graphviz.js die Datei ein.

(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (typeof root !== 'undefined') root.qsGraphvizDot = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
    'use strict';

    // ---- Esc-Util ----
    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    // ---- BPMN-Element-Klassifikation: nur Fillcolor (Shape = record fuer alle) ----
    // Record-Shape "{ name | type | id }" wird global gesetzt; pro Element-Typ
    // variieren wir nur die Fuellfarbe als visuelles Cue.
    function nodeFill(localName) {
        const t = (localName || '').toLowerCase();
        if (t === 'startevent')               return '#dcfce7';   // gruen
        if (t === 'endevent')                 return '#fecaca';   // rot
        if (t.indexOf('intermediate') !== -1) return '#fef3c7';   // gelb
        if (t.indexOf('boundaryevent') !== -1) return '#fef3c7';
        if (t.indexOf('gateway') !== -1)      return '#fed7aa';   // orange
        // Teilprozess-artig (auch Choreographie-Aufgaben) und Nachrichten-artig (auch Konversationen)
        if (/^(subprocess|transaction|adhocsubprocess|callactivity|choreographytask|subchoreography|callchoreography)$/.test(t)) return '#dbeafe';
        if (/^(messageflow|conversation|subconversation|callconversation)$/.test(t)) return '#bae6fd';
        if (t.indexOf('task') !== -1)         return '#bfdbfe';   // blau
        if (t === 'sequenceflow')             return '#fde68a';   // amber (Connection-Knoten)
        if (t === 'association' || t === 'datainputassociation' || t === 'dataoutputassociation') return '#e5e7eb';
        if (t === 'dataobjectreference' || t === 'dataobject' || t === 'datastorereference') return '#e5e7eb';
        if (t === 'participant') return '#fbcfe8';     // pink — Pool
        if (t === 'lane')        return '#f3f4f6';     // grau — Schwimmbahn
        if (t === 'laneset')     return '#e9d5ff';     // helles violett — Container fuer Lanes
        if (t === 'process')     return '#ddd6fe';     // violett — Process-Container
        if (t === 'collaboration') return '#fce7f3';   // sehr helles pink — Top-Container
        return '#f9fafb';
    }

    // Namespace-Prefix entfernen (bpmn:task → task)
    function stripNs(tag) {
        return tag.indexOf(':') !== -1 ? tag.split(':').pop() : tag;
    }
    // Record-Shape-Text-Escape: |, {, }, <, > muessen escapt werden
    // Text in einer DOT-Zeichenkette: erst den Rückstrich, dann das Anführungszeichen maskieren,
    // sonst beendet ein Name mit \" die Zeichenkette und kann Attribute einschleusen.
    function dq(text) { return String(text == null ? '' : text).replace(/\\/g, '\\\\').replace(/"/g, '\\"'); }
    function escRec(text) {
        if (text == null || text === '') return '—'; // em-dash statt leer
        return String(text)
            .replace(/\\/g, '\\\\')
            .replace(/"/g, '\\"')
            .replace(/\|/g, '\\|')
            .replace(/\{/g, '\\{')
            .replace(/\}/g, '\\}')
            .replace(/</g, '\\<')
            .replace(/>/g, '\\>');
    }

    // ---- DOT-Generator ----
    // Inspiriert von docs/BPMN-zu-Graphviz.pdf: Record-Shapes "{ name | type | id }"
    // + zwei Farbschemata fuer die Verweis-Klassen.
    //   - BLAU SOLID  fuer Attribute mit "Ref" im Namen (sourceRef, targetRef, …)
    //   - ORANGE DASHED fuer Kind-Elemente <incoming>/<outgoing>/<…Ref>
    // Connections (SequenceFlow, MessageFlow, …) sind eigene Knoten — jeder
    // Verweis ist eine eigene Kante. So entsteht zwischen einem Task und einer
    // Sequenz die Vier-Pfeil-Konstellation (Task→Flow, Flow→Task, Task→Flow, Flow→Task
    // mit unterschiedlichen Bedeutungen), die Graphviz automatisch als gebogene
    // Parallel-Edges layoutet — KEINE Spline-Tricks noetig.

    // Liefert die Container-Hierarchie für Cluster-Modus.
    // Result: Map<containerId, Set<childId>> für Container, die als Cluster gerendert
    // werden sollen. Plus rev-Map childId → containerId (jedes Kind in genau einem
    // Cluster — bei Mehrfachzuordnung gewinnt der innerste).
    function buildClusterHierarchy(doc, nodes) {
        const CLUSTER_TYPES_RX = /^(collaboration|process|laneSet|lane|subProcess|transaction|adHocSubProcess|participant)$/i;
        const childrenOf = {};   // containerId → [childId, ...]
        const parentOf = {};     // childId → containerId
        // Pass A: für jeden Container im XML, walke DIREKTE Kinder mit IDs.
        const all = doc.getElementsByTagName('*');
        for (const el of all) {
            const local = stripNs(el.nodeName);
            if (!CLUSTER_TYPES_RX.test(local)) continue;
            const cid = el.getAttribute('id');
            if (!cid || !nodes[cid]) continue;
            for (const child of el.children) {
                const ccid = child.getAttribute && child.getAttribute('id');
                if (!ccid || !nodes[ccid]) continue;
                // Innerster Container gewinnt — wenn schon zugewiesen, nicht overrulen
                if (parentOf[ccid]) continue;
                (childrenOf[cid] = childrenOf[cid] || []).push(ccid);
                parentOf[ccid] = cid;
            }
            // Lane: zusätzlich <flowNodeRef>-Children einnehmen
            if (local === 'lane') {
                for (const ref of el.children) {
                    if (stripNs(ref.nodeName) !== 'flowNodeRef') continue;
                    const tid = (ref.textContent || '').trim();
                    if (!tid || !nodes[tid]) continue;
                    if (parentOf[tid]) continue;
                    (childrenOf[cid] = childrenOf[cid] || []).push(tid);
                    parentOf[tid] = cid;
                }
            }
            // Participant: nimmt den über processRef referenzierten Prozess als child
            if (local === 'participant') {
                const procRef = el.getAttribute('processRef');
                if (procRef && nodes[procRef] && !parentOf[procRef]) {
                    (childrenOf[cid] = childrenOf[cid] || []).push(procRef);
                    parentOf[procRef] = cid;
                }
            }
        }
        return { childrenOf, parentOf };
    }

    // Die Durchgänge stehen darunter als eigene Funktionen; D = Stand dieser einen Erzeugung.
    function generateDot(xml, opts) {
        const D = /** @type {any} */ ({});
        D.o = Object.assign({
            rankdir: 'LR',
            showDataObjects: true,
            showContainment: true,
            useClusters: false,
        }, opts || {});
        D.doc = new DOMParser().parseFromString(xml || '', 'application/xml');
        if (D.doc.getElementsByTagName('parsererror').length > 0) {
            return 'digraph G { error [label="XML-Parse-Fehler", color=red, fontcolor=red]; }';
        }

        D.all = D.doc.getElementsByTagName('*');
        D.nodes = {};      // id → { type, name, fill }
        D.edges = [];      // { from, to, label, color, style }
        dotKnoten(D);
        dotKanten(D);
        dotEnthaltensein(D);
        dotKopf(D);
        dotKnotenAusgabe(D);
        dotKantenAusgabe(D);
        D.out.push('}');
        return D.out.join('\n');
    }

    // Durchgang 1: Knoten aus den BPMN-Elementen.
    function dotKnoten(D) {

        // --- Pass 1: Knoten ---
        for (const el of D.all) {
            const ns = el.namespaceURI || '';
            if (ns.indexOf('DI') !== -1 || ns.indexOf('DC') !== -1) continue;
            const local = stripNs(el.nodeName);
            if (/^(BPMNShape|BPMNEdge|BPMNDiagram|BPMNPlane|BPMNLabel|Bounds|waypoint)$/i.test(local)) continue;
            // Container, die keine eigene Identitaet im Verweisgraph haben:
            // definitions (Root-Wrapper) und reine Container/Ref-Helfer ausblenden.
            // process/collaboration BLEIBEN als Knoten — sie tragen die Verbindung
            // Pool ↔ Process ↔ Lanes ↔ Tasks im XML-Strukturgraph.
            if (/^(definitions|extensionElements|documentation|incoming|outgoing|conditionExpression|loopCharacteristics|multiInstanceLoopCharacteristics|sourceRef|targetRef)$/i.test(local)) continue;
            if (!D.o.showDataObjects && /^(dataObject|dataObjectReference|dataStoreReference|dataInput|dataOutput)$/i.test(local)) continue;
            const id = el.getAttribute('id');
            if (!id) continue;
            if (D.nodes[id]) continue;
            D.nodes[id] = {
                type: local,
                name: el.getAttribute('name') || '',
                fill: nodeFill(local),
            };
        }
    }

    // Durchgang 2: Kanten aus Flüssen, Assoziationen und angehefteten Ereignissen.
    function dotKanten(D) {

        // --- Pass 2: Verweise (Edges) ---
        for (const el of D.all) {
            const ns = el.namespaceURI || '';
            if (ns.indexOf('DI') !== -1 || ns.indexOf('DC') !== -1) continue;
            const sourceId = el.getAttribute('id');
            if (!sourceId || !D.nodes[sourceId]) continue;

            // A. Attribute mit "Ref" im Namen → BLAU SOLID
            for (let j = 0; j < el.attributes.length; j++) {
                const attr = el.attributes[j];
                if (attr.name.indexOf('Ref') === -1) continue;
                const v = attr.value;
                if (!v) continue;
                // attribute kann Mehrfach-IDs enthalten (z.B. categoryValueRef)
                for (const tgt of v.split(/\s+/)) {
                    if (!tgt || !D.nodes[tgt]) continue;
                    D.edges.push({
                        from: sourceId,
                        to: tgt,
                        label: attr.name,
                        color: '#2980b9',
                        style: 'solid',
                    });
                }
            }

            // B. Kind-Elemente: <incoming>, <outgoing> oder Tag enthaelt 'Ref'
            //    → ORANGE DASHED
            for (const child of el.children) {
                const cLocal = stripNs(child.nodeName);
                const isRefChild = (cLocal === 'incoming' || cLocal === 'outgoing' || cLocal.indexOf('Ref') !== -1);
                if (!isRefChild) continue;
                const txt = (child.textContent || '').trim();
                if (!txt) continue;
                for (const tgt of txt.split(/\s+/)) {
                    if (!tgt || !D.nodes[tgt]) continue;
                    D.edges.push({
                        from: sourceId,
                        to: tgt,
                        label: '<' + cLocal + '>',
                        color: '#e67e22',
                        style: 'dashed',
                    });
                }
            }
        }
    }

    // Enthaltensein: Kanten vom Behälter zu seinen Elementen.
    function dotEnthaltensein(D) {

        // --- Pass 3: Containment fuer Container-Typen (optional) ---
        // BPMN-XML drueckt Containment durch reines Verschachteln aus (keine
        // Ref-Attribute). Damit das in der Analyse sichtbar wird, emittieren
        // wir GRUEN GEPUNKTETE Kanten Container → direkter Child-Knoten — aber
        // NUR fuer die echten Strukturcontainer (collaboration, process, laneSet,
        // subProcess, transaction, adHocSubProcess).
        const CONTAINER_RX = /^(collaboration|process|laneSet|subProcess|transaction|adHocSubProcess|choreography|subChoreography)$/i;
        if (D.o.showContainment) {
            for (const el of D.all) {
                const ns = el.namespaceURI || '';
                if (ns.indexOf('DI') !== -1 || ns.indexOf('DC') !== -1) continue;
                const local = stripNs(el.nodeName);
                if (!CONTAINER_RX.test(local)) continue;
                const parentId = el.getAttribute('id');
                if (!parentId || !D.nodes[parentId]) continue;
                for (const child of el.children) {
                    const cid = child.getAttribute && child.getAttribute('id');
                    if (!cid || !D.nodes[cid]) continue;
                    D.edges.push({
                        from: parentId,
                        to: cid,
                        label: 'contains',
                        color: '#16a34a',
                        style: 'dotted',
                    });
                }
            }
        }
    }

    // Kopf des Graphen mit den Voreinstellungen.
    function dotKopf(D) {

        // --- DOT-Output: Record-Shape, einheitliches Layout ---
        D.out = [];
        D.out.push('digraph BPMN {');
        D.out.push(`  rankdir=${D.o.rankdir};`);
        D.out.push('  bgcolor="#ffffff";');
        D.out.push('  splines=true;');
        D.out.push('  concentrate=false;');
        D.out.push('  overlap=false;');
        D.out.push('  nodesep=0.4;');
        D.out.push('  ranksep=0.7;');
        D.out.push('  node [fontname="Arial", fontsize=10, shape=record, style=filled];');
        D.out.push('  edge [fontname="Arial", fontsize=9];');
    }

    // Knoten ausgeben, mit Behältern als Cluster oder flach.
    function dotKnotenAusgabe(D) {

        function nodeLine(id, info, indent) {
            const safeName = escRec(info.name);
            const safeType = escRec(info.type);
            const safeId   = escRec(id);
            return `${indent || '  '}"${dq(id)}" [label="${safeName} | ${safeType} | ${safeId}", fillcolor="${info.fill}"];`;
        }

        D.clusterContainers = null;   // Set of IDs, die als Cluster gerendert werden
        if (D.o.useClusters) {
            // Cluster-Mode: Container werden zu subgraph cluster_<id>, ihre Children
            // dort hinein. Container selbst wird NICHT als eigener Record-Knoten
            // gerendert (Cluster-Label uebernimmt die Info). Restknoten (ohne Cluster-
            // Eltern) wandern auf Top-Level.
            const { childrenOf, parentOf } = buildClusterHierarchy(D.doc, D.nodes);
            const isContainer = (id) => Array.isArray(childrenOf[id]) && childrenOf[id].length > 0;
            D.clusterContainers = new Set(Object.keys(childrenOf).filter(isContainer));
            // Wurzel-Container = Container die selbst kein Cluster-Parent haben
            const roots = Object.keys(childrenOf).filter((id) => !parentOf[id]);
            const emitCluster = (cid, depth) => {
                const info = D.nodes[cid];
                if (!info) return;
                const pad = '  '.repeat(depth + 1);
                const lbl = dq(`${info.type}: ${info.name || info.id || cid}`);
                D.out.push(`${pad}subgraph "cluster_${dq(cid)}" {`);
                D.out.push(`${pad}  label="${lbl}"; style=filled; fillcolor="${info.fill}"; color="var(--qs-text-mute,#94a3b8)"; labeljust=l; fontsize=11; margin=12;`);
                for (const childId of childrenOf[cid]) {
                    if (isContainer(childId)) {
                        emitCluster(childId, depth + 1);
                    } else if (D.nodes[childId]) {
                        D.out.push(nodeLine(childId, D.nodes[childId], pad + '  '));
                    }
                }
                D.out.push(`${pad}}`);
            };
            for (const rid of roots) emitCluster(rid, 0);
            // Knoten ohne Cluster-Eltern und nicht selbst Cluster-Container → Top-Level
            for (const [id, info] of Object.entries(D.nodes)) {
                if (parentOf[id]) continue;
                if (isContainer(id)) continue;   // schon als Cluster emittiert
                D.out.push(nodeLine(id, info));
            }
        } else {
            for (const [id, info] of Object.entries(D.nodes)) {
                D.out.push(nodeLine(id, info));
            }
        }
    }

    // Kanten ausgeben.
    function dotKantenAusgabe(D) {

        for (const e of D.edges) {
            // Cluster-Mode: Container haben keinen eigenen Knoten. Kanten zu/von
            // ihnen wuerden ins Leere laufen → ueberspringen (Cluster-Verschachtelung
            // drueckt die Beziehung implizit aus).
            if (D.clusterContainers && (D.clusterContainers.has(e.from) || D.clusterContainers.has(e.to))) continue;
            const safeLabel = dq(e.label);
            const fromQ = dq(e.from);
            const toQ   = dq(e.to);
            D.out.push(`  "${fromQ}" -> "${toQ}" [label=" ${safeLabel} ", color="${e.color}", style="${e.style}", fontcolor="${e.color}"];`);
        }
    }

    return { esc, generateDot };
});
