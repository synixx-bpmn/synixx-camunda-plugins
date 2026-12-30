"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require2() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // lib/bpmn-comment-media-stile.js
  var require_bpmn_comment_media_stile = __commonJS({
    "lib/bpmn-comment-media-stile.js"(exports, module) {
      "use strict";
      (function(root, factory) {
        const api = factory();
        if (typeof module === "object" && module.exports) module.exports = api;
        if (typeof root !== "undefined") root.qsCommentMediaStile = api;
      })(typeof window !== "undefined" ? window : globalThis, function() {
        "use strict";
        const STYLE_ID = "qs-comment-media-style";
        function ensureStyles() {
          if (typeof document === "undefined" || !document.head) return;
          if (document.getElementById(STYLE_ID)) return;
          const s = document.createElement("style");
          s.id = STYLE_ID;
          s.textContent = cssLinkVorschau() + cssPopup() + cssTextVorschau();
          document.head.appendChild(s);
        }
        function cssLinkVorschau() {
          return `
            .qs-comment-link { color: #9be7ff; text-decoration: underline; cursor: pointer; }
            .qs-comment-link-blocked { color: #f87171; cursor: not-allowed; }
            .qs-comment-inline { display: block; margin: 6px 0; position: relative; }
            .qs-comment-inline-preview img,
            .qs-comment-inline-preview video,
            .qs-comment-inline-preview audio,
            .qs-comment-inline-preview iframe,
            .qs-comment-inline-preview embed {
                max-width: 100%;
            }
            .qs-comment-inline-preview { display: block; }
            /* Fremder Inhalt (R-35): Link mit sichtbarem Ziel statt Vorschau. */
            .qs-comment-ext {
                display: block; max-width: 520px; padding: 8px 10px; border-radius: 6px;
                border: 1px dashed var(--qs-border, #555); background: var(--qs-panel-2, transparent);
            }
            .qs-comment-ext-link { font-weight: 600; color: var(--qs-accent, #9be7ff); text-decoration: underline; }
            .qs-comment-ext-url {
                margin-top: 4px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 11px;
                color: var(--qs-text, #e6e8eb); overflow-wrap: anywhere; word-break: break-all;
            }
            .qs-comment-ext-hint { margin-top: 3px; font-size: 11px; color: var(--qs-text-mute, #aaa); }
            /* Link-Vorschau: Karte mit Bild, Titel, Beschreibung, Domain. */
            .qs-comment-card {
                display: flex; flex-direction: column; max-width: 520px; border-radius: 8px; overflow: hidden;
                border: 1px solid var(--qs-border, #3a4150); background: var(--qs-panel-2, transparent);
            }
            .qs-comment-card-load { padding: 10px 12px; font-size: 12px; color: var(--qs-text-mute, #aaa); }
            .qs-comment-card > .qs-comment-card-open { padding: 0 12px 10px; }
            .qs-comment-card-img { display: block; width: 100%; max-height: 260px; object-fit: cover; background: var(--qs-panel-3, transparent); }
            .qs-comment-card-image .qs-comment-card-img { object-fit: contain; max-height: 340px; }
            .qs-comment-card-txt { padding: 10px 12px; display: flex; flex-direction: column; gap: 4px; }
            .qs-comment-card-title { font-weight: 600; font-size: 13px; color: var(--qs-text, #e6e8eb); line-height: 1.3; }
            .qs-comment-card-desc { font-size: 12px; color: var(--qs-text-dim, #b4bac4); line-height: 1.4;
                display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
            .qs-comment-card-host { font-size: 11px; color: var(--qs-text-mute, #8a909a); }
            .qs-comment-card-open { font-size: 12px; font-weight: 600; color: var(--qs-accent, #9be7ff); text-decoration: underline; }
            .qs-comment-card-err { border-style: dashed; }
            .qs-comment-card-err .qs-comment-ext { border: 0; padding: 8px 10px 2px; }
            .qs-comment-card-err > .qs-comment-ext-hint { padding: 0 10px 8px; }
            .qs-comment-inline-caption { font-size: 11px; color: #aaa; margin-top: 2px; }
            /* Action-Overlay rechts oben auf der Inline-Vorschau (Pin / \xD6ffnen). */
            .qs-comment-inline-actions {
                position: absolute; top: 4px; right: 4px;
                display: flex; gap: 4px;
                z-index: 2;
                opacity: 0.85;
                transition: opacity 0.15s;
            }
            .qs-comment-inline:hover .qs-comment-inline-actions { opacity: 1; }
            .qs-comment-inline-actions .qs-cm-popup-btn {
                background: rgba(20,20,22,0.92);
                border: 1px solid #fbbf24;
                color: #fff;
                box-shadow: 0 1px 3px rgba(0,0,0,0.5);
            }
            .qs-cm-popup {
                /* \xDCber den raisable Sim-Fenstern (5000\u20139990), aber UNTER dem Werkzeuge-
                   Men\xFC/Dropmen\xFCs (9996/9997) und App-Modals/Dialogen (\u226510050) \u2014 sonst
                   verdeckt ein XML-/Referenz-Popup das ge\xF6ffnete Men\xFC. */
                position: fixed; z-index: 9993;
                background: var(--qs-panel,rgba(20,20,22,0.97)); color: var(--qs-text,#fff);
                border: 1px solid #fbbf24; border-radius: 8px;
                box-shadow: 0 8px 32px rgba(0,0,0,0.6);
                padding: 8px;
                font-family: var(--qs-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
                font-size: 12px; line-height: 1.4;
            }
`;
        }
        function cssPopup() {
          return `            /* Hover-Popup (transient): feste Maximalmasse, intern scrollend. */
            .qs-cm-popup:not(.qs-cm-popup-pinned) {
                max-width: 540px; max-height: 420px;
                overflow: auto;
            }
            /* Pinned-Popup: per CSS resize ziehbar (Ecke unten rechts), Body
               scrollt unabhaengig vom Header. Zoom wird via CSS-zoom-Property
               auf den Body angewendet \u2014 funktioniert in Chromium/Safari/FF\u2265126
               (CM ist Electron Chromium). */
            .qs-cm-popup-pinned {
                display: flex; flex-direction: column;
                width: 540px; height: 380px;
                min-width: 280px; min-height: 180px;
                max-width: 90vw; max-height: 90vh;
                resize: both; overflow: hidden;
            }
            .qs-cm-popup-pinned .qs-cm-popup-header {
                flex: 0 0 auto;
            }
            .qs-cm-popup-pinned .qs-cm-popup-body-wrap {
                flex: 1 1 auto;
                overflow: auto;
                min-height: 0;
            }
            .qs-cm-popup-pinned .qs-cm-popup-body {
                /* Zoom-Wert wird per JS gesetzt (zoom-Property). */
                width: 100%; height: 100%;
            }
            /* buildPreviewHtml setzt inline style="width:520px..." \u2014 fuer
               resizable Pin muessen wir das per !important brechen, sonst
               bleiben Inhalt und Container-Resize entkoppelt. */
            .qs-cm-popup-pinned .qs-cm-popup-body iframe,
            .qs-cm-popup-pinned .qs-cm-popup-body embed {
                width: 100% !important; height: 100% !important;
                min-height: 240px;
                border: 0 !important; background: #fff;
            }
            .qs-cm-popup-pinned .qs-cm-popup-body img,
            .qs-cm-popup-pinned .qs-cm-popup-body video {
                max-width: 100% !important; max-height: 340px !important;
                display: block; margin: 0 auto;
            }
            .qs-cm-popup-header {
                display: flex; align-items: center; justify-content: space-between;
                gap: 8px; margin: -8px -8px 6px; padding: 7px 9px; cursor: move;
                font-size: 11px; color: #fbbf24;
                user-select: none;
                /* Eigene, leicht abgesetzte Titelleiste, damit der Kopf nicht mit
                   dem (im Light fast weissen) Body verschmilzt. */
                background: var(--qs-panel-3, transparent);
                border-bottom: 1px solid var(--qs-border-soft, transparent);
                border-radius: 8px 8px 0 0;
                /* Reserve rechts f\xFCr den absoluten \u21E5-Andockknopf (qs-dock-btn-abs
                   right:6px) \u2014 sonst \xFCberdeckt er den letzten Leisten-Button. */
                position: relative;
            }
            /* Titel darf schrumpfen (nicht die Leiste rausdr\xFCcken). */
            .qs-cm-popup-header > span:first-child {
                min-width: 0; flex: 1 1 auto; overflow: hidden;
                text-overflow: ellipsis; white-space: nowrap;
            }
            /* Werkzeugleiste bricht bei schmalem Fenster UM statt rauszuragen \u2192
               \u2715 (letzter Button) + \u21E5 bleiben sichtbar und wandern mit. */
            .qs-cm-popup-actions {
                display: flex; gap: 4px; flex-wrap: wrap;
                justify-content: flex-end; flex: 0 1 auto;
            }
            .qs-cm-popup-btn {
                background: transparent; border: 1px solid var(--qs-border,#444); color: var(--qs-text,#fff);
                padding: 2px 7px; border-radius: 4px; cursor: pointer;
                font-size: 11px; line-height: 1;
            }
            .qs-cm-popup-btn:hover { border-color: #fbbf24; background: rgba(251,191,36,0.1); }
            .qs-cm-popup-zoom {
                font-variant-numeric: tabular-nums;
                color: var(--qs-text-mute,#aaa); font-size: 10px;
                padding: 2px 4px;
            }
            .qs-cm-popup-body img,
            .qs-cm-popup-body video { max-height: 340px; }

`;
        }
        function cssTextVorschau() {
          return `            /* Text/XML-Vorschau: monospace, dunkel, scrollbar im Tooltip-Modus,
               im Pin-Modus fuellt das pre den Body komplett. */
            .qs-comment-text-preview {
                background: var(--qs-panel-3,#1a1d22);
                border-radius: 4px;
                border: 1px solid var(--qs-border-soft,#2a2d33);
                overflow: hidden;
            }
            .qs-comment-text-loading,
            .qs-comment-text-error,
            .qs-comment-text-trunc {
                padding: 8px 10px;
                color: var(--qs-text-mute,#aaa);
                font-style: italic;
                font-size: 11px;
            }
            .qs-comment-text-error { color: #f87171; font-style: normal; }
            .qs-comment-text-pre {
                margin: 0;
                padding: 8px 10px;
                color: var(--qs-text,#e6e8eb);
                font-family: ui-monospace, Menlo, Consolas, monospace;
                font-size: 11px;
                line-height: 1.45;
                white-space: pre;
                overflow: auto;
                max-height: 320px;
                tab-size: 2;
            }
            /* Wrap-Modus: Toggle setzt qs-pre-wrap auf den Popup-Container, dann
               umbricht die Pre an Wortgrenzen + ggf. mitten im Token (lange URLs).
               Horizontal-Scroll entfaellt; Container waechst vertikal. */
            .qs-pre-wrap .qs-comment-text-pre {
                white-space: pre-wrap;
                word-break: break-word;
                overflow-wrap: anywhere;
            }
            /* Wrap-Toggle-Button: aktiver Zustand visuell hervorgehoben */
            .qs-cm-popup-btn.is-active {
                background: rgba(251,191,36,0.2);
                border-color: #fbbf24;
                color: #fbbf24;
            }
            /* Im Pin-Popup: Pre fuellt den Body, kein eigenes max-height */
            .qs-cm-popup-pinned .qs-comment-text-pre {
                max-height: none !important;
                height: 100%;
            }
            .qs-cm-popup-pinned .qs-comment-text-preview {
                height: 100%;
            }
            /* Highlighter-Tokens (XML) \u2014 identisch zur XML-Vollansicht (qs-xmlfull-*) */
            .qs-tx-comment { color: var(--qs-text-mute,#6b7c93); font-style: italic; }
            .qs-tx-cdata   { color: var(--qs-text-mute,#94a3b8); }
            .qs-tx-pi      { color: var(--qs-purple,#c084fc); }
            .qs-tx-bracket { color: var(--qs-amber,#fbbf24); }
            .qs-tx-tag     { color: var(--qs-blue-soft,#60a5fa); }
            .qs-tx-attr    { color: var(--qs-green,#34d399); }
            .qs-tx-eq      { color: var(--qs-text-mute,#94a3b8); }
            .qs-tx-val     { color: var(--qs-orange,#fb923c); }
        `;
        }
        return { STYLE_ID, ensureStyles };
      });
    }
  });

  // lib/bpmn-comment-media.js
  var require_bpmn_comment_media = __commonJS({
    "lib/bpmn-comment-media.js"(exports, module) {
      "use strict";
      (function(root, factory) {
        const api = factory();
        if (typeof module === "object" && module.exports) module.exports = api;
        if (typeof root !== "undefined") root.qsCommentMedia = api;
      })(typeof window !== "undefined" ? window : globalThis, function() {
        "use strict";
        function parseTokens(rawText) {
          const tokens = [];
          if (!rawText) return tokens;
          const re = /(!?)\[([^\]]+)\]\(([^)\s]+)\)/g;
          let lastIdx = 0;
          let m;
          while ((m = re.exec(rawText)) !== null) {
            if (m.index > lastIdx) tokens.push({ kind: "text", text: rawText.slice(lastIdx, m.index) });
            const isInline = m[1] === "!";
            tokens.push({ kind: isInline ? "inline" : "link", label: m[2], url: m[3] });
            lastIdx = re.lastIndex;
          }
          if (lastIdx < rawText.length) tokens.push({ kind: "text", text: rawText.slice(lastIdx) });
          return tokens;
        }
        const RX_IMG = /\.(png|jpe?g|gif|webp|svg)(\?|#|$)/i;
        const RX_VID = /\.(mp4|webm|mov|m4v)(\?|#|$)/i;
        const RX_AUD = /\.(mp3|wav|ogg|m4a)(\?|#|$)/i;
        const RX_PDF = /\.pdf(\?|#|$)/i;
        const RX_XML = /\.(xml|bpmn|dmn|xsd|wsdl|xhtml|html?)(\?|#|$)/i;
        const RX_TXT = /\.(json|ya?ml|md|txt|log|csv|tsv|sh|bash|zsh|py|js|mjs|cjs|ts|tsx|jsx|css|scss|less|feel|toml|ini|conf|properties)(\?|#|$)/i;
        const RX_YT = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/i;
        const RX_VIMEO = /vimeo\.com\/(?:video\/)?(\d+)/i;
        const SAFE_PROTO = /^(https?|file):/i;
        const HAS_PROTO = /^[a-z][a-z0-9+.-]*:/i;
        function classify(url) {
          if (!url) return "other";
          const yt = url.match(RX_YT);
          if (yt) return "youtube";
          const vm = url.match(RX_VIMEO);
          if (vm) return "vimeo";
          if (RX_IMG.test(url)) return "image";
          if (RX_VID.test(url)) return "video";
          if (RX_AUD.test(url)) return "audio";
          if (RX_PDF.test(url)) return "pdf";
          if (RX_XML.test(url)) return "xml";
          if (RX_TXT.test(url)) return "text";
          if (/^https?:/i.test(url)) return "website";
          return "other";
        }
        function isModelRef(url) {
          return !!url && !isAbsoluteUrl(String(url).trim()) && /\.(bpmn|dmn)(\?|#|$)/i.test(String(url).trim());
        }
        function youtubeId(url) {
          const m = url.match(RX_YT);
          return m && m[1];
        }
        function vimeoId(url) {
          const m = url.match(RX_VIMEO);
          return m && m[1];
        }
        function isAbsoluteUrl(url) {
          return HAS_PROTO.test(url);
        }
        function isSafeUrl(url) {
          if (!isAbsoluteUrl(url)) return true;
          return SAFE_PROTO.test(url);
        }
        function resolveUrl(url, resolveLocal) {
          if (!url) return null;
          if (!isSafeUrl(url)) return null;
          if (isAbsoluteUrl(url)) return url;
          try {
            return resolveLocal && resolveLocal(url) || null;
          } catch {
            return null;
          }
        }
        function allowList() {
          try {
            const a = typeof window !== "undefined" && window.SYNIXX_MEDIA_ALLOW;
            return Array.isArray(a) ? a.filter((x) => typeof x === "string") : [];
          } catch {
            return [];
          }
        }
        function originMatches(u, entry) {
          const m = /^(https?):\/\/(\*\.)?([^/:]+|\[[^\]]+\])(?::(\d+))?$/i.exec(String(entry).trim());
          if (!m) return false;
          if (u.protocol !== m[1].toLowerCase() + ":") return false;
          const port = m[4] || "";
          if ((u.port || "") !== (port === (m[1].toLowerCase() === "https" ? "443" : "80") ? "" : port)) return false;
          const host = u.hostname.toLowerCase(), want = m[3].toLowerCase();
          return m[2] ? host.length > want.length + 1 && host.endsWith("." + want) : host === want;
        }
        function isExternal(url) {
          let u;
          try {
            u = new URL(url, typeof location !== "undefined" && location.href || void 0);
          } catch {
            return true;
          }
          if (u.protocol === "file:") return false;
          if (u.protocol !== "http:" && u.protocol !== "https:") return true;
          try {
            if (typeof location !== "undefined" && u.origin === location.origin) return false;
          } catch {
          }
          return !allowList().some((e) => originMatches(u, e));
        }
        function foreignHttp(url) {
          let u;
          try {
            u = new URL(url, typeof location !== "undefined" && location.href || void 0);
          } catch {
            return true;
          }
          if (u.protocol !== "http:" && u.protocol !== "https:") return false;
          try {
            return typeof location === "undefined" || u.origin !== location.origin;
          } catch {
            return true;
          }
        }
        const EXT_KIND = { image: "Bild", video: "Video", audio: "Audio", pdf: "PDF", website: "Webseite", xml: "Datei", text: "Datei" };
        function externalHtml(url, type) {
          let host = "";
          try {
            host = new URL(url).host;
          } catch {
          }
          const kind = EXT_KIND[type] || "Inhalt";
          return `<div class="qs-comment-ext" data-qs-ext="1"><a class="qs-comment-ext-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Externer Inhalt \u2013 \xF6ffnen</a><div class="qs-comment-ext-url">${esc(url)}</div><div class="qs-comment-ext-hint">${esc(kind)}${host ? " von " + esc(host) : ""} wird nicht automatisch geladen.</div></div>`;
        }
        function linkPreviewOn() {
          try {
            return typeof window !== "undefined" && window.SYNIXX_LINK_PREVIEW === true;
          } catch {
            return false;
          }
        }
        function cardHtml(url, type) {
          return `<div class="qs-comment-card" data-qs-card="${esc(url)}" data-qs-card-type="${esc(type || "")}"><div class="qs-comment-card-load">Vorschau wird geladen \u2026</div><a class="qs-comment-card-open" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Im neuen Tab \xF6ffnen</a></div>`;
        }
        function fillCard(el, d) {
          const url = el.getAttribute("data-qs-card") || "";
          el.innerHTML = "";
          if (!d || !d.ok) {
            el.classList.add("qs-comment-card-err");
            el.innerHTML = externalHtml(url, el.getAttribute("data-qs-card-type") || "website") + (d && d.error ? `<div class="qs-comment-ext-hint">Keine Vorschau: ${esc(d.error)}</div>` : "");
            return;
          }
          el.classList.add("qs-comment-card-" + (d.kind || "page"));
          if (d.image) {
            const img = document.createElement("img");
            img.className = "qs-comment-card-img";
            img.alt = "";
            img.loading = "lazy";
            img.src = "/api/link-preview/image/" + encodeURIComponent(d.image);
            img.onerror = () => {
              img.remove();
            };
            el.appendChild(img);
          }
          const txt = document.createElement("div");
          txt.className = "qs-comment-card-txt";
          const t = document.createElement("div");
          t.className = "qs-comment-card-title";
          t.textContent = d.title || d.host || url;
          txt.appendChild(t);
          if (d.description) {
            const s = document.createElement("div");
            s.className = "qs-comment-card-desc";
            s.textContent = d.description;
            txt.appendChild(s);
          }
          const h = document.createElement("div");
          h.className = "qs-comment-card-host";
          h.textContent = [d.siteName, d.host].filter(Boolean).filter((v, i, a2) => a2.indexOf(v) === i).join(" \xB7 ");
          txt.appendChild(h);
          const a = document.createElement("a");
          a.className = "qs-comment-card-open";
          a.href = url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.textContent = "Im neuen Tab \xF6ffnen";
          txt.appendChild(a);
          el.appendChild(txt);
        }
        const _cardCache = /* @__PURE__ */ new Map();
        function hydrateCards(root) {
          if (!root || !root.querySelectorAll) return;
          root.querySelectorAll(".qs-comment-card[data-qs-card]").forEach((el) => {
            if (el.__qsCard) return;
            el.__qsCard = true;
            const url = el.getAttribute("data-qs-card");
            let p = _cardCache.get(url);
            if (!p) {
              p = fetch("/api/link-preview?url=" + encodeURIComponent(url), { cache: "no-store" }).then((r) => r.json().catch(() => ({ ok: false, error: "Fehler " + r.status }))).catch(() => ({ ok: false, error: "Synixx ist nicht erreichbar." }));
              _cardCache.set(url, p);
              p.then((d) => {
                if (!d || !d.ok) setTimeout(() => _cardCache.delete(url), 3e4);
              });
            }
            p.then((d) => fillCard(el, d));
          });
        }
        function openUrl(url, ctx) {
          if (!url) return;
          if (ctx && typeof ctx.openExternal === "function") {
            ctx.openExternal(url);
            return;
          }
          try {
            window.open(url, "_blank", "noopener,noreferrer");
          } catch {
          }
        }
        function sameOriginUrl(u) {
          try {
            return new URL(u, location.href).origin === location.origin;
          } catch {
            return true;
          }
        }
        function esc(s) {
          return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
        }
        function highlightXml(text) {
          let s = esc(text);
          s = s.replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="qs-tx-comment">$1</span>');
          s = s.replace(/(&lt;!\[CDATA\[[\s\S]*?\]\]&gt;)/g, '<span class="qs-tx-cdata">$1</span>');
          s = s.replace(/(&lt;\?[\s\S]*?\?&gt;)/g, '<span class="qs-tx-pi">$1</span>');
          s = s.replace(/(&lt;!DOCTYPE[\s\S]*?&gt;)/g, '<span class="qs-tx-pi">$1</span>');
          s = s.replace(
            /(&lt;\/?)([a-zA-Z_][\w:.-]*)((?:\s+[\w:.-]+(?:=&quot;[^&]*?&quot;|=&#39;[^&]*?&#39;)?)*)\s*(\/?&gt;)/g,
            function(_m, open, tag, attrs, close) {
              const attrsHtml = attrs.replace(
                /([\w:.-]+)(=)(&quot;[^&]*?&quot;|&#39;[^&]*?&#39;)/g,
                '<span class="qs-tx-attr">$1</span><span class="qs-tx-eq">$2</span><span class="qs-tx-val">$3</span>'
              ).replace(
                /(\s)([\w:.-]+)(?=\s|$)/g,
                // boolean-style attribute (no value)
                '$1<span class="qs-tx-attr">$2</span>'
              );
              return `<span class="qs-tx-bracket">${open}</span><span class="qs-tx-tag">${tag}</span>${attrsHtml}<span class="qs-tx-bracket">${close}</span>`;
            }
          );
          return s;
        }
        function buildPreviewHtml(url, type) {
          const safe = esc(url);
          if (type !== "youtube" && type !== "vimeo" && type !== "other" && isExternal(url)) {
            return linkPreviewOn() && /^https?:/i.test(url) ? cardHtml(url, type) : externalHtml(url, type);
          }
          if ((type === "xml" || type === "text") && foreignHttp(url)) return externalHtml(url, type);
          switch (type) {
            case "image":
              return `<img src="${safe}" alt="" style="max-width:100%; max-height:340px; display:block; border-radius:4px;" />`;
            case "video":
              return `<video src="${safe}" controls preload="metadata" style="max-width:100%; max-height:340px; display:block; border-radius:4px;"></video>`;
            case "audio":
              return `<audio src="${safe}" controls preload="metadata" style="width:100%;"></audio>`;
            case "pdf":
              return `<embed src="${safe}" type="application/pdf" style="width:520px; height:340px; border-radius:4px; border:1px solid #444;" />`;
            case "youtube": {
              const id = youtubeId(url);
              if (!id) return `<a href="${safe}" target="_blank" rel="noopener noreferrer">${safe}</a>`;
              return `<iframe src="https://www.youtube.com/embed/${esc(id)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="width:520px; height:300px; border:0; border-radius:4px;"></iframe>`;
            }
            case "vimeo": {
              const id = vimeoId(url);
              if (!id) return `<a href="${safe}" target="_blank" rel="noopener noreferrer">${safe}</a>`;
              return `<iframe src="https://player.vimeo.com/video/${esc(id)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen style="width:520px; height:300px; border:0; border-radius:4px;"></iframe>`;
            }
            case "website":
              return `<iframe src="${safe}" sandbox="${sameOriginUrl(url) ? "" : "allow-scripts allow-same-origin allow-forms"}" style="width:520px; height:340px; border:0; border-radius:4px; background:#fff;"></iframe><div style="margin-top:6px; font-size:11px; color:#999;">Hinweis: manche Websites blockieren das Einbetten \u2014 dann Klick zum \xD6ffnen.</div>`;
            case "xml":
            case "text":
              return `<div class="qs-comment-text-preview" data-qs-fetch="${safe}" data-qs-text-type="${esc(type)}"><div class="qs-comment-text-loading">\u23F3 wird geladen\u2026</div></div>`;
            default:
              return `<a href="${safe}" target="_blank" rel="noopener noreferrer" style="color:#9be7ff;">${safe}</a>`;
          }
        }
        const TEXT_MAX_BYTES = 256 * 1024;
        function hydrateFetchPreviews(root) {
          if (!root || !root.querySelectorAll) return;
          hydrateCards(root);
          const placeholders = root.querySelectorAll(".qs-comment-text-preview[data-qs-fetch]");
          for (const ph of placeholders) {
            if (ph.__qsHydrated) continue;
            ph.__qsHydrated = true;
            const url = ph.getAttribute("data-qs-fetch");
            const ttype = ph.getAttribute("data-qs-text-type") || "text";
            fetch(url, { cache: "no-store" }).then((r) => {
              if (!r.ok) throw new Error("HTTP " + r.status);
              return r.text();
            }).then((text) => {
              let body = text;
              let truncated = false;
              if (body.length > TEXT_MAX_BYTES) {
                body = body.slice(0, TEXT_MAX_BYTES);
                truncated = true;
              }
              const html = ttype === "xml" ? highlightXml(body) : esc(body);
              const note = truncated ? `<div class="qs-comment-text-trunc">\u2026 (Datei groesser als ${Math.round(TEXT_MAX_BYTES / 1024)} KB, gekuerzt)</div>` : "";
              ph.innerHTML = `<pre class="qs-comment-text-pre"><code>${html}</code></pre>${note}`;
            }).catch((err) => {
              ph.innerHTML = `<div class="qs-comment-text-error">Laden fehlgeschlagen: ${esc(err.message)}</div>`;
            });
          }
        }
        function renderToHtml(rawText, ctx) {
          ctx = ctx || {};
          const tokens = parseTokens(rawText || "");
          if (tokens.length === 0) return "";
          const out = [];
          for (const t of tokens) {
            if (t.kind === "text") {
              out.push(esc(t.text).replace(/\n/g, "<br>"));
            } else if (t.kind === "link" || t.kind === "inline") {
              const resolved = resolveUrl(t.url, ctx.resolveLocal);
              if (!resolved) {
                out.push(`<span class="qs-comment-link qs-comment-link-blocked" title="Blockierte URL">${esc(t.label || t.url)}</span>`);
                continue;
              }
              if (isModelRef(t.url) && typeof ctx.openModel === "function") {
                const rel = String(t.url).trim().replace(/^\/+/, "");
                out.push(`<a class="qs-comment-link qs-comment-model" data-qs-model="${esc(rel)}" href="#" title="Modell ansehen: ${esc(rel)}">${esc(t.label || rel.split("/").pop())}</a>`);
                continue;
              }
              const type = classify(resolved);
              const dataAttrs = `data-qs-url="${esc(resolved)}" data-qs-type="${esc(type)}" data-qs-orig="${esc(t.url)}"`;
              if (t.kind === "link") {
                out.push(`<a class="qs-comment-link" ${dataAttrs} href="${esc(resolved)}" target="_blank" rel="noopener noreferrer">${esc(t.label)}</a>`);
              } else {
                out.push(
                  `<div class="qs-comment-inline" ${dataAttrs}><div class="qs-comment-inline-actions"><button class="qs-cm-popup-btn" data-qs-act="pin" title="In Pin-Fenster fixieren">\u{1F4CC}</button><button class="qs-cm-popup-btn" data-qs-act="open" title="Im Browser \xF6ffnen">\u2197</button></div><div class="qs-comment-inline-preview">${buildPreviewHtml(resolved, type)}</div>` + (t.label ? `<div class="qs-comment-inline-caption">${esc(t.label)}</div>` : "") + `</div>`
                );
              }
            }
          }
          return out.join("");
        }
        const { ensureStyles } = typeof window !== "undefined" && window.qsCommentMediaStile || (typeof __require === "function" ? require_bpmn_comment_media_stile() : { ensureStyles() {
        } });
        let _hoverEl = null;
        let _hoverShowTimer = null;
        let _hoverHideTimer = null;
        function getHoverPopup() {
          if (_hoverEl) return _hoverEl;
          const div = document.createElement("div");
          div.className = "qs-cm-popup";
          div.style.display = "none";
          div.addEventListener("mouseenter", () => {
            clearTimeout(_hoverHideTimer);
          });
          div.addEventListener("mouseleave", () => {
            scheduleHoverHide();
          });
          document.body.appendChild(div);
          _hoverEl = div;
          return div;
        }
        function scheduleHoverShow(linkEl, ctx) {
          clearTimeout(_hoverHideTimer);
          _hoverHideTimer = null;
          clearTimeout(_hoverShowTimer);
          _hoverShowTimer = setTimeout(() => {
            const url = linkEl.getAttribute("data-qs-url");
            const type = linkEl.getAttribute("data-qs-type");
            if (!url) return;
            const popup = getHoverPopup();
            const titleHtml = `<span title="${esc(url)}">${esc(linkEl.textContent || url).slice(0, 60)}</span>`;
            popup.innerHTML = `<div class="qs-cm-popup-header">${titleHtml}<div class="qs-cm-popup-actions"><button class="qs-cm-popup-btn" data-qs-act="pin" title="Fixieren">\u{1F4CC}</button><button class="qs-cm-popup-btn" data-qs-act="open" title="\xD6ffnen">\u2197</button></div></div><div class="qs-cm-popup-body">${buildPreviewHtml(url, type)}</div>`;
            popup.style.display = "block";
            const rect = linkEl.getBoundingClientRect();
            positionPopup(popup, rect.left, rect.bottom + 6);
            try {
              hydrateFetchPreviews(popup);
            } catch {
            }
            popup.querySelector('[data-qs-act="pin"]').onclick = (ev) => {
              ev.stopPropagation();
              hideHover();
              createPin(url, type, linkEl.textContent || url);
            };
            popup.querySelector('[data-qs-act="open"]').onclick = (ev) => {
              ev.stopPropagation();
              hideHover();
              openUrl(url, ctx);
            };
          }, 200);
        }
        function scheduleHoverHide() {
          clearTimeout(_hoverShowTimer);
          _hoverShowTimer = null;
          clearTimeout(_hoverHideTimer);
          _hoverHideTimer = setTimeout(hideHover, 200);
        }
        function hideHover() {
          clearTimeout(_hoverShowTimer);
          clearTimeout(_hoverHideTimer);
          _hoverShowTimer = _hoverHideTimer = null;
          if (_hoverEl) _hoverEl.style.display = "none";
        }
        function positionPopup(el, x, y) {
          const w = el.offsetWidth || 540;
          const h = el.offsetHeight || 200;
          let left = x;
          let top = y;
          if (left + w > window.innerWidth - 8) left = window.innerWidth - w - 8;
          if (top + h > window.innerHeight - 8) top = Math.max(8, y - h - 14);
          if (left < 8) left = 8;
          if (top < 8) top = 8;
          el.style.left = left + "px";
          el.style.top = top + "px";
        }
        let _pinStackOffset = 0;
        function bringToFront(el) {
          if (!el) return;
          if (window.qsRaiseWindow) {
            try {
              if (window.qsMakeWindowRaisable && !el.__qsRaisable) window.qsMakeWindowRaisable(el);
              else window.qsRaiseWindow(el);
              return;
            } catch {
            }
          }
          const MIN = 9900, MAX = 9993;
          let maxZ = MIN;
          try {
            document.querySelectorAll(".qs-cm-popup, .qs-dmn-popup").forEach((w) => {
              if (w === el) return;
              const z = parseInt(w.style.zIndex, 10);
              if (!isNaN(z) && z > maxZ) maxZ = z;
            });
          } catch {
          }
          let next = maxZ + 1;
          if (next > MAX) {
            try {
              const peers = Array.from(document.querySelectorAll(".qs-cm-popup, .qs-dmn-popup")).filter((w) => w !== el).sort((a, b) => (parseInt(a.style.zIndex, 10) || 0) - (parseInt(b.style.zIndex, 10) || 0));
              let z = MIN;
              peers.forEach((w) => {
                w.style.zIndex = String(z++);
              });
              next = Math.min(MAX, z);
            } catch {
              next = MAX;
            }
          }
          el.style.zIndex = String(next);
        }
        function createPin(url, type, label) {
          const div = document.createElement("div");
          div.className = "qs-cm-popup qs-cm-popup-pinned";
          const offset = _pinStackOffset = (_pinStackOffset + 24) % 240;
          div.innerHTML = `<div class="qs-cm-popup-header"><span title="${esc(url)}" style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; flex:1;">\u{1F4CC} ${esc(label).slice(0, 60)}</span><div class="qs-cm-popup-actions"><button class="qs-cm-popup-btn" data-qs-act="wrap" title="Zeilenumbruch ein/aus">\u21B5</button><button class="qs-cm-popup-btn" data-qs-act="zoom-out" title="Verkleinern">\u2212</button><span class="qs-cm-popup-zoom" data-qs-zoom-display>100%</span><button class="qs-cm-popup-btn" data-qs-act="zoom-in" title="Vergr\xF6\xDFern">+</button><button class="qs-cm-popup-btn" data-qs-act="zoom-reset" title="Zoom zur\xFCcksetzen">\u2922</button><button class="qs-cm-popup-btn" data-qs-act="open" title="\xD6ffnen">\u2197</button><button class="qs-cm-popup-btn" data-qs-act="close" title="Schlie\xDFen">\u2715</button></div></div><div class="qs-cm-popup-body-wrap"><div class="qs-cm-popup-body">${buildPreviewHtml(url, type)}</div></div>`;
          document.body.appendChild(div);
          positionPopup(div, 80 + offset, 80 + offset);
          bringToFront(div);
          try {
            hydrateFetchPreviews(div);
          } catch {
          }
          div.addEventListener("mousedown", () => bringToFront(div), true);
          const header = div.querySelector(".qs-cm-popup-header");
          let dragOff = null;
          header.addEventListener("mousedown", (e) => {
            if (e.target.closest("button")) return;
            const r = div.getBoundingClientRect();
            dragOff = { x: e.clientX - r.left, y: e.clientY - r.top };
            div.style.left = r.left + "px";
            div.style.top = r.top + "px";
            e.preventDefault();
          });
          function onMove(e) {
            if (!dragOff) return;
            div.style.left = e.clientX - dragOff.x + "px";
            div.style.top = e.clientY - dragOff.y + "px";
          }
          function onUp() {
            dragOff = null;
          }
          document.addEventListener("mousemove", onMove);
          document.addEventListener("mouseup", onUp);
          const body = div.querySelector(".qs-cm-popup-body");
          const zoomDisplay = div.querySelector("[data-qs-zoom-display]");
          let zoom = 1;
          function applyZoom() {
            body.style.zoom = String(zoom);
            zoomDisplay.textContent = Math.round(zoom * 100) + "%";
          }
          function setZoom(z) {
            zoom = Math.max(0.25, Math.min(4, z));
            applyZoom();
          }
          div.querySelector('[data-qs-act="zoom-in"]').addEventListener("click", (e) => {
            e.stopPropagation();
            setZoom(zoom * 1.25);
          });
          div.querySelector('[data-qs-act="zoom-out"]').addEventListener("click", (e) => {
            e.stopPropagation();
            setZoom(zoom / 1.25);
          });
          div.querySelector('[data-qs-act="zoom-reset"]').addEventListener("click", (e) => {
            e.stopPropagation();
            setZoom(1);
          });
          const wrapBtn = div.querySelector('[data-qs-act="wrap"]');
          wrapBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const on = !div.classList.contains("qs-pre-wrap");
            div.classList.toggle("qs-pre-wrap", on);
            wrapBtn.classList.toggle("is-active", on);
            wrapBtn.title = on ? "Zeilenumbruch aus (horizontal scrollen)" : "Zeilenumbruch ein";
          });
          div.querySelector(".qs-cm-popup-body-wrap").addEventListener("wheel", (e) => {
            if (!e.ctrlKey && !e.metaKey) return;
            e.preventDefault();
            const factor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
            setZoom(zoom * factor);
          }, { passive: false });
          function close() {
            document.removeEventListener("mousemove", onMove);
            document.removeEventListener("mouseup", onUp);
            div.remove();
          }
          div.querySelector('[data-qs-act="close"]').addEventListener("click", close);
          div.querySelector('[data-qs-act="open"]').addEventListener("click", () => {
            openUrl(url, { openExternal: window.qsCommentMedia.lastOpenExternal });
          });
          div.tabIndex = -1;
          div.addEventListener("keydown", (e) => {
            if (e.key === "Escape") close();
          });
          div.focus();
          return div;
        }
        function attachPreviews(containerEl, ctx) {
          if (!containerEl) return;
          ensureStyles();
          ctx = ctx || {};
          if (typeof ctx.openExternal === "function") {
            window.qsCommentMedia.lastOpenExternal = ctx.openExternal;
          }
          try {
            hydrateFetchPreviews(containerEl);
          } catch {
          }
          const klickLinks = containerEl.querySelectorAll(".qs-comment-link");
          for (const el of klickLinks) {
            if (el.__qsBound) continue;
            el.__qsBound = true;
            const modelRel = el.getAttribute("data-qs-model");
            if (modelRel) {
              el.addEventListener("click", (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                try {
                  if (typeof ctx.openModel === "function") ctx.openModel(modelRel, el.textContent || modelRel);
                } catch {
                }
              });
              continue;
            }
            el.addEventListener("mouseenter", () => scheduleHoverShow(el, ctx));
            el.addEventListener("mouseleave", () => scheduleHoverHide());
            el.addEventListener("click", (ev) => {
              ev.preventDefault();
              ev.stopPropagation();
              hideHover();
              const url = el.getAttribute("data-qs-url");
              if (!url) return;
              openUrl(url, ctx);
            });
          }
          const inlines = containerEl.querySelectorAll(".qs-comment-inline");
          for (const el of inlines) {
            if (el.__qsBound) continue;
            el.__qsBound = true;
            const url = el.getAttribute("data-qs-url");
            const type = el.getAttribute("data-qs-type");
            const label = el.querySelector(".qs-comment-inline-caption")?.textContent || (url || "");
            const pinBtn = el.querySelector('[data-qs-act="pin"]');
            const openBtn = el.querySelector('[data-qs-act="open"]');
            if (pinBtn) pinBtn.addEventListener("click", (ev) => {
              ev.preventDefault();
              ev.stopPropagation();
              if (url) createPin(url, type, label);
            });
            if (openBtn) openBtn.addEventListener("click", (ev) => {
              ev.preventDefault();
              ev.stopPropagation();
              if (!url) return;
              openUrl(url, ctx);
            });
          }
        }
        let _insBarCss = false;
        function ensureInsertBarCss() {
          if (_insBarCss) return;
          _insBarCss = true;
          const css = `
        .qs-cins-bar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:0 0 5px;font-size:11px;}
        .qs-cins-btn{display:inline-flex;align-items:center;gap:4px;cursor:pointer;font:inherit;font-size:11px;
            padding:3px 8px;border-radius:6px;border:1px solid var(--qs-border,#333a44);
            background:var(--qs-panel-2,#1e232b);color:var(--qs-text,#e8eaed);}
        .qs-cins-btn:hover{border-color:var(--qs-accent,#7dd3fc);background:var(--qs-panel-3,#15181d);}
        .qs-cins-hint{font-size:10px;color:var(--qs-text-mute,#8a909a);margin-left:2px;}`;
          const s = document.createElement("style");
          s.textContent = css;
          document.head.appendChild(s);
        }
        function insertAtCursor(ta, text) {
          if (!ta) return;
          const s = ta.selectionStart != null ? ta.selectionStart : ta.value.length;
          const e = ta.selectionEnd != null ? ta.selectionEnd : ta.value.length;
          if (s > 0 && /^!?\[/.test(text) && !/\s/.test(ta.value.charAt(s - 1))) text = " " + text;
          ta.value = ta.value.slice(0, s) + text + ta.value.slice(e);
          const pos = s + text.length;
          try {
            ta.focus();
            ta.setSelectionRange(pos, pos);
          } catch {
          }
          try {
            ta.dispatchEvent(new Event("input", { bubbles: true }));
          } catch {
          }
        }
        function attachInsertBar(textarea, opts) {
          if (!textarea || textarea.__qsInsBar) return;
          textarea.__qsInsBar = true;
          opts = opts || {};
          ensureInsertBarCss();
          const bar = document.createElement("div");
          bar.className = "qs-cins-bar";
          const ico = (n) => '<span data-icon="' + n + '"></span>';
          bar.innerHTML = '<button type="button" class="qs-cins-btn" data-act="link">' + ico("link") + 'Link</button><button type="button" class="qs-cins-btn" data-act="media">' + ico("image") + 'Medien</button><button type="button" class="qs-cins-btn" data-act="file">' + ico("folder-open") + 'Datei\u2026</button><span class="qs-cins-hint">Bild/Video/PDF/YouTube \u2026 wird automatisch erkannt</span>';
          textarea.parentNode.insertBefore(bar, textarea);
          function snippet(label, url, inline) {
            const lab = (label || "").trim() || (url.split(/[/\\]/).pop() || "Link");
            return (inline ? "!" : "") + "[" + lab + "](" + url.trim() + ")";
          }
          async function ask(inline) {
            const title = inline ? "Medien einf\xFCgen" : "Link einf\xFCgen";
            if (window.qsForm) {
              const res = await window.qsForm({
                title,
                okLabel: "Einf\xFCgen",
                fields: [
                  { key: "url", label: "URL (http\u2026) oder relativer Pfad (z.B. media/bild.png)", placeholder: "https://\u2026 oder media/datei.pdf", autofocus: true, required: true },
                  { key: "label", label: "Anzeigetext (optional)", placeholder: "leer = URL/Dateiname" }
                ]
              });
              if (!res || !res.url || !res.url.trim()) return;
              insertAtCursor(textarea, snippet(res.label, res.url.trim(), inline));
              if (opts.onChange) opts.onChange();
              return;
            }
            const url = window.prompt("URL oder relativer Pfad:");
            if (!url) return;
            insertAtCursor(textarea, snippet("", url, inline));
            if (opts.onChange) opts.onChange();
          }
          async function pickFile() {
            if (typeof opts.pickFile !== "function") {
              ask(false);
              return;
            }
            let rel = null;
            try {
              rel = await opts.pickFile();
            } catch {
            }
            if (!rel) return;
            const kind = classify(rel);
            const inline = kind === "image" || kind === "video" || kind === "audio" || kind === "pdf";
            let label = "";
            if (window.qsForm) {
              const res = await window.qsForm({
                title: "Datei einf\xFCgen",
                okLabel: "Einf\xFCgen",
                message: rel.split("/").pop() + " (" + kind + ")",
                fields: [{ key: "label", label: "Anzeigetext (optional)", placeholder: "leer = Dateiname", autofocus: true }]
              });
              if (!res) return;
              label = res.label || "";
            } else if (window.qsPrompt) {
              const l = await window.qsPrompt("Beschriftung (optional) \u2014 " + rel.split("/").pop() + " (" + kind + ")", { title: "Datei einf\xFCgen", okLabel: "Einf\xFCgen", value: "" });
              if (l == null) return;
              label = l;
            }
            insertAtCursor(textarea, snippet(label, rel, inline));
            if (opts.onChange) opts.onChange();
          }
          bar.addEventListener("click", (ev) => {
            const b = ev.target.closest && ev.target.closest(".qs-cins-btn");
            if (!b) return;
            ev.preventDefault();
            const act = b.getAttribute("data-act");
            if (act === "link") ask(false);
            else if (act === "media") ask(true);
            else if (act === "file") pickFile();
          });
          return bar;
        }
        function insBild(div) {
          if (!div || window.qsWindow) return;
          const unten = window.innerHeight - 42, r = div.getBoundingClientRect();
          if (r.height > unten - 8) div.style.height = Math.max(180, unten - 8) + "px";
          if (r.bottom > unten) div.style.top = Math.max(8, unten - r.height) + "px";
          if (r.right > window.innerWidth - 8) div.style.left = Math.max(8, window.innerWidth - 8 - r.width) + "px";
        }
        return {
          renderToHtml,
          attachPreviews,
          hydrateFetchPreviews,
          hideHover,
          ensureStyles,
          bringToFront,
          insBild,
          attachInsertBar,
          classify,
          isExternal,
          // exposed für Tests
          _parseTokens: parseTokens,
          _insertAtCursor: insertAtCursor,
          _classify: classify,
          _resolveUrl: resolveUrl,
          _highlightXml: highlightXml,
          _buildPreviewHtml: buildPreviewHtml
        };
      });
    }
  });

  // lib/bpmn-notation-stile.js
  var require_bpmn_notation_stile = __commonJS({
    "lib/bpmn-notation-stile.js"(exports, module) {
      "use strict";
      (function(root, factory) {
        const api = factory();
        if (typeof module === "object" && module.exports) module.exports = api;
        if (typeof root !== "undefined") root.qsNotationStile = api;
      })(typeof window !== "undefined" ? window : globalThis, function() {
        "use strict";
        const STYLE_ID = "qs-notation-style";
        function tabelle() {
          return `
            .qs-notation-legende { display: flex; flex-wrap: wrap; gap: 6px 14px; padding: 0 8px 10px; font-size: 11.5px; color: var(--qs-text-dim,#cbd5e1); }
            .qs-notation-legende > span { display: inline-flex; align-items: center; gap: 5px; }
            .qs-notation-legende svg { width: 24px; height: 24px; background: #f8fafc; border-radius: 4px; }
            .qs-notation-tab { width: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; }
            .qs-notation-tab th { font-weight: 400; text-align: left; }
            .qs-notation-tab thead { position: sticky; top: 44px; z-index: 2; }
            .qs-notation-tab thead th { background: var(--qs-panel,#1a1d22); color: var(--qs-text-dim,#cbd5e1); font-size: 11px; }
            .qs-notation-tab thead .art { width: 38%; vertical-align: bottom; padding: 4px 8px; border-bottom: 1px solid var(--qs-border,#334155); }
            .qs-notation-tab .g th:not(.art) { text-align: center; font-weight: 600; color: var(--qs-text,#e6e8eb); padding: 4px 0 2px; }
            .qs-notation-tab .s th { height: 118px; vertical-align: bottom; padding: 0 0 6px; border-bottom: 1px solid var(--qs-border,#334155); }
            .qs-notation-tab .s th span { writing-mode: vertical-rl; transform: rotate(180deg); display: block; margin: 0 auto; max-height: 112px; line-height: 1.25; }
            .qs-notation-tab .s th.qs-spalte-an { color: var(--qs-text,#e6e8eb); font-weight: 600; }
            .qs-notation-tab .neu { border-left: 1px solid var(--qs-border-soft,#2a2e36); }
            .qs-notation-tab tbody th { padding: 6px 8px; vertical-align: middle; overflow-wrap: break-word; }
            .qs-notation-tab tbody th, .qs-notation-ev { border-bottom: 1px solid var(--qs-border-soft,#2a2e36); }
            .qs-notation-tab .name { font-weight: 600; hyphens: auto; }
            .qs-notation-tab .name .en { font-weight: 400; color: var(--qs-text-mute,#94a3b8); margin-left: 4px; }
            .qs-notation-tab .desc { color: var(--qs-text-dim,#cbd5e1); font-size: 11.5px; line-height: 1.4; }
            .qs-notation-tab .desc a { color: var(--qs-accent,#7dd3fc); text-decoration: none; white-space: nowrap; }
            .qs-notation-tab .desc a:hover { text-decoration: underline; }
            .qs-notation-ev { padding: 4px 2px; text-align: center; vertical-align: middle; }
            .qs-notation-ev .qs-notation-symbol { padding: 2px; min-height: 0; max-width: 40px; margin: 0 auto; }
            .qs-notation-ev svg { width: 100%; max-width: 34px; height: auto; }
            .qs-notation-zeile:hover th, .qs-notation-zeile:hover td { background: color-mix(in srgb, var(--qs-accent,#7dd3fc) 5%, transparent); }
            .qs-notation-ev.qs-selected { background: var(--qs-xml-sel,rgba(30, 58, 138, 0.30)); box-shadow: inset 0 0 0 2px var(--qs-accent,#7dd3fc); }
            .qs-notation-tabfuss { padding: 6px 8px 10px; font-size: 11px; color: var(--qs-text-mute,#94a3b8); }
            /* schmales (angedocktes) Fenster: die Beschreibung steht im Tooltip der Zeile */
            @container (max-width: 560px) {
                .qs-notation-tab .desc { display: none; }
                .qs-notation-tab thead .art { width: 31%; }
                .qs-notation-tab tbody th { padding: 6px 2px 6px 4px; }
                .qs-notation-ev { padding: 4px 1px; }
                .qs-notation-ev .qs-notation-symbol { padding: 0; }
                .qs-notation-item { grid-template-columns: 66px minmax(0, 1fr); }
                .qs-notation-links { grid-column: 2; }
                .qs-notation-tab .name .en { display: block; margin-left: 0; font-size: 11px; }
            }
        `;
        }
        function ensureStyle() {
          if (document.getElementById(STYLE_ID)) return;
          const s = document.createElement("style");
          s.id = STYLE_ID;
          s.textContent = `
            .qs-notation-panel { width: 720px; height: 600px; }
            .qs-notation-panel.qs-fullscreen {
                width: 95vw !important; height: 95vh !important;
                left: 2.5vw !important; top: 2.5vh !important;
            }
            .qs-notation-body {
                height: 100%; overflow: auto; container-type: inline-size;
                background: var(--qs-panel,#1a1d22);
                color: var(--qs-text,#e6e8eb);
                font-family: var(--qs-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
                font-size: 12px;
                line-height: 1.5;
            }
            .qs-notation-toplinks {
                padding: 10px 12px;
                border-top: 1px solid var(--qs-border-soft,#2a2e36);
                display: flex; gap: 12px; flex-wrap: wrap;
                font-size: 11px;
            }
            .qs-notation-toplinks a { color: var(--qs-accent,#7dd3fc); text-decoration: none; }
            .qs-notation-toplinks a:hover { text-decoration: underline; }
            /* Farbsprache: Kategorien und Namen in Schriftfarbe, Akzentblau nur f\xFCr Links und aktive
               Kn\xF6pfe, Amber nur f\xFCr Warnungen. */
            .qs-notation-cat { margin: 0 4px; border-top: 1px solid var(--qs-border-soft,#2a2e36); }
            .qs-notation-search + .qs-notation-cat { border-top: 0; }
            .qs-notation-cat-head {
                padding: 9px 8px;
                font-size: 13px; font-weight: 600;
                display: flex; align-items: center; gap: 8px;
            }
            .qs-notation-item {
                padding: 10px 8px;
                border-bottom: 1px solid var(--qs-border-soft,#2a2e36);
                display: grid;
                grid-template-columns: 90px minmax(0, 1fr) auto;
                gap: 10px;
                align-items: center;
            }
            .qs-notation-item:last-child { border-bottom: none; }
            .qs-notation-item:hover { background: color-mix(in srgb, var(--qs-accent,#7dd3fc) 5%, transparent); }
            .qs-notation-symbol {
                font-size: 20px;
                line-height: 1;
                color: #1f2937;
                text-align: center;
                user-select: none;
                display: flex; align-items: center; justify-content: center;
                min-height: 36px;
                /* SVG-Icons haben weisse Innenflaeche \u2014 wir setzen einen sehr
                   dezenten Hintergrund, damit sie nicht im dunklen Body schweben.
                   Ausgewaehlte Eintraege ueberschreiben das. */
                background: #f8fafc;
                border-radius: 4px;
                padding: 4px;
            }
            .qs-notation-symbol svg { display: block; }
            .qs-notation-info > .name .en { font-weight: 400; color: var(--qs-text-mute,#94a3b8); margin-left: 4px; }
            .qs-notation-info > .name {
                font-weight: 600;
                margin-bottom: 2px;
            }
            .qs-notation-info > .desc {
                color: var(--qs-text-dim,#cbd5e1);
                font-size: 11.5px;
            }
            .qs-notation-links {
                display: flex; gap: 6px; align-items: center;
                font-size: 10.5px;
            }
            .qs-notation-links a {
                color: var(--qs-text-mute,#94a3b8);
                text-decoration: none;
                padding: 2px 6px;
                border: 1px solid var(--qs-border,#334155);
                border-radius: 4px;
                white-space: nowrap;
            }
            .qs-notation-links a:hover { color: var(--qs-text,#fff); border-color: var(--qs-accent,#7dd3fc); }
            /* Suche: bleibt oben stehen, filtert nach Namen (deutsch/englisch) und Text */
            .qs-notation-search {
                position: sticky; top: 0; z-index: 3;
                display: flex; align-items: center; gap: 8px;
                padding: 0 12px; height: 44px; box-sizing: border-box;
                background: var(--qs-panel,#1a1d22);
                border-bottom: 1px solid var(--qs-border-soft,#2a2e36);
            }
            .qs-notation-search input {
                flex: 1; min-width: 0;
                background: var(--qs-panel,#1a1d22); color: var(--qs-text,#e6e8eb);
                border: 1px solid var(--qs-border,#334155); border-radius: 4px;
                padding: 5px 8px; font-size: 12px; font-family: inherit;
            }
            .qs-notation-search input:focus { outline: none; border-color: var(--qs-accent,#60a5fa); }
            .qs-notation-search .qs-notation-x {
                border: 0; background: none; cursor: pointer; padding: 2px 6px;
                color: var(--qs-text-mute,#94a3b8); font-size: 13px; line-height: 1;
            }
            .qs-notation-search .qs-notation-x:hover { color: var(--qs-text,#e6e8eb); }
            .qs-notation-treffer { font-size: 11px; color: var(--qs-text-mute,#94a3b8); white-space: nowrap; }
            .qs-notation-leer { padding: 16px 12px; color: var(--qs-text-mute,#94a3b8); }
            .qs-notation-hidden { display: none !important; }
            /* Aktiv-Markierung (Selection-Sync wie XML-Vollansicht) */
            .qs-notation-item.qs-selected {
                background: var(--qs-xml-sel,rgba(30, 58, 138, 0.30)) !important;
                box-shadow: inset 3px 0 0 var(--qs-accent,#7dd3fc);
            }
        ` + tabelle();
          document.head.appendChild(s);
        }
        return { ensureStyle };
      });
    }
  });

  // lib/bpmn-notation-symbole.js
  var require_bpmn_notation_symbole = __commonJS({
    "lib/bpmn-notation-symbole.js"(exports, module) {
      "use strict";
      (function(root, factory) {
        const api = factory();
        if (typeof module === "object" && module.exports) module.exports = api;
        if (typeof root !== "undefined") root.qsNotationSymbole = api;
      })(typeof window !== "undefined" ? window : globalThis, function() {
        "use strict";
        const C = "#1f2937";
        const DASH = "2.6 1.9";
        function ring(r, dashed, fill) {
          return `<circle cx="18" cy="18" r="${r}" fill="${fill || "none"}" stroke="${C}" stroke-width="1.2"${dashed ? ` stroke-dasharray="${DASH}"` : ""}/>`;
        }
        const RING = {
          start: (d) => ring(14.5, d, "#fff"),
          zwischen: (d) => ring(14.5, d, "#fff") + ring(12, d),
          ende: () => `<circle cx="18" cy="18" r="13.8" fill="#fff" stroke="${C}" stroke-width="3"/>`
        };
        const fuell = (f) => f ? C : "#fff";
        const form = (punkte, f) => `<polygon points="${punkte}" fill="${fuell(f)}" stroke="${C}" stroke-width="1" stroke-linejoin="round"/>`;
        const KREUZ = "16,10.5 20,10.5 20,16 25.5,16 25.5,20 20,20 20,25.5 16,25.5 16,20 10.5,20 10.5,16 16,16";
        function innerMessage(f) {
          return `<rect x="11.2" y="13.4" width="13.6" height="9.2" fill="${fuell(f)}" stroke="${C}" stroke-width="1"/><path d="M11.2 13.4 L18 18.6 L24.8 13.4" fill="none" stroke="${f ? "#fff" : C}" stroke-width="1"/>`;
        }
        function innerTimer() {
          const striche = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((w) => `<line x1="18" y1="11.6" x2="18" y2="13" transform="rotate(${w} 18 18)" stroke-width="0.8"/>`).join("");
          return `<g stroke="${C}" fill="none" stroke-linecap="round"><circle cx="18" cy="18" r="7.4" stroke-width="1"/>${striche}<path d="M18.8 13.2 L18 18 L21.8 18.6" stroke-width="1.1"/></g>`;
        }
        function innerConditional() {
          return `<rect x="12.5" y="11" width="11" height="14" fill="#fff" stroke="${C}" stroke-width="1"/><path d="M14.3 13.8 H21.7 M14.3 16.6 H21.7 M14.3 19.4 H21.7 M14.3 22.2 H21.7" stroke="${C}" stroke-width="0.9"/>`;
        }
        const innerMultiple = (f) => form("18,10.6 25.2,15.9 22.4,24.3 13.6,24.3 10.8,15.9", f);
        const innerParallelMultiple = () => form(KREUZ, false);
        const INNEN = {
          none: () => "",
          message: innerMessage,
          timer: innerTimer,
          error: (f) => form("10.6,25 14.6,11.6 19.2,17.8 25.4,10.8 21.4,24.4 16.8,18.4", f),
          escalation: (f) => form("18,10 23.4,24.6 18,19 12.6,24.6", f),
          cancel: (f) => `<g transform="rotate(45 18 18)">${form(KREUZ, f)}</g>`,
          compensation: (f) => form("17.6,12.6 10.6,18 17.6,23.4", f) + form("24.6,12.6 17.6,18 24.6,23.4", f),
          conditional: innerConditional,
          link: (f) => form("10.4,15 19,15 19,11.8 25.8,18 19,24.2 19,21 10.4,21", f),
          signal: (f) => form("18,10.4 25,22.6 11,22.6", f),
          terminate: () => `<circle cx="18" cy="18" r="7.8" fill="${C}"/>`,
          multiple: innerMultiple,
          parallel: innerParallelMultiple
        };
        const SPALTEN = [
          { key: "start", gruppe: "Start", kopf: "Prozess", name: "Start des Prozesses", ring: "start" },
          { key: "esp", gruppe: "Start", kopf: "Ereignis-Teilprozess, unterbrechend", name: "Start eines Ereignis-Teilprozesses, unterbrechend", ring: "start" },
          { key: "espNon", gruppe: "Start", kopf: "Ereignis-Teilprozess, nicht unterbrechend", name: "Start eines Ereignis-Teilprozesses, nicht unterbrechend", ring: "start", dashed: true },
          { key: "catch", gruppe: "Zwischen", kopf: "eintretend", name: "Eintretendes Zwischenereignis", ring: "zwischen" },
          { key: "boundary", gruppe: "Zwischen", kopf: "angeheftet, unterbrechend", name: "Angeheftetes Ereignis, unterbrechend", ring: "zwischen" },
          { key: "boundaryNon", gruppe: "Zwischen", kopf: "angeheftet, nicht unterbrechend", name: "Angeheftetes Ereignis, nicht unterbrechend", ring: "zwischen", dashed: true },
          { key: "throw", gruppe: "Zwischen", kopf: "ausl\xF6send", name: "Ausl\xF6sendes Zwischenereignis", ring: "zwischen", filled: true },
          { key: "end", gruppe: "Ende", kopf: "ausl\xF6send", name: "Endereignis", ring: "ende", filled: true }
        ];
        const UEBERALL = ["start", "esp", "espNon", "catch", "boundary", "boundaryNon", "throw", "end"];
        const NUR_EIN = ["start", "esp", "espNon", "catch", "boundary", "boundaryNon"];
        const ZEILEN = [
          {
            key: "none",
            de: "Ohne Ausl\xF6ser",
            en: "None",
            cam: "events-basic-concepts",
            wo: ["start", "throw", "end"],
            desc: "Beginnt bzw. beendet einen Ablauf. Als Zwischenereignis markiert es einen erreichten Zustand."
          },
          {
            key: "message",
            de: "Nachricht",
            en: "Message",
            cam: "events-message",
            wo: UEBERALL,
            desc: "Genau ein Empf\xE4nger, meist ein anderer Teilnehmer."
          },
          {
            key: "timer",
            de: "Zeit",
            en: "Timer",
            cam: "events-timer",
            wo: NUR_EIN,
            desc: "Zeitpunkt, Dauer oder Wiederholung. Tritt nur ein, wird nie ausgel\xF6st."
          },
          {
            key: "error",
            de: "Fehler",
            en: "Error",
            cam: "events-error",
            wo: ["esp", "boundary", "end"],
            desc: "Nur ein Endereignis l\xF6st ihn aus. Gefangen wird er angeheftet oder im Ereignis-Teilprozess, immer unterbrechend."
          },
          {
            key: "escalation",
            de: "Eskalation",
            en: "Escalation",
            cam: "events-escalation",
            wo: ["esp", "espNon", "boundary", "boundaryNon", "throw", "end"],
            desc: "Meldung an die \xFCbergeordnete Ebene. Der Ablauf darf dabei weiterlaufen."
          },
          {
            key: "cancel",
            de: "Abbruch",
            en: "Cancel",
            cam: "events-cancel",
            wo: ["boundary", "end"],
            desc: "Bricht eine Transaktion ab. Endereignis in der Transaktion, gefangen an ihrem Rand."
          },
          {
            key: "compensation",
            de: "Kompensation",
            en: "Compensation",
            cam: "events-compensation",
            wo: ["esp", "boundary", "throw", "end"],
            desc: "Macht abgeschlossene Schritte r\xFCckg\xE4ngig. Angeheftet zeigt es auf die Ausgleichsaktivit\xE4t."
          },
          {
            key: "conditional",
            de: "Bedingung",
            en: "Conditional",
            cam: "events-conditional",
            wo: NUR_EIN,
            desc: "Tritt ein, sobald eine Bedingung wahr wird."
          },
          {
            key: "link",
            de: "Link",
            en: "Link",
            cam: "events-link",
            wo: ["catch", "throw"],
            desc: "Sprungstelle im selben Prozess, ersetzt einen langen Sequenzfluss."
          },
          {
            key: "signal",
            de: "Signal",
            en: "Signal",
            cam: "events-signal",
            wo: UEBERALL,
            desc: "Geht an alle, die darauf warten, auch in anderen Prozessen."
          },
          {
            key: "terminate",
            de: "Terminierung",
            en: "Terminate",
            cam: "events-termination",
            wo: ["end"],
            desc: "Beendet den Prozess sofort, auch alle parallelen Wege."
          },
          {
            key: "multiple",
            de: "Mehrfach",
            en: "Multiple",
            cam: "events-multiple",
            wo: UEBERALL,
            desc: "Mehrere Ausl\xF6ser, einer gen\xFCgt. Ausl\xF6send: alle werden ausgel\xF6st."
          },
          {
            key: "parallel",
            de: "Mehrfach parallel",
            en: "Parallel Multiple",
            cam: "events-parallel",
            wo: NUR_EIN,
            desc: "Mehrere Ausl\xF6ser, alle m\xFCssen eintreten."
          }
        ];
        function eventIcon(aussen, innen) {
          return `<svg viewBox="0 0 36 36" width="34" height="34" xmlns="http://www.w3.org/2000/svg">${aussen}${innen || ""}</svg>`;
        }
        function ereignis(art, spalte) {
          const z = ZEILEN.find((x) => x.key === art), s = SPALTEN.find((x) => x.key === spalte);
          if (!z || !s || !z.wo.includes(spalte)) return "";
          return eventIcon(RING[s.ring](!!s.dashed), INNEN[art](!!s.filled));
        }
        const LEGENDE = [
          { svg: eventIcon(RING.start()), text: "d\xFCnner Kreis: Start" },
          { svg: eventIcon(RING.zwischen()), text: "doppelter Kreis: Zwischenereignis" },
          { svg: eventIcon(RING.ende()), text: "dicker Kreis: Ende" },
          { svg: eventIcon(RING.start(true)), text: "gestrichelt: nicht unterbrechend" },
          { svg: eventIcon("", innerMessage(false)), text: "Symbol offen: eintretend, wartet" },
          { svg: eventIcon("", innerMessage(true)), text: "Symbol gef\xFCllt: ausl\xF6send, sendet" }
        ];
        function svgGateway(innerMarker) {
          return `<svg viewBox="0 0 36 36" width="34" height="34" xmlns="http://www.w3.org/2000/svg"><polygon points="18,2 34,18 18,34 2,18" fill="#fff" stroke="${C}" stroke-width="1.5"/>` + (innerMarker || "") + `</svg>`;
        }
        function svgTask(strokeWidth, innerMarker, extraOuterRect, strich) {
          return `<svg viewBox="0 0 52 30" width="50" height="30" xmlns="http://www.w3.org/2000/svg">` + (extraOuterRect || "") + `<rect x="2" y="2" width="48" height="26" rx="5" ry="5" fill="#fff" stroke="${C}" stroke-width="${strokeWidth}"${strich ? ` stroke-dasharray="${strich}" stroke-linecap="round"` : ""}/>` + (innerMarker || "") + `</svg>`;
        }
        function svgDokument(marker) {
          return `<svg viewBox="0 0 28 36" width="22" height="30" xmlns="http://www.w3.org/2000/svg"><path d="M2 2 L20 2 L26 8 L26 34 L2 34 Z" fill="#fff" stroke="${C}" stroke-width="1.5"/><path d="M20 2 L20 8 L26 8" fill="none" stroke="${C}" stroke-width="1.2"/>${marker}</svg>`;
        }
        const blockPfeil = (f) => `<polygon points="5,7.6 11,7.6 11,5 16.4,9.6 11,14.2 11,11.6 5,11.6" fill="${fuell(f)}" stroke="${C}" stroke-width="1" stroke-linejoin="round"/>`;
        const MARKER = {
          plus: (x) => `<g transform="translate(${x} 20)" stroke="${C}" stroke-width="1" fill="none"><rect x="0" y="0" width="7" height="7"/><path d="M3.5 1.5 V5.5 M1.5 3.5 H5.5"/></g>`,
          schleife: (x) => `<g transform="translate(${x} 19)" stroke="${C}" stroke-width="1.1" fill="none"><path d="M2.2 6.8 A3.4 3.4 0 1 1 5 7.2"/><path d="M0.2 6.9 H2.5 V4.6" /></g>`,
          parallel: (x) => `<path d="M${x + 1} 19.5 V26.5 M${x + 3.5} 19.5 V26.5 M${x + 6} 19.5 V26.5" stroke="${C}" stroke-width="1.4"/>`,
          nacheinander: (x) => `<path d="M${x} 20.5 H${x + 7} M${x} 23 H${x + 7} M${x} 25.5 H${x + 7}" stroke="${C}" stroke-width="1.4"/>`,
          adhoc: (x) => `<path d="M${x} 24.2 C${x + 1.6} 20.6 ${x + 3} 21.6 ${x + 4} 22.8 S${x + 6.6} 25 ${x + 8} 21.6" stroke="${C}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
          kompensation: (x) => `<path d="M${x + 4} 20 L${x} 23 L${x + 4} 26 Z M${x + 8} 20 L${x + 4} 23 L${x + 8} 26 Z" fill="#fff" stroke="${C}" stroke-width="0.9" stroke-linejoin="round"/>`
        };
        const HAND = `<path d="M4.5 9.2 L8.2 5.2 Q9.4 4.4 10 5.4 Q10.2 6 9.4 6.9 L8.6 7.8 H15.2 Q16.3 8.4 15.2 9.3 H11.8 M15 9.3 Q16.3 10 15 10.8 H11.8 M14.6 10.8 Q15.6 11.6 14.4 12.3 H11.8 M13.8 12.3 Q14.6 13.2 13.4 13.8 H6.4 L4.5 12.6 Z" fill="none" stroke="${C}" stroke-width="0.8" stroke-linejoin="round" stroke-linecap="round"/>`;
        function svgSechseck(dicke, marker) {
          return `<svg viewBox="0 0 52 30" width="50" height="30" xmlns="http://www.w3.org/2000/svg"><polygon points="18.5,2 33.5,2 41,15 33.5,28 18.5,28 11,15" fill="#fff" stroke="${C}" stroke-width="${dicke}" stroke-linejoin="round"/>${marker || ""}</svg>`;
        }
        function svgChoreographie(dicke, marker) {
          return `<svg viewBox="0 0 52 40" width="50" height="38" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="48" height="36" rx="5" fill="#fff"/><path d="M2 30 H50 V33 A5 5 0 0 1 45 38 H7 A5 5 0 0 1 2 33 Z" fill="#d1d5db"/><path d="M2 10 H50 M2 30 H50" stroke="${C}" stroke-width="1"/><rect x="2" y="2" width="48" height="36" rx="5" fill="none" stroke="${C}" stroke-width="${dicke}"/>${marker || ""}</svg>`;
        }
        function bpmnSymbole() {
          return {
            // --- Gateways (Innen-Marker innerhalb der Raute) ---
            exclusiveGateway: svgGateway(`<path d="M12 12 L24 24 M24 12 L12 24" stroke="${C}" stroke-width="2.5" stroke-linecap="round"/>`),
            inclusiveGateway: svgGateway(`<circle cx="18" cy="18" r="6.5" fill="none" stroke="${C}" stroke-width="2.5"/>`),
            parallelGateway: svgGateway(`<path d="M18 8 V28 M8 18 H28" stroke="${C}" stroke-width="2.5" stroke-linecap="round"/>`),
            eventBasedGateway: svgGateway(ring(9.6) + ring(7.8) + `<g transform="translate(18 18.3) scale(0.68) translate(-18 -18)">${innerMultiple(false)}</g>`),
            // Ein einfacher Kreis heißt: Das Gateway startet den Prozess.
            eventBasedStart: svgGateway(ring(9.2) + `<g transform="translate(18 18.3) scale(0.75) translate(-18 -18)">${innerMultiple(false)}</g>`),
            eventBasedStartParallel: svgGateway(ring(9.2) + `<g transform="translate(18 18) scale(0.75) translate(-18 -18)">${innerParallelMultiple()}</g>`),
            complexGateway: svgGateway(`<path d="M18 8 V28 M8 18 H28 M11 11 L25 25 M25 11 L11 25" stroke="${C}" stroke-width="1.6" stroke-linecap="round"/>`),
            // --- Activities ---
            task: svgTask("1.5"),
            userTask: svgTask("1.5", `<circle cx="9" cy="8" r="2.3" fill="none" stroke="${C}" stroke-width="1"/><path d="M5 14 Q9 11 13 14" fill="none" stroke="${C}" stroke-width="1"/>`),
            serviceTask: svgTask("1.5", `<g transform="translate(5 5)" stroke="${C}" stroke-width="0.8" fill="none"><circle cx="5" cy="5" r="2.6"/><circle cx="5" cy="5" r="1" fill="${C}" stroke="none"/><path d="M5 1 V2.5 M5 7.5 V9 M1 5 H2.5 M7.5 5 H9 M2.2 2.2 L3.2 3.2 M6.8 6.8 L7.8 7.8 M7.8 2.2 L6.8 3.2 M3.2 6.8 L2.2 7.8"/></g>`),
            sendTask: svgTask("1.5", `<g transform="translate(4 4)"><rect x="0" y="0" width="11" height="7" fill="${C}"/><path d="M0 0 L5.5 4 L11 0" stroke="#fff" stroke-width="0.8" fill="none"/></g>`),
            receiveTask: svgTask("1.5", `<g transform="translate(4 4)"><rect x="0" y="0" width="11" height="7" fill="#fff" stroke="${C}" stroke-width="1"/><path d="M0 0 L5.5 4 L11 0" stroke="${C}" stroke-width="0.8" fill="none"/></g>`),
            manualTask: svgTask("1.5", HAND),
            businessRuleTask: svgTask("1.5", `<g transform="translate(4 4)" stroke="${C}" stroke-width="0.7" fill="none"><rect x="0" y="0" width="13" height="9"/><line x1="0" y1="3" x2="13" y2="3"/><line x1="0" y1="6" x2="13" y2="6"/><line x1="4" y1="0" x2="4" y2="9"/></g>`),
            scriptTask: svgTask("1.5", `<g transform="translate(4 4)" stroke="${C}" stroke-width="0.8" fill="none"><path d="M0 1 Q3 -1 6 1 Q9 3 12 1 L12 8 Q9 10 6 8 Q3 6 0 8 Z"/><line x1="2" y1="3" x2="8" y2="3"/><line x1="2" y1="5" x2="8" y2="5"/></g>`),
            subProcess: svgTask("1.5", MARKER.plus(22.5)),
            transaction: svgTask("1.1", `<rect x="4.6" y="4.6" width="42.8" height="20.8" rx="3.5" fill="none" stroke="${C}" stroke-width="1.1"/>`),
            // Call Activity: dicker Rahmen + zugeklappt-Marker (Box mit „+") unten Mitte —
            // wie bpmn.io eine Call Activity darstellt, die einen wiederverwendbaren
            // Prozess aufruft (collapsed). Marker zentriert am unteren Rand (viewBox 52×30).
            callActivity: svgTask("3", MARKER.plus(22.5)),
            // --- Data ---
            dataObjectReference: svgDokument(""),
            dataObjectCollection: svgDokument(`<path d="M10.5 25 V32 M14 25 V32 M17.5 25 V32" stroke="${C}" stroke-width="1.6"/>`),
            dataStoreReference: `<svg viewBox="0 0 36 30" width="32" height="28" xmlns="http://www.w3.org/2000/svg"><path d="M4 4 L4 26 A14 3 0 0 0 32 26 L32 4" fill="#fff" stroke="${C}" stroke-width="1.2"/><ellipse cx="18" cy="4" rx="14" ry="3" fill="#fff" stroke="${C}" stroke-width="1.2"/><ellipse cx="18" cy="9" rx="14" ry="3" fill="none" stroke="${C}" stroke-width="0.8"/></svg>`,
            dataInput: svgDokument(blockPfeil(false)),
            dataOutput: svgDokument(blockPfeil(true)),
            // --- Swimlanes ---
            participant: `<svg viewBox="0 0 64 24" width="62" height="24" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="62" height="22" fill="#fff" stroke="${C}" stroke-width="1.5"/><rect x="1" y="1" width="14" height="22" fill="#f3f4f6" stroke="${C}" stroke-width="1.5"/></svg>`,
            lane: `<svg viewBox="0 0 64 18" width="62" height="18" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="62" height="16" fill="#fff" stroke="${C}" stroke-width="1"/><rect x="1" y="1" width="12" height="16" fill="#f3f4f6" stroke="${C}" stroke-width="1"/></svg>`,
            // --- Artifacts ---
            group: `<svg viewBox="0 0 52 30" width="50" height="30" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="48" height="26" rx="3" ry="3" fill="none" stroke="${C}" stroke-width="1.5" stroke-dasharray="5 3 1 3"/></svg>`,
            textAnnotation: `<svg viewBox="0 0 40 28" width="36" height="26" xmlns="http://www.w3.org/2000/svg"><path d="M8 2 L2 2 L2 26 L8 26" fill="none" stroke="${C}" stroke-width="1.5"/><line x1="12" y1="9" x2="38" y2="9" stroke="${C}" stroke-width="0.8"/><line x1="12" y1="15" x2="38" y2="15" stroke="${C}" stroke-width="0.8"/><line x1="12" y1="21" x2="32" y2="21" stroke="${C}" stroke-width="0.8"/></svg>`,
            // --- Flows ---
            sequenceFlow: `<svg viewBox="0 0 52 14" width="50" height="14" xmlns="http://www.w3.org/2000/svg"><line x1="2" y1="7" x2="42" y2="7" stroke="${C}" stroke-width="1.5"/><polygon points="42,2 42,12 50,7" fill="${C}"/></svg>`,
            messageFlow: `<svg viewBox="0 0 52 14" width="50" height="14" xmlns="http://www.w3.org/2000/svg"><circle cx="3" cy="7" r="2" fill="#fff" stroke="${C}" stroke-width="1"/><line x1="5" y1="7" x2="42" y2="7" stroke="${C}" stroke-width="1" stroke-dasharray="4 2"/><polygon points="42,3 42,11 50,7" fill="#fff" stroke="${C}" stroke-width="1"/></svg>`,
            association: `<svg viewBox="0 0 52 14" width="50" height="14" xmlns="http://www.w3.org/2000/svg"><line x1="2" y1="7" x2="50" y2="7" stroke="${C}" stroke-width="1" stroke-dasharray="1 3"/></svg>`,
            defaultFlow: `<svg viewBox="0 0 52 14" width="50" height="14" xmlns="http://www.w3.org/2000/svg"><line x1="2" y1="7" x2="42" y2="7" stroke="${C}" stroke-width="1.5"/><polygon points="42,2 42,12 50,7" fill="${C}"/><line x1="6" y1="3" x2="11" y2="11" stroke="${C}" stroke-width="1.2"/></svg>`,
            conditionalFlow: `<svg viewBox="0 0 60 14" width="58" height="14" xmlns="http://www.w3.org/2000/svg"><polygon points="2,7 8,3 14,7 8,11" fill="#fff" stroke="${C}" stroke-width="1"/><line x1="14" y1="7" x2="50" y2="7" stroke="${C}" stroke-width="1.5"/><polygon points="50,2 50,12 58,7" fill="${C}"/></svg>`,
            // --- Teilprozess-Arten und Marker ---
            eventSubProcess: svgTask("1.5", MARKER.plus(22.5) + `<g transform="translate(3.5 3.5) scale(0.28)">${RING.start()}${innerMessage(false)}</g>`, "", "0.2 3"),
            adHocSubProcess: svgTask("1.5", MARKER.plus(17) + MARKER.adhoc(27)),
            markerSchleife: svgTask("1.5", MARKER.schleife(22.5)),
            markerParallel: svgTask("1.5", MARKER.parallel(22.5)),
            markerNacheinander: svgTask("1.5", MARKER.nacheinander(22.5)),
            markerKompensation: svgTask("1.5", MARKER.kompensation(22)),
            // --- Konversation ---
            conversation: svgSechseck(1.5),
            subConversation: svgSechseck(1.5, MARKER.plus(22.5)),
            callConversation: svgSechseck(3),
            conversationLink: `<svg viewBox="0 0 52 14" width="50" height="14" xmlns="http://www.w3.org/2000/svg"><path d="M2 5.5 H50 M2 8.5 H50" stroke="${C}" stroke-width="1"/></svg>`,
            // --- Choreographie ---
            choreographyTask: svgChoreographie(1.5),
            subChoreography: svgChoreographie(1.5, MARKER.plus(22.5)),
            callChoreography: svgChoreographie(3)
          };
        }
        return { SPALTEN, ZEILEN, LEGENDE, ereignis, symbole: bpmnSymbole() };
      });
    }
  });

  // lib/bpmn-notation.js
  var require_bpmn_notation = __commonJS({
    "lib/bpmn-notation.js"() {
      "use strict";
      (function() {
        "use strict";
        const { ensureStyle } = typeof window !== "undefined" && window.qsNotationStile || (typeof __require === "function" ? require_bpmn_notation_stile() : { ensureStyle() {
        } });
        const SYM = typeof window !== "undefined" && window.qsNotationSymbole || (typeof __require === "function" ? require_bpmn_notation_symbole() : null);
        const BPMN_ICONS = SYM.symbole;
        const LINKS = {
          omg: "https://www.omg.org/spec/BPMN/2.0.2/About-BPMN",
          poster: "https://bpm-conference.org/assets/docs/bpmn-poster/BPMN2_0_Poster_DE.pdf",
          camunda: "https://camunda.com/de/bpmn/bpmn-2-0-symbol-reference/"
        };
        function camRef(slug) {
          return "https://camunda.com/de/bpmn/bpmn-2-0-symbol-reference/#" + slug;
        }
        function bpmnKatalog() {
          return [
            {
              category: "Activities (Aktivit\xE4ten)",
              items: [
                { types: ["Task"], name: "Task (generisch)", symbol: "\u25AD", desc: "Atomare Aktivit\xE4t ohne Spezialisierung. Rechteck mit abgerundeten Ecken. Wird durch Marker zu spezifischen Tasks (User, Service, ...).", cam: camRef("activities-task") },
                { types: ["UserTask"], name: "User Task", symbol: "\u{1F464}", desc: "Manuelle Aktivit\xE4t, die ein Mensch \xFCber Software (z.B. Formular) ausf\xFChrt. Marker: kleiner User-Icon oben links.", cam: camRef("activities-task") },
                { types: ["ServiceTask"], name: "Service Task", symbol: "\u2699", desc: "Automatisierte Aktivit\xE4t, ausgef\xFChrt durch System/Service. Marker: Zahnradsymbol.", cam: camRef("activities-task") },
                { types: ["SendTask"], name: "Send Task", symbol: "\u2709", desc: "Sendet eine Nachricht an einen Empf\xE4nger (anderer Pool). Marker: gef\xFCllter Briefumschlag.", cam: camRef("activities-task") },
                { types: ["ReceiveTask"], name: "Receive Task", symbol: "\u{1F4E8}", desc: "Wartet auf eingehende Nachricht. Marker: leerer Briefumschlag.", cam: camRef("activities-task") },
                { types: ["ManualTask"], name: "Manual Task", symbol: "\u270B", desc: "Manuelle T\xE4tigkeit ohne Systemunterst\xFCtzung. Marker: Hand-Icon.", cam: camRef("activities-task") },
                { types: ["BusinessRuleTask"], name: "Business Rule Task", symbol: "\u{1F4CB}", desc: "Wendet eine Entscheidungstabelle / Regelsatz an. Marker: tabellenartiges Icon.", cam: camRef("activities-task") },
                { types: ["ScriptTask"], name: "Script Task", symbol: "\u{1D4E2}", desc: "F\xFChrt ein Skript in einer Engine aus. Marker: Schriftrolle.", cam: camRef("activities-task") },
                { types: ["SubProcess"], name: "SubProcess (eingebettet)", symbol: "\u25AD+", desc: 'Untergeordneter Prozess innerhalb des Parents. Erweiterte Darstellung zeigt interne Schritte, kollabierte Darstellung als Aktivit\xE4t mit "+"-Marker.', cam: camRef("activities-subprocess") },
                { types: ["AdHocSubProcess"], name: "Ad-hoc SubProcess", desc: "Teilprozess, dessen Schritte in beliebiger Reihenfolge laufen d\xFCrfen. Marker: Tilde.", cam: camRef("activities-subprocess") },
                { iconKey: "eventSubProcess", name: "Event SubProcess", desc: "Teilprozess, der durch ein Ereignis startet und keinen Sequenzfluss hat. Rahmen gepunktet, zugeklappt mit dem Startereignis oben links.", cam: camRef("activities-subprocess") },
                { types: ["Transaction"], name: "Transaction", symbol: "\u25AD\u25AD", desc: "SubProcess mit Transaktions-Semantik (alles-oder-nichts). Doppelte Umrandung.", cam: camRef("activities-subprocess") },
                { types: ["CallActivity"], name: "Call Activity", symbol: "\u25AD", desc: 'Verweis auf einen wiederverwendbaren globalen Prozess oder eine Task-Definition. Dicker Rahmen; ruft sie einen Prozess auf, zeigt sie zugeklappt einen \u201E+"-Marker (Box) unten Mitte.', cam: camRef("activities-call-activity") }
              ]
            },
            {
              category: "Marker an Aktivit\xE4ten (unten in der Mitte)",
              items: [
                { iconKey: "markerSchleife", name: "Loop", desc: "Die Aktivit\xE4t wird wiederholt, solange eine Bedingung gilt. Marker: Kreispfeil.", cam: LINKS.camunda },
                { iconKey: "markerNacheinander", name: "Multi-Instance (sequential)", desc: "Einmal je Eintrag einer Liste, nacheinander. Marker: drei waagrechte Striche.", cam: LINKS.camunda },
                { iconKey: "markerParallel", name: "Multi-Instance (parallel)", desc: "Einmal je Eintrag einer Liste, gleichzeitig. Marker: drei senkrechte Striche.", cam: LINKS.camunda },
                { iconKey: "markerKompensation", name: "Compensation Activity", desc: "Ausgleichsaktivit\xE4t: macht einen abgeschlossenen Schritt r\xFCckg\xE4ngig. H\xE4ngt per Assoziation an einem angehefteten Kompensationsereignis.", cam: camRef("events-compensation") }
              ]
            },
            {
              category: "Gateways (Verzweigungen)",
              items: [
                { types: ["ExclusiveGateway"], name: "Exclusive Gateway (XOR)", symbol: "\u25C7\u2715", desc: 'Datenbasierte Verzweigung: genau EIN Ausgang wird gew\xE4hlt, basierend auf Bedingungen. Raute mit optionalem "X"-Marker.', cam: camRef("gateways-data-based-exclusive-gateways") },
                { types: ["InclusiveGateway"], name: "Inclusive Gateway (OR)", symbol: "\u25C7\u25CB", desc: "Datenbasiert: ein ODER mehrere Ausg\xE4nge werden gew\xE4hlt. Raute mit Kreis-Marker.", cam: camRef("gateways-data-based-inclusive-gateways") },
                { types: ["ParallelGateway"], name: "Parallel Gateway (AND)", symbol: "\u25C7+", desc: 'Alle ausgehenden Pfade werden gleichzeitig aktiviert. Beim Join: wartet auf alle eingehenden Pfade. Raute mit "+"-Marker.', cam: camRef("gateways-parallel-gateways") },
                { types: ["EventBasedGateway"], name: "Event-Based Gateway", symbol: "\u25C7\u2299", desc: "Verzweigung basiert auf Ereignis-Eintreten (welches Event zuerst eintritt, gewinnt). Raute mit F\xFCnfeck im doppelten Kreis.", cam: camRef("gateways-event-based-gateways") },
                { iconKey: "eventBasedStart", name: "Event-Based Gateway (starts process)", desc: "Steht am Anfang und startet den Prozess mit dem ersten eintretenden Ereignis. F\xFCnfeck im einfachen Kreis, kein Zulauf.", cam: camRef("gateways-event-based-gateways") },
                { iconKey: "eventBasedStartParallel", name: "Parallel Event-Based Gateway (starts process)", desc: "Startet den Prozess mit dem ersten Ereignis und wartet danach auf alle \xFCbrigen. Offenes Plus im einfachen Kreis, kein Zulauf.", cam: camRef("gateways-event-based-gateways") },
                { types: ["ComplexGateway"], name: "Complex Gateway", symbol: "\u25C7*", desc: 'Komplexe Synchronisation mit eigener Aktivierungs-Logik. Selten verwendet. Raute mit "*"-Marker.', cam: LINKS.camunda }
              ]
            },
            {
              category: "Data (Datenobjekte)",
              items: [
                { types: ["DataObjectReference", "DataObject"], name: "Data Object", symbol: "\u{1F5CE}", desc: "Repr\xE4sentiert Daten, die in/aus einer Aktivit\xE4t flie\xDFen. Eselsohr-Symbol. Hat oft mehrere Referenzen auf dasselbe Datenobjekt.", cam: LINKS.camunda },
                { iconKey: "dataObjectCollection", name: "Data Object Collection", desc: "Liste gleichartiger Datenobjekte, z. B. alle Positionen einer Bestellung. Marker: drei senkrechte Striche.", cam: LINKS.camunda },
                { types: ["DataStoreReference"], name: "Data Store", symbol: "\u{1F5C3}", desc: "Persistenter Datenspeicher (z.B. Datenbank). Zylinder-Symbol. Lebt l\xE4nger als der Prozess.", cam: LINKS.camunda },
                { types: ["DataInput"], name: "Data Input", symbol: "\u21D2\u{1F5CE}", desc: "Daten, die ein Prozess zum Start braucht. Dokument mit offenem Pfeil nach rechts.", cam: LINKS.camunda },
                { types: ["DataOutput"], name: "Data Output", symbol: "\u{1F5CE}\u21D2", desc: "Daten, die ein Prozess als Ergebnis liefert. Dokument mit gef\xFClltem Pfeil nach rechts.", cam: LINKS.camunda }
              ]
            },
            {
              category: "Flows (Verbindungen)",
              items: [
                { types: ["SequenceFlow"], name: "Sequence Flow", symbol: "\u27F6", desc: "Steuerflusspfeil zwischen Aktivit\xE4ten/Events/Gateways INNERHALB eines Pools. Durchgehender Pfeil mit gef\xFCllter Pfeilspitze.", cam: LINKS.camunda },
                { types: ["MessageFlow"], name: "Message Flow", symbol: "\u2933", desc: "Nachrichtenfluss ZWISCHEN Pools (zwischen Beteiligten). Gestrichelter Pfeil mit Kreis am Anfang, offener Pfeilspitze.", cam: LINKS.camunda },
                { types: ["Association"], name: "Association", symbol: "\u22EF", desc: "Verkn\xFCpft Artefakte/DataObjects mit Flow-Elementen. Gepunktete Linie, optional mit Pfeilspitze (f\xFCr Datenfluss).", cam: LINKS.camunda },
                { name: "Default Flow", iconKey: "defaultFlow", symbol: "\u27F6\u27CD", desc: "Standard-Sequenz-Flow bei XOR/OR-Gateway, wenn keine Bedingung zutrifft. Schr\xE4gstrich-Markierung am Anfang.", cam: LINKS.camunda },
                { name: "Conditional Flow", iconKey: "conditionalFlow", symbol: "\u27F6\u25C7", desc: "Sequenz-Flow mit Bedingung (Mini-Raute am Anfang). Nur ohne Gateway sinnvoll.", cam: LINKS.camunda }
              ]
            },
            {
              category: "Swimlanes (Verantwortlichkeiten)",
              items: [
                { types: ["Participant"], name: "Pool (Participant)", symbol: "\u25AD", desc: "Repr\xE4sentiert einen Beteiligten/Organisation. Beinhaltet einen Prozess. Kommunikation zwischen Pools nur via Message Flow.", cam: camRef("participants-pool") },
                { types: ["Lane"], name: "Lane", symbol: "\u25A4", desc: "Unterteilung innerhalb eines Pools (Rolle, Abteilung, System). Sequence Flows d\xFCrfen Lanes innerhalb des Pools queren.", cam: camRef("participants-lane") }
              ]
            },
            {
              category: "Konversationsdiagramm",
              items: [
                { types: ["Conversation"], name: "Conversation", desc: "Zusammengeh\xF6rige Nachrichten zwischen Teilnehmern. Sechseck.", cam: LINKS.omg, quelle: "OMG" },
                { types: ["SubConversation"], name: "Sub-Conversation", desc: "Fasst mehrere Konversationen zusammen. Sechseck mit Plus.", cam: LINKS.omg, quelle: "OMG" },
                { types: ["CallConversation"], name: "Call Conversation", desc: "Ruft eine wiederverwendbare Konversation auf. Sechseck mit dickem Rand; ruft sie eine Kollaboration auf, zus\xE4tzlich mit Plus.", cam: LINKS.omg, quelle: "OMG" },
                { types: ["ConversationLink"], name: "Conversation Link", desc: "Verbindet Teilnehmer und Konversation. D\xFCnne Doppellinie.", cam: LINKS.omg, quelle: "OMG" }
              ]
            },
            {
              category: "Choreographiediagramm",
              items: [
                { types: ["ChoreographyTask"], name: "Choreography Task", desc: "Ein Nachrichtenaustausch zwischen zwei Teilnehmern. Zwei B\xE4nder mit ihren Namen: Der Initiator ist wei\xDF, der Empf\xE4nger grau.", cam: LINKS.omg, quelle: "OMG" },
                { types: ["SubChoreography"], name: "Sub-Choreography", desc: "Fasst mehrere Choreographie-Aufgaben zusammen, auch mit mehr als zwei Teilnehmern. Mit Plus, wenn zugeklappt.", cam: LINKS.omg, quelle: "OMG" },
                { types: ["CallChoreography"], name: "Call Choreography", desc: "Ruft eine wiederverwendbare Choreographie auf. Dicker Rahmen.", cam: LINKS.omg, quelle: "OMG" }
              ]
            },
            {
              category: "Artifacts (Anmerkungen)",
              items: [
                { types: ["Group"], name: "Group", symbol: "\u25AD", desc: "Visuelle Gruppierung zusammengeh\xF6riger Elemente. Gestrichelter Rahmen mit Strichpunkt-Linie. Hat KEINE Auswirkung auf den Flow.", cam: LINKS.camunda },
                { types: ["TextAnnotation"], name: "Text Annotation", symbol: "[", desc: "Freitext-Kommentar im Diagramm. Eckige Klammer + Text. Wird per Association an Elemente geh\xE4ngt.", cam: LINKS.camunda }
              ]
            }
          ];
        }
        const CATALOG = bpmnKatalog();
        function getIcon(item) {
          if (!item) return "";
          if (item.iconKey && BPMN_ICONS[item.iconKey]) return BPMN_ICONS[item.iconKey];
          if (item.types && item.types[0]) {
            const k = item.types[0].replace(/^bpmn:/i, "");
            if (BPMN_ICONS[k]) return BPMN_ICONS[k];
            const k2 = k.charAt(0).toLowerCase() + k.slice(1);
            if (BPMN_ICONS[k2]) return BPMN_ICONS[k2];
          }
          return "";
        }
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
          const t = String(bpmnType).replace(/^bpmn:/i, "").toLowerCase();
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
          return it.iconKey || it.types && it.types[0] || null;
        }
        const EREIGNIS_ART = {
          messageeventdefinition: "message",
          timereventdefinition: "timer",
          signaleventdefinition: "signal",
          erroreventdefinition: "error",
          escalationeventdefinition: "escalation",
          conditionaleventdefinition: "conditional",
          linkeventdefinition: "link",
          compensateeventdefinition: "compensation",
          canceleventdefinition: "cancel",
          terminateeventdefinition: "terminate"
        };
        function ereignisArt(bo) {
          const defs = Array.isArray(bo.eventDefinitions) ? bo.eventDefinitions : [];
          if (!defs.length) return "none";
          if (defs.length > 1) return bo.parallelMultiple ? "parallel" : "multiple";
          return EREIGNIS_ART[String(defs[0] && defs[0].$type || "").replace(/^bpmn:/i, "").toLowerCase()] || "none";
        }
        function ereignisSpalte(t, element, bo) {
          if (t === "startevent") {
            const eltern = bo.$parent || element.parent && element.parent.businessObject || {};
            if (!eltern.triggeredByEvent) return "start";
            return bo.isInterrupting === false ? "espNon" : "esp";
          }
          if (t === "boundaryevent") return bo.cancelActivity === false ? "boundaryNon" : "boundary";
          if (t === "intermediatecatchevent") return ereignisArt(bo) === "none" ? "throw" : "catch";
          if (t === "intermediatethrowevent") return "throw";
          return t === "endevent" ? "end" : "";
        }
        function findItemForBpmnElement(element) {
          if (!element || !element.type) return null;
          const t = String(element.type).replace(/^bpmn:/i, "").toLowerCase();
          const bo = element.businessObject || {};
          if (t === "sequenceflow") {
            const src = element.source;
            const srcBo = src && src.businessObject;
            if (srcBo && srcBo.default && srcBo.default.id === bo.id) {
              return findItemByIconKey("defaultFlow");
            }
            if (bo.conditionExpression) {
              return findItemByIconKey("conditionalFlow");
            }
            return findItemForBpmnType(element.type);
          }
          const spalte = ereignisSpalte(t, element, bo);
          if (spalte) return { iconKey: "ev_" + ereignisArt(bo) + "_" + spalte };
          if (t === "subprocess" && bo.triggeredByEvent) return findItemByIconKey("eventSubProcess");
          if (t === "eventbasedgateway" && bo.instantiate) {
            return findItemByIconKey(bo.eventGatewayType === "Parallel" ? "eventBasedStartParallel" : "eventBasedStart");
          }
          if (t === "dataobjectreference" && bo.dataObjectRef && bo.dataObjectRef.isCollection) return findItemByIconKey("dataObjectCollection");
          return findItemForBpmnType(element.type);
        }
        function esc(s) {
          return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
        }
        function suchText(t) {
          return String(t || "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/\s+/g, " ");
        }
        function renderEreignisse() {
          const S = SYM.SPALTEN, out = [];
          out.push('<div class="qs-notation-cat qs-notation-ereignisse"><div class="qs-notation-cat-head">Ereignisse</div>');
          out.push('<div class="qs-notation-legende">' + SYM.LEGENDE.map((l) => `<span>${l.svg}${esc(l.text)}</span>`).join("") + "</div>");
          out.push('<table class="qs-notation-tab"><thead><tr class="g"><th rowspan="2" class="art">Art</th>');
          for (const g of ["Start", "Zwischen", "Ende"]) out.push(`<th colspan="${S.filter((s) => s.gruppe === g).length}" class="neu">${g}</th>`);
          out.push('</tr><tr class="s">' + S.map((s, i) => `<th data-spalte="${s.key}" class="${i === 0 || S[i - 1].gruppe !== s.gruppe ? "neu" : ""}"><span>${esc(s.kopf)}</span></th>`).join("") + "</tr></thead><tbody>");
          for (const z of SYM.ZEILEN) {
            const stellen = S.filter((s) => z.wo.includes(s.key)).map((s) => s.name).join(" ");
            out.push(`<tr class="qs-notation-zeile" data-art="${z.key}" data-search="${esc(suchText([z.de, z.en, z.desc, stellen, "Ereignis Event"].join(" ")))}">`);
            out.push(`<th class="art" title="${esc(z.desc)}"><div class="name" lang="de">${esc(z.de)}${z.de !== z.en ? ` <span class="en">${esc(z.en)}</span>` : ""}</div><div class="desc">${esc(z.desc)} <a href="${esc(camRef(z.cam))}" target="_blank" rel="noopener" title="Dieses Ereignis im Nachschlagewerk von Camunda \xF6ffnen">Camunda</a></div></th>`);
            S.forEach((s, i) => {
              const svg = SYM.ereignis(z.key, s.key);
              const neu = i === 0 || S[i - 1].gruppe !== s.gruppe ? " neu" : "";
              out.push(`<td class="qs-notation-ev${svg ? "" : " leer"}${neu}" data-item-key="ev_${z.key}_${s.key}" title="${esc(z.de + " \xB7 " + s.name + (svg ? "" : ": in BPMN nicht vorgesehen"))}">${svg ? `<span class="qs-notation-symbol">${svg}</span>` : ""}</td>`);
            });
            out.push("</tr>");
          }
          out.push('</tbody></table><div class="qs-notation-tabfuss">Leere Felder: in BPMN nicht vorgesehen.</div></div>');
          return out.join("");
        }
        function renderCatalog() {
          const NAME_DE = {
            "Task (generisch)": "Aufgabe",
            "User Task": "Benutzeraufgabe",
            "Service Task": "Service-Aufgabe",
            "Send Task": "Sendeaufgabe",
            "Receive Task": "Empfangsaufgabe",
            "Manual Task": "Manuelle Aufgabe",
            "Business Rule Task": "Gesch\xE4ftsregelaufgabe",
            "Script Task": "Skriptaufgabe",
            "SubProcess (eingebettet)": "Teilprozess (eingebettet)",
            "Transaction": "Transaktion",
            "Call Activity": "Aufrufaktivit\xE4t",
            "Exclusive Gateway (XOR)": "Exklusives Gateway",
            "Inclusive Gateway (OR)": "Inklusives Gateway",
            "Parallel Gateway (AND)": "Paralleles Gateway",
            "Event-Based Gateway": "Ereignisbasiertes Gateway",
            "Complex Gateway": "Komplexes Gateway",
            "Data Object": "Datenobjekt",
            "Data Store": "Datenspeicher",
            "Data Input": "Dateneingabe",
            "Data Output": "Datenausgabe",
            "Sequence Flow": "Sequenzfluss",
            "Message Flow": "Nachrichtenfluss",
            "Association": "Assoziation",
            "Default Flow": "Standardfluss",
            "Conditional Flow": "Bedingter Fluss",
            "Pool (Participant)": "Pool (Teilnehmer)",
            "Ad-hoc SubProcess": "Ad-hoc-Teilprozess",
            "Event SubProcess": "Ereignis-Teilprozess",
            "Loop": "Schleife",
            "Multi-Instance (sequential)": "Mehrfach, nacheinander",
            "Multi-Instance (parallel)": "Mehrfach, parallel",
            "Compensation Activity": "Ausgleichsaktivit\xE4t",
            "Event-Based Gateway (starts process)": "Ereignisbasiertes Gateway, startet den Prozess",
            "Parallel Event-Based Gateway (starts process)": "Paralleles ereignisbasiertes Gateway, startet den Prozess",
            "Data Object Collection": "Liste von Datenobjekten",
            "Conversation": "Konversation",
            "Sub-Conversation": "Teil-Konversation",
            "Call Conversation": "Aufruf-Konversation",
            "Conversation Link": "Konversationsverbindung",
            "Choreography Task": "Choreographie-Aufgabe",
            "Sub-Choreography": "Teil-Choreographie",
            "Call Choreography": "Aufruf-Choreographie",
            "Lane": "Lane",
            "Group": "Gruppe",
            "Text Annotation": "Textanmerkung"
          };
          const out = [];
          out.push('<div class="qs-notation-search"><input type="text" placeholder="Symbol suchen (deutsch oder englisch) \u2026" aria-label="Symbol suchen"><button type="button" class="qs-notation-x" title="Suche leeren" aria-label="Suche leeren" hidden>\u2715</button><span class="qs-notation-treffer" aria-live="polite"></span></div>');
          out.push(renderEreignisse());
          for (const cat of CATALOG) {
            out.push(`<div class="qs-notation-cat">`);
            out.push(`<div class="qs-notation-cat-head">${esc(cat.category)}</div>`);
            for (const it of cat.items) {
              const dataType = it.types && it.types[0] ? ` data-bpmn-type="${esc(it.types[0])}"` : "";
              const itemKey = it.iconKey || it.types && it.types[0] || "item-" + (it.name || "").replace(/\s+/g, "-").toLowerCase();
              const dataKey = ` data-item-key="${esc(itemKey)}"`;
              const such = suchText([NAME_DE[it.name], it.name, it.desc, cat.category, (it.types || []).join(" ")].join(" "));
              out.push(`<div class="qs-notation-item"${dataKey}${dataType} data-search="${esc(such)}">`);
              const iconHtml = getIcon(it);
              out.push(`<div class="qs-notation-symbol">${iconHtml || esc(it.symbol || "\xB7")}</div>`);
              out.push('<div class="qs-notation-info">');
              {
                const de = NAME_DE[it.name];
                out.push(de && de !== it.name ? `<div class="name">${esc(de)} <span class="en">${esc(it.name)}</span></div>` : `<div class="name">${esc(it.name)}</div>`);
              }
              out.push(`<div class="desc">${esc(it.desc)}</div>`);
              out.push("</div>");
              out.push('<div class="qs-notation-links">');
              if (it.cam) out.push(`<a href="${esc(it.cam)}" target="_blank" rel="noopener" title="${it.quelle ? "Norm der OMG \xF6ffnen" : "Dieses Symbol im Nachschlagewerk von Camunda \xF6ffnen"}">${esc(it.quelle || "Camunda")}</a>`);
              out.push("</div>");
              out.push("</div>");
            }
            out.push("</div>");
          }
          out.push('<div class="qs-notation-leer" hidden>Kein Symbol gefunden.</div>');
          out.push('<div class="qs-notation-toplinks">');
          out.push('<strong style="color:var(--qs-text-dim,#cbd5e1);">Weiterf\xFChrend:</strong>');
          out.push(`<a href="${esc(LINKS.omg)}" target="_blank" rel="noopener">OMG BPMN-Spec</a>`);
          out.push(`<a href="${esc(LINKS.poster)}" target="_blank" rel="noopener">BPMN-Poster (DE)</a>`);
          out.push(`<a href="${esc(LINKS.camunda)}" target="_blank" rel="noopener">Camunda Symbol Reference</a>`);
          out.push("</div>");
          return out.join("");
        }
        function attachBpmnNotation(viewer) {
          if (!viewer) return null;
          if (viewer.__qsBpmnNotation) return viewer.__qsBpmnNotation;
          ensureStyle();
          try {
            if (window.qsCommentMedia && window.qsCommentMedia.ensureStyles) window.qsCommentMedia.ensureStyles();
          } catch {
          }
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
            stateChangeTimer = setTimeout(() => {
              try {
                onStateChangeCb(getState());
              } catch {
              }
            }, 200);
          }
          function getState() {
            return {
              fullscreen: !!(panel && panel.classList.contains("qs-fullscreen"))
            };
          }
          function setState(s, opts) {
            if (!s || !panel) return;
            const silent = opts && opts.silent;
            if (silent) suppressStateEcho = true;
            try {
              if (typeof s.fullscreen === "boolean") panel.classList.toggle("qs-fullscreen", s.fullscreen);
            } finally {
              if (silent) suppressStateEcho = false;
            }
          }
          function sucheNeu() {
            const inp = panel && panel.querySelector(".qs-notation-search input");
            if (inp && inp.value.trim()) applySearch(inp.value);
          }
          function clearItemHighlight() {
            if (lastSelectedItem) {
              lastSelectedItem.classList.remove("qs-selected");
              panel && panel.querySelectorAll(".qs-spalte-an").forEach((x) => x.classList.remove("qs-spalte-an"));
              lastSelectedItem = null;
            }
          }
          function highlightByItem(item, scroll) {
            if (!panel) return;
            const body = panel.querySelector(".qs-notation-body");
            if (!body) return;
            clearItemHighlight();
            const key = itemKeyOf(item);
            if (!key) return;
            const sel = '[data-item-key="' + (window.CSS && CSS.escape ? CSS.escape(key) : key) + '"]';
            const el = body.querySelector(sel);
            if (!el) return;
            el.classList.add("qs-selected");
            lastSelectedItem = el;
            el.classList.remove("qs-notation-hidden");
            const zeile = el.closest(".qs-notation-zeile");
            if (zeile) {
              zeile.classList.remove("qs-notation-hidden");
              const kopf = body.querySelector(`th[data-spalte="${key.split("_").pop()}"]`);
              if (kopf) kopf.classList.add("qs-spalte-an");
            }
            const cat = el.closest(".qs-notation-cat");
            if (cat) cat.classList.remove("qs-notation-hidden");
            if (scroll) {
              try {
                el.scrollIntoView({ block: "center", behavior: "smooth" });
              } catch {
                try {
                  el.scrollIntoView();
                } catch {
                }
              }
            }
          }
          function applySearch(q) {
            if (!panel) return;
            const woerter = suchText(q).trim().split(" ").filter(Boolean);
            let n = 0;
            panel.querySelectorAll(".qs-notation-cat").forEach((cat) => {
              let da = false;
              cat.querySelectorAll(".qs-notation-item, .qs-notation-zeile").forEach((el) => {
                const hay = el.getAttribute("data-search") || "";
                const passt = woerter.every((w) => hay.indexOf(w) !== -1);
                if (passt) n++;
                const zeigen = passt || !!lastSelectedItem && el.contains(lastSelectedItem);
                el.classList.toggle("qs-notation-hidden", !zeigen);
                if (zeigen) da = true;
              });
              cat.classList.toggle("qs-notation-hidden", !da);
            });
            const leer = panel.querySelector(".qs-notation-leer");
            if (leer) leer.hidden = !(woerter.length && n === 0);
            const tr = panel.querySelector(".qs-notation-treffer");
            if (tr) tr.textContent = woerter.length ? n === 1 ? "1 Treffer" : n + " Treffer" : "";
            const x = panel.querySelector(".qs-notation-x");
            if (x) x.hidden = !woerter.length;
            return n;
          }
          function sucheVerdrahten(div) {
            const inp = div.querySelector(".qs-notation-search input");
            const x = div.querySelector(".qs-notation-x");
            if (!inp) return;
            const leeren = () => {
              inp.value = "";
              applySearch("");
              if (lastSelectedItem) {
                try {
                  lastSelectedItem.scrollIntoView({ block: "center" });
                } catch {
                }
              }
            };
            inp.addEventListener("input", () => {
              applySearch(inp.value);
              const body = div.querySelector(".qs-notation-body");
              if (body && inp.value.trim()) body.scrollTop = 0;
            });
            inp.addEventListener("keydown", (e) => {
              if (e.key === "Escape" && inp.value) {
                e.preventDefault();
                e.stopPropagation();
                leeren();
              }
            });
            if (x) x.addEventListener("click", () => {
              leeren();
              inp.focus();
            });
          }
          function installSelectionListener() {
            if (selectionListenerInstalled) return;
            try {
              const eb = viewer.get("eventBus", false);
              if (!eb) return;
              eb.on("selection.changed", (event) => {
                if (!panel) return;
                const sel = event && event.newSelection || [];
                if (sel.length === 0) {
                  clearItemHighlight();
                  sucheNeu();
                  return;
                }
                const item = findItemForBpmnElement(sel[0]);
                if (item) highlightByItem(item, true);
                sucheNeu();
              });
              selectionListenerInstalled = true;
            } catch {
            }
          }
          function buildPanel() {
            const div = document.createElement("div");
            div.className = "qs-cm-popup qs-cm-popup-pinned qs-notation-panel";
            div.innerHTML = `<div class="qs-cm-popup-header"><span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:600; color:var(--qs-text,#e6e8eb);"><span data-icon="book-open"></span>BPMN-Referenz</span><div class="qs-cm-popup-actions"><button class="qs-cm-popup-btn" data-act="fullscreen" title="Vollbild ein/aus"><span data-icon="maximize">\u26F6</span></button><button class="qs-cm-popup-btn" data-act="close" title="Schlie\xDFen"><span data-icon="x">\u2715</span></button></div></div><div class="qs-cm-popup-body-wrap"><div class="qs-notation-body">${renderCatalog()}</div></div>`;
            document.body.appendChild(div);
            div.style.left = "40px";
            div.style.top = "320px";
            try {
              window.qsCommentMedia && window.qsCommentMedia.insBild && window.qsCommentMedia.insBild(div);
            } catch {
            }
            try {
              window.qsCommentMedia && window.qsCommentMedia.bringToFront && window.qsCommentMedia.bringToFront(div);
            } catch {
            }
            div.addEventListener("mousedown", () => {
              try {
                window.qsCommentMedia && window.qsCommentMedia.bringToFront && window.qsCommentMedia.bringToFront(div);
              } catch {
              }
            }, true);
            const header = div.querySelector(".qs-cm-popup-header");
            let dragOff = null;
            header.addEventListener("mousedown", (e) => {
              if (e.target.closest("button")) return;
              const r = div.getBoundingClientRect();
              dragOff = { x: e.clientX - r.left, y: e.clientY - r.top };
              div.style.left = r.left + "px";
              div.style.top = r.top + "px";
              e.preventDefault();
            });
            function onMove(e) {
              if (!dragOff) return;
              div.style.left = e.clientX - dragOff.x + "px";
              div.style.top = e.clientY - dragOff.y + "px";
            }
            function onUp() {
              dragOff = null;
            }
            document.addEventListener("mousemove", onMove);
            document.addEventListener("mouseup", onUp);
            div.querySelector('[data-act="fullscreen"]').addEventListener("click", (e) => {
              e.stopPropagation();
              div.classList.toggle("qs-fullscreen");
              notifyStateChange();
            });
            div.querySelector('[data-act="close"]').addEventListener("click", closePanel);
            try {
              if (window.qsWindow && window.qsWindow.adopt) window.qsWindow.adopt(div, { id: "bpmn-referenz", closeBtn: div.querySelector('[data-act="close"]') });
            } catch {
            }
            div.tabIndex = -1;
            div.addEventListener("keydown", (e) => {
              if (e.key === "Escape") closePanel();
            });
            sucheVerdrahten(div);
            function destroy() {
              document.removeEventListener("mousemove", onMove);
              document.removeEventListener("mouseup", onUp);
              div.remove();
              panel = null;
            }
            div.__qsDestroy = destroy;
            return div;
          }
          function openPanel() {
            if (panel) {
              try {
                window.qsCommentMedia && window.qsCommentMedia.bringToFront && window.qsCommentMedia.bringToFront(panel);
              } catch {
              }
              return;
            }
            panel = buildPanel();
            installSelectionListener();
            try {
              const sel = viewer.get("selection", false);
              if (sel) {
                const cur = sel.get();
                if (cur && cur.length) {
                  const item = findItemForBpmnElement(cur[0]);
                  if (item) highlightByItem(item, true);
                }
              }
            } catch {
            }
          }
          function closePanel() {
            if (panel && panel.__qsDestroy) panel.__qsDestroy();
            panel = null;
            try {
              if (typeof onCloseCb === "function") onCloseCb();
            } catch {
            }
          }
          function refresh() {
          }
          function isPanelOpen() {
            return !!panel;
          }
          function setOnClose(fn) {
            onCloseCb = typeof fn === "function" ? fn : null;
          }
          function setOnStateChange(cb) {
            onStateChangeCb = typeof cb === "function" ? cb : null;
          }
          const api = { openPanel, closePanel, refresh, isPanelOpen, setOnClose, getState, setState, setOnStateChange };
          viewer.__qsBpmnNotation = api;
          return api;
        }
        window.attachBpmnNotation = attachBpmnNotation;
      })();
    }
  });

  // lib/qs-cm-analyse-wrap.js
  var require_qs_cm_analyse_wrap = __commonJS({
    "lib/qs-cm-analyse-wrap.js"() {
      "use strict";
      (function() {
        "use strict";
        const STYLE_ID = "qs-cm-analyse-style";
        const SECTIONS = sektionen();
        function sektionen() {
          return [
            {
              id: "modellieren",
              label: "Modellieren",
              grp: "structure",
              col: 1,
              pills: [
                "qs-cm-pill-tags",
                // Modell klassifizieren
                "qs-cm-pill-comments"
                // Dokumentation
              ]
            },
            {
              id: "pruefen",
              label: "Pr\xFCfen",
              grp: "neutral",
              col: 1,
              pills: [
                "qs-cm-pill-graphviz",
                // XML (Graph)
                "qs-cm-pill-xmli",
                // XML (Element)
                "qs-cm-pill-xmlfull"
                // XML (Gesamt)
              ]
            },
            {
              id: "ref",
              label: "Nachschlagen",
              grp: "neutral",
              col: 1,
              pills: [
                "qs-cm-pill-notation",
                // BPMN-Notation
                "qs-cm-pill-feel-ref",
                // FEEL
                "qs-cm-pill-dmn-ref"
                // DMN
              ]
            },
            {
              id: "file",
              label: "Datei",
              grp: "export",
              col: 1,
              pills: ["qs-cm-pill-tools"]
            },
            {
              id: "simulieren",
              label: "Simulieren",
              grp: "inspect",
              col: 2,
              pills: [
                "qs-cm-pill-simdisp",
                // SIM-Einstellungen (mit ihr wandern die Schalter darunter aus dem Menü)
                "qs-cm-pill-variables",
                // FEEL-Editor (ehem. SIM-Def)
                "qs-cm-pill-feel",
                // FEEL-Script (Auto-Eval-Toggle)
                "qs-cm-pill-dmn-pause",
                // DMN auswerten
                "qs-cm-pill-ask-inputs",
                // UserTask-Formular
                "qs-cm-pill-msg-inputs",
                // Nachrichten-Formular
                "qs-cm-pill-trail",
                // Pfadspur an/aus
                "qs-cm-pill-sim-follow"
                // Simulation folgt Ebenen
              ]
            },
            {
              id: "beobachten",
              label: "Beobachten",
              grp: "inspect",
              col: 2,
              pills: [
                "qs-cm-pill-layers",
                // Sicht-Cockpit
                "qs-cm-pill-watch",
                // FEEL-Viewer (ehem. SIM-Watch)
                "qs-cm-pill-dmn-viewer",
                // DMN-Viewer
                "qs-cm-pill-simdef-trace",
                // Definitionen im Verlauf
                "qs-cm-pill-sim-runs",
                // Simulationsläufe
                "qs-cm-pill-color"
                // Farb-Override
              ]
            },
            {
              id: "analysieren",
              label: "Analysieren",
              grp: "process",
              col: 2,
              pills: [
                "qs-cm-pill-kpi-edit",
                // KPI-Editor
                "qs-cm-pill-kpi"
                // KPI-Analyse
              ]
            },
            {
              id: "fenster",
              label: "Fenster",
              grp: "neutral",
              col: 2,
              pills: ["qs-cm-pill-closewins"]
            }
          ];
        }
        const GRP_COLORS = {
          inspect: "var(--qs-accent,#7dd3fc)",
          analysis: "var(--qs-accent,#7dd3fc)",
          // = Simulation (Amber/Orange waren nicht unterscheidbar)
          structure: "var(--qs-purple,#c084fc)",
          process: "var(--qs-orange,#fb923c)",
          export: "var(--qs-purple,#c084fc)",
          neutral: "var(--qs-text-mute,#8a909a)"
        };
        const SIM_SCHALTER = [
          "qs-cm-pill-feel",
          "qs-cm-pill-dmn-pause",
          "qs-cm-pill-ask-inputs",
          "qs-cm-pill-msg-inputs",
          "qs-cm-pill-trail",
          "qs-cm-pill-sim-follow"
        ];
        const CHK_PILLS = /* @__PURE__ */ new Set([
          "qs-cm-pill-trail",
          // Pfadspur an/aus
          "qs-cm-pill-feel",
          // FEEL-Auto-Eval an/aus
          "qs-cm-pill-ask-inputs",
          // UserTask-Formular an/aus
          "qs-cm-pill-msg-inputs",
          // Nachrichten-Formular an/aus
          "qs-cm-pill-dmn-pause",
          // DMN auswerten (Pause) an/aus
          "qs-cm-pill-sim-follow",
          // Sim folgt Ebenen an/aus
          "qs-cm-pill-color"
          // Farb-Override an/aus
        ]);
        function ensureStyles() {
          if (document.getElementById(STYLE_ID)) return;
          const s = document.createElement("style");
          s.id = STYLE_ID;
          s.textContent = `
            .qs-cm-analyse-wrap { position: relative; display: inline-block; }
            .qs-cm-analyse-wrap .qs-cm-pill-analyse .qs-cm-pill-caret {
                font-size: 0.7rem; margin-left: 2px; opacity: 0.7;
            }
            /* Pfadspur-Zustand am SYNIXX-Trigger:
               orange = Pfade werden dargestellt, neutral = aus. */
            /* Im Camunda Modeler mit Tokenspur (Knopfreihe links) bleibt der Knopf blau: die Pfadspur hat dort ihren eigenen Schalter in der Simulationsleiste. */
            .qs-cm-pills:not(.qs-cm-pills-links) .qs-cm-analyse-wrap[data-trail-on="true"] > .qs-cm-pill-analyse {
                background: #f59e0b !important; border-color: #d97706 !important;
                color: #1a1d22 !important;
            }
            .qs-cm-analyse-wrap[data-any-pressed="true"] > .qs-cm-pill-analyse {
                border-color: #60a5fa; color: #93c5fd;
            }
            .qs-cm-analyse-menu {
                position: absolute; top: 100%; right: 0;
                margin-top: 4px; display: none;
                /* Ueber Sticky-Tool-Windows (Watch=9998) bleiben, unter
                   Toasts (9999) und Modals (10000+). */
                z-index: 9995; min-width: 260px;
                background: var(--qs-panel,#1a1d22); border: 1px solid var(--qs-border,#444);
                border-radius: 8px; padding: 6px;
                box-shadow: 0 20px 44px -18px var(--qs-shadow,rgba(0,0,0,0.65));
            }
            /* Click-gesteuertes Open/Close: data-open=true zeigt das Menue.
               Offen = zwei Spalten, in denen die Zonen-Boxen GESTAPELT liegen
               (wie v2-Studio: umrandete Bereiche mit farbiger \xDCberschrift,
               direkt untereinander). Spalte per .qs-col2-Tag. */
            .qs-cm-analyse-wrap[data-open="true"] .qs-cm-analyse-menu {
                display: block;
                width: max-content;
                max-width: 92vw;
            }
            .qs-cm-analyse-cols { display: flex; gap: 10px; align-items: flex-start; }
            /* Synixx-Zeichen am Knopf und Fu\xDFzeile mit Verweis auf die Webseite (nur im Camunda Modeler) */
            .qs-cm-logo { flex: 0 0 auto; display: block; }
            .qs-cm-analyse-fuss {
                display: flex; align-items: center; gap: 8px;
                margin-top: 8px; padding: 8px 8px 4px;
                border-top: 1px solid var(--qs-border-soft,#2d3138);
                font-size: 0.78rem; color: var(--qs-text-dim,#cbd5e1);
            }
            .qs-cm-analyse-fuss b { font-weight: 700; color: var(--qs-text,#fff); }
            .qs-cm-analyse-fuss a {
                margin-left: auto; color: var(--qs-accent-strong,#2563eb);
                text-decoration: none; font-weight: 600;
            }
            .qs-cm-analyse-fuss a:hover, .qs-cm-analyse-fuss a:focus-visible { text-decoration: underline; }
            .qs-cm-analyse-col {
                display: flex; flex-direction: column; gap: 8px;
                min-width: 210px;
            }
            .qs-cm-analyse-wrap[data-open="true"] > .qs-cm-pill-analyse {
                background: rgba(96,165,250,0.18); color: #93c5fd; border-color: #60a5fa;
            }
            /* Pillen innerhalb des Menues wie Listeneintr\xE4ge rendern */
            .qs-cm-analyse-menu .qs-cm-pill {
                display: flex; width: 100%; height: auto;
                padding: 7px 10px; border: none; background: transparent;
                color: var(--qs-text-dim,#cbd5e1); font-size: 0.82rem;
                border-radius: 4px; justify-content: flex-start;
                gap: 8px;
            }
            .qs-cm-analyse-menu .qs-cm-pill:hover {
                background: var(--qs-panel-2,rgba(255,255,255,0.05)); color: var(--qs-text,#fff);
                border-color: transparent;
            }
            /* Status-Marker analog v2-Studio (keine gro\xDFe Farbfl\xE4che mehr):
               feste Status-Spalte links via ::before \u2192 nichts springt.
                 \xB7 .qs-cm-chk (echter An/Aus-Schalter, aria-pressed=true) \u2192 \u2713
                 \xB7 aria-pressed=true OHNE .qs-cm-chk (Fenster offen)       \u2192 \u25CF
                 \xB7 Aktionen (kein aria-pressed) \u2192 leer, aber gleiche Breite.
               Semantik jetzt eindeutig; die blaue FL\xC4CHE entf\xE4llt (l\xF6st auch
               das Kontrastproblem mittelblau-auf-hellblau). */
            .qs-cm-analyse-menu .qs-cm-pill::before {
                content: "";
                flex: 0 0 auto;
                width: 14px;
                margin-right: 2px;
                text-align: center;
                font-size: 0.8em;
                color: var(--qs-accent,#60a5fa);
            }
            .qs-cm-analyse-menu .qs-cm-pill.qs-cm-chk[aria-pressed="true"]::before { content: "\u2713"; }
            .qs-cm-analyse-menu .qs-cm-pill[aria-pressed="true"]:not(.qs-cm-chk)::before { content: "\u25CF"; font-size: 0.6em; }
            /* aktive Eintr\xE4ge nur dezent in Akzentfarbe, KEINE Fl\xE4chen-Hinterlegung */
            .qs-cm-analyse-menu .qs-cm-pill[aria-pressed="true"] {
                background: transparent; color: var(--qs-accent-strong,#2563eb);
                border-color: transparent; font-weight: 600;
            }
            .qs-cm-analyse-sep {
                height: 1px; background: var(--qs-border-soft,#2d3138); margin: 4px 6px;
            }
            /* Zonen-Box: umrandeter Bereich je Sektion (v2-Studio-Look). Die
               Rahmenfarbe zieht dezent die Gruppen-Farbe (--qs-sec-grp, per JS
               gesetzt) \u2192 farbige Zuordnung ohne laute Fl\xE4chen. */
            .qs-cm-analyse-section {
                border: 1px solid var(--qs-border-soft,#2d3138);
                border-radius: 8px;
                padding: 2px 4px 4px;
                background: var(--qs-panel-2,rgba(255,255,255,0.02));
            }
            .qs-cm-analyse-section-label {
                font-size: 0.68rem;
                text-transform: uppercase;
                letter-spacing: 0.06em;
                /* farbige \xDCberschrift je Gruppe (v2-Studio) */
                color: var(--qs-sec-grp, var(--qs-text-mute,#6b7280));
                padding: 6px 6px 4px;
                font-weight: 700;
                display: flex;
                align-items: center;
                gap: 6px;
                cursor: pointer;
                user-select: none;
                border-radius: 4px;
            }
            .qs-cm-analyse-section-label:hover {
                background: var(--qs-panel-3,rgba(255,255,255,0.04));
            }
            .qs-cm-analyse-section-caret {
                font-size: 0.6rem;
                opacity: 0.7;
                display: inline-block;
                width: 9px;
                text-align: center;
            }
            /* Eingeklappte Sektion: alles ausser dem Label verbergen. */
            .qs-cm-analyse-section[data-collapsed="true"] {
                padding-bottom: 2px;
            }
            .qs-cm-analyse-section[data-collapsed="true"] > *:not(.qs-cm-analyse-section-label) {
                display: none !important;
            }
            /* Trail-Color-Popup soll aus dem Menue ausragen */
            .qs-cm-analyse-menu { overflow: visible; }
        `;
          document.head.appendChild(s);
        }
        const COLLAPSE_LS = "qs-cm-werkzeuge-collapsed";
        function _qsLoadCollapsed() {
          try {
            return JSON.parse(localStorage.getItem(COLLAPSE_LS) || "{}") || {};
          } catch {
            return {};
          }
        }
        function _qsSaveCollapsed(state) {
          try {
            localStorage.setItem(COLLAPSE_LS, JSON.stringify(state || {}));
          } catch {
          }
        }
        const SYNIXX_URL = "https://www.synixx.de";
        let _logoNr = 0;
        function logoSvg(px) {
          const id = "qs-cm-logo-m" + ++_logoNr;
          return '<svg class="qs-cm-logo" width="' + px + '" height="' + px + '" viewBox="0 0 64 64" aria-hidden="true"><defs><mask id="' + id + '"><rect width="64" height="64" fill="white"/><circle cx="44" cy="32" r="14" fill="black"/></mask></defs><rect x="6" y="15" width="38" height="34" rx="9" fill="none" stroke="currentColor" stroke-width="6" mask="url(#' + id + ')"/><circle cx="44" cy="32" r="9.5" style="fill: var(--qs-logo-green, #16a34a)"/></svg>';
        }
        function ensureWrap(bar) {
          let wrap = bar.querySelector(":scope > .qs-cm-analyse-wrap");
          if (wrap) return wrap;
          wrap = document.createElement("div");
          wrap.className = "qs-cm-analyse-wrap";
          const collapsed = _qsLoadCollapsed();
          const secHtml = (sec) => {
            const isCol = !!collapsed[sec.id];
            const grpColor = GRP_COLORS[sec.grp] || "";
            const grpStyle = grpColor ? ' style="--qs-sec-grp:' + grpColor + ';"' : "";
            return '<div class="qs-cm-analyse-section" data-section="' + sec.id + '" data-collapsed="' + (isCol ? "true" : "false") + '"' + grpStyle + '><div class="qs-cm-analyse-section-label" data-toggle-section="' + sec.id + '"><span class="qs-cm-analyse-section-caret">' + (isCol ? "\u25B8" : "\u25BE") + "</span>" + sec.label + '</div><div class="qs-cm-analyse-group" data-group="' + sec.id + '"></div></div>';
          };
          const col1 = SECTIONS.filter((s) => (s.col || 1) === 1).map(secHtml).join("");
          const col2 = SECTIONS.filter((s) => s.col === 2).map(secHtml).join("");
          const imModeler = Array.isArray(
            /** @type {any} */
            window.plugins
          );
          wrap.innerHTML = '<button type="button" class="qs-cm-pill qs-cm-pill-analyse" title="Synixx-Werkzeuge \u2014 orange = Pfadspur wird dargestellt"><span class="qs-cm-pill-icon">' + (imModeler ? logoSvg(16) : '<span data-icon="sliders-vertical"></span>') + '</span><span class="qs-cm-pill-label">Synixx</span><span class="qs-cm-pill-caret">\u25BE</span></button><div class="qs-cm-analyse-menu" role="menu"><div class="qs-cm-analyse-cols"><div class="qs-cm-analyse-col">' + col1 + '</div><div class="qs-cm-analyse-col">' + col2 + "</div></div>" + (imModeler ? '<div class="qs-cm-analyse-fuss">' + logoSvg(18) + '<span><b>Synixx</b> \xB7 Living BPMN</span><a href="' + SYNIXX_URL + '" target="_blank" rel="noopener" title="Webseite von Synixx im Browser \xF6ffnen">www.synixx.de</a></div>' : "") + "</div>";
          bar.appendChild(wrap);
          try {
            const trail = wrap.querySelector(".qs-cm-pill-trail") || document.querySelector(".qs-cm-pill-trail");
            const spiegel = () => {
              const t = wrap.querySelector(".qs-cm-pill-trail") || document.querySelector(".qs-cm-pill-trail");
              wrap.setAttribute("data-trail-on", t && t.getAttribute("aria-pressed") === "true" ? "true" : "false");
            };
            spiegel();
            if (trail && !trail.__qsTrailSpiegel) {
              trail.__qsTrailSpiegel = true;
              new MutationObserver(spiegel).observe(trail, { attributes: true, attributeFilter: ["aria-pressed"] });
            }
          } catch {
          }
          const menu = wrap.querySelector(".qs-cm-analyse-menu");
          if (menu) {
            let _qsHidePeek = function() {
              if (_peekEl) {
                _peekEl.remove();
                _peekEl = null;
              }
            }, _qsScheduleHidePeek = function() {
              clearTimeout(_peekHideT);
              _peekHideT = setTimeout(_qsHidePeek, 180);
            }, _qsShowPeek = function(label, section) {
              _qsHidePeek();
              const group = section.querySelector(".qs-cm-analyse-group");
              if (!group) return;
              const fly = document.createElement("div");
              fly.className = "qs-cm-analyse-peek";
              fly.style.cssText = "position:fixed; z-index:11000; background:var(--qs-panel,#1a1d22); border:1px solid var(--qs-border,#444); border-radius:10px; box-shadow:0 10px 40px rgba(0,0,0,.5); padding:6px; display:flex; flex-direction:column; gap:2px; min-width:200px; max-width:340px; max-height:70vh; overflow:auto;";
              const t = document.createElement("div");
              t.textContent = (label.textContent || "").replace(/^[▸▾]\s*/, "").trim();
              t.style.cssText = "font-size:10px; text-transform:uppercase; letter-spacing:.05em; color:#6b7280; padding:4px 8px 6px;";
              fly.appendChild(t);
              let n = (
                /** @type {any} */
                0
              );
              Array.from(group.children).forEach((orig) => {
                const clone = orig.cloneNode(true);
                clone.removeAttribute("id");
                clone.style.display = "";
                clone.addEventListener("click", (e) => {
                  e.stopPropagation();
                  _qsHidePeek();
                  try {
                    orig.click();
                  } catch {
                  }
                });
                fly.appendChild(clone);
                n++;
              });
              if (!n) return;
              document.body.appendChild(fly);
              const r = label.getBoundingClientRect();
              const fr = fly.getBoundingClientRect();
              let left = r.right + 6, top = r.top;
              if (left + fr.width > window.innerWidth - 8) left = Math.max(8, r.left - fr.width - 6);
              if (top + fr.height > window.innerHeight - 8) top = Math.max(8, window.innerHeight - fr.height - 8);
              fly.style.left = left + "px";
              fly.style.top = top + "px";
              fly.addEventListener("mouseenter", () => clearTimeout(_peekHideT));
              fly.addEventListener("mouseleave", _qsScheduleHidePeek);
              _peekEl = fly;
            };
            menu.addEventListener("click", (e) => {
              const label = e.target.closest && e.target.closest(".qs-cm-analyse-section-label");
              if (!label || !menu.contains(label)) return;
              const section = label.parentElement;
              const id = section && section.dataset.section;
              if (!id) return;
              e.stopPropagation();
              const wasCol = section.getAttribute("data-collapsed") === "true";
              const next = !wasCol;
              section.setAttribute("data-collapsed", next ? "true" : "false");
              const caret = label.querySelector(".qs-cm-analyse-section-caret");
              if (caret) caret.textContent = next ? "\u25B8" : "\u25BE";
              const st = _qsLoadCollapsed();
              st[id] = next;
              _qsSaveCollapsed(st);
              _qsHidePeek();
            });
            let _peekShowT = (
              /** @type {any} */
              null
            ), _peekHideT = (
              /** @type {any} */
              null
            ), _peekEl = (
              /** @type {any} */
              null
            );
            menu.addEventListener("mouseover", (e) => {
              const label = e.target.closest && e.target.closest(".qs-cm-analyse-section-label");
              if (!label || !menu.contains(label)) return;
              const section = label.parentElement;
              clearTimeout(_peekShowT);
              if (!section || section.getAttribute("data-collapsed") !== "true") return;
              _peekShowT = setTimeout(() => {
                if (section.getAttribute("data-collapsed") === "true") _qsShowPeek(label, section);
              }, 500);
            });
            menu.addEventListener("mouseout", (e) => {
              const label = e.target.closest && e.target.closest(".qs-cm-analyse-section-label");
              if (label) {
                clearTimeout(_peekShowT);
                _qsScheduleHidePeek();
              }
            });
          }
          const obs = new MutationObserver(() => {
            const any = wrap.querySelectorAll('.qs-cm-pill[aria-pressed="true"]').length > 0;
            wrap.setAttribute("data-any-pressed", any ? "true" : "false");
          });
          obs.observe(wrap, { subtree: true, attributes: true, attributeFilter: ["aria-pressed"] });
          const trigger = wrap.querySelector(".qs-cm-pill-analyse");
          if (trigger) {
            trigger.addEventListener("click", (e) => {
              e.stopPropagation();
              const isOpen = wrap.getAttribute("data-open") === "true";
              wrap.setAttribute("data-open", isOpen ? "false" : "true");
            });
          }
          document.addEventListener("mousedown", (e) => {
            if (wrap.getAttribute("data-open") !== "true") return;
            if (wrap.contains(e.target)) return;
            wrap.setAttribute("data-open", "false");
          }, true);
          document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && wrap.getAttribute("data-open") === "true") {
              wrap.setAttribute("data-open", "false");
            }
          });
          return wrap;
        }
        function _qsFindPillUnit(bar, cls) {
          const pill = bar.querySelector("." + cls);
          if (!pill) return null;
          let unit = pill;
          while (unit.parentElement && unit.parentElement !== bar) {
            unit = unit.parentElement;
          }
          return unit.parentElement === bar ? unit : null;
        }
        function autoArrange() {
          ensureStyles();
          const bars = document.querySelectorAll(".qs-cm-pills");
          bars.forEach((bar) => {
            const moves = [];
            SECTIONS.forEach((sec) => {
              sec.pills.forEach((cls) => {
                const p = _qsFindPillUnit(bar, cls);
                if (p && !p.classList.contains("qs-cm-analyse-wrap")) {
                  moves.push({ pill: p, group: sec.id, cls });
                }
              });
            });
            if (moves.length === 0 && !bar.querySelector(":scope > .qs-cm-analyse-wrap")) return;
            const wrap = ensureWrap(bar);
            moves.forEach(({ pill, group, cls }) => {
              const target = wrap.querySelector('.qs-cm-analyse-group[data-group="' + group + '"]');
              if (target) target.appendChild(pill);
              if (cls && CHK_PILLS.has(cls)) {
                const btn = pill.classList.contains("qs-cm-pill") ? pill : pill.querySelector(".qs-cm-pill");
                if (btn) btn.classList.add("qs-cm-chk");
              }
            });
            if (wrap.querySelector(".qs-cm-pill-simdisp")) {
              let vb = wrap.querySelector(":scope > .qs-cm-analyse-verborgen");
              if (!vb) {
                vb = document.createElement("div");
                vb.className = "qs-cm-analyse-verborgen";
                vb.style.display = "none";
                wrap.appendChild(vb);
              }
              SIM_SCHALTER.forEach((cls) => {
                let u = wrap.querySelector(".qs-cm-analyse-group ." + cls);
                while (u && u.parentElement && !u.parentElement.classList.contains("qs-cm-analyse-group")) u = u.parentElement;
                if (u) vb.appendChild(u);
              });
            }
            const zeigt = (el) => {
              const btn = el.classList.contains("qs-cm-pill") ? el : el.querySelector(".qs-cm-pill") || el;
              return getComputedStyle(btn).display !== "none";
            };
            let irgendwas = false;
            wrap.querySelectorAll(".qs-cm-analyse-section").forEach((sec) => {
              const grp = sec.querySelector(".qs-cm-analyse-group");
              const da = !!grp && Array.from(grp.children).some(zeigt);
              sec.style.display = da ? "" : "none";
              if (da) irgendwas = true;
            });
            wrap.style.display = irgendwas ? "" : "none";
            if (bar.lastElementChild !== wrap) bar.appendChild(wrap);
          });
        }
        function watchBar(bar) {
          if (!bar || bar.__qsAnalyseWatched || typeof MutationObserver === "undefined") return;
          bar.__qsAnalyseWatched = true;
          const obs = new MutationObserver(() => autoArrange());
          obs.observe(bar, { childList: true });
        }
        function watch() {
          document.querySelectorAll(".qs-cm-pills").forEach(watchBar);
        }
        function init() {
          autoArrange();
          watch();
        }
        setTimeout(init, 50);
        setTimeout(init, 250);
        setTimeout(init, 800);
        setTimeout(init, 1500);
        setTimeout(init, 3e3);
        let pendingTimer = (
          /** @type {any} */
          null
        );
        function scheduleInit() {
          if (pendingTimer) return;
          pendingTimer = setTimeout(() => {
            pendingTimer = null;
            try {
              init();
            } catch {
            }
          }, 80);
        }
        if (typeof MutationObserver !== "undefined" && document.body && !window.__qsCmAnalyseBodyObsInstalled) {
          window.__qsCmAnalyseBodyObsInstalled = true;
          const bodyObs = new MutationObserver((mutations) => {
            for (const m of mutations) {
              if (!m.addedNodes || m.addedNodes.length === 0) continue;
              for (
                const n of
                /** @type {any} */
                m.addedNodes
              ) {
                if (n.nodeType !== 1) continue;
                if (n.classList && n.classList.contains("qs-cm-pills")) {
                  scheduleInit();
                  return;
                }
                if (n.querySelector && n.querySelector(".qs-cm-pills, .qs-cm-pill")) {
                  scheduleInit();
                  return;
                }
              }
            }
          });
          bodyObs.observe(document.body, { childList: true, subtree: true });
        } else if (document.readyState === "loading") {
          document.addEventListener("DOMContentLoaded", () => setTimeout(init, 50));
        }
        function qsCmGetOrCreateToolbar(canvas) {
          const cont = canvas.getContainer && canvas.getContainer();
          if (!cont) return null;
          try {
            const pos = window.getComputedStyle(cont).position;
            if (pos === "static" || !pos) cont.style.position = "relative";
          } catch {
          }
          let bar = cont.querySelector(":scope > .qs-cm-pills");
          if (!bar) {
            bar = document.createElement("div");
            bar.className = "qs-cm-pills";
            cont.appendChild(bar);
          }
          watchBar(bar);
          return bar;
        }
        if (typeof window !== "undefined") window.qsCmGetOrCreateToolbar = qsCmGetOrCreateToolbar;
        if (typeof window !== "undefined") window.qsCmArrangeAnalyse = autoArrange;
      })();
    }
  });

  // lib/qs-cm-plugins.js
  var require_qs_cm_plugins = __commonJS({
    "lib/qs-cm-plugins.js"(exports, module) {
      "use strict";
      (function() {
        "use strict";
        const PLUGINS = [
          {
            id: "tokenspur",
            ordner: "tokenspur",
            oeffnen: { label: "Synixx-Men\xFC \xF6ffnen", pill: "qs-cm-pill-analyse" },
            taste: "T",
            pills: [
              "qs-cm-pill-tags",
              "qs-cm-pill-tools",
              "qs-cm-pill-variables",
              "qs-cm-pill-feel",
              "qs-cm-pill-dmn-pause",
              "qs-cm-pill-ask-inputs",
              "qs-cm-pill-msg-inputs",
              "qs-cm-pill-trail",
              "qs-cm-pill-sim-follow",
              "qs-cm-pill-layers",
              "qs-cm-pill-watch",
              "qs-cm-pill-dmn-viewer",
              "qs-cm-pill-simdef-trace",
              "qs-cm-pill-sim-runs",
              "qs-cm-pill-color",
              "qs-cm-pill-kpi",
              "qs-cm-pill-simdisp",
              "qs-cm-pill-kpi-edit",
              "qs-cm-pill-closewins"
            ],
            extra: [".qs-filterbar", ".djs-context-pad .entry.qs-cm-cp", ".bts-entry.qs-sim-tog"]
          },
          {
            id: "kommentar",
            ordner: "kommentar",
            oeffnen: { label: "Dokumentation anzeigen", pill: "qs-cm-pill-comments" },
            taste: "K",
            pills: ["qs-cm-pill-comments"],
            extra: [".qs-comment-dot"]
          },
          { id: "bpmn-graphviz", ordner: "bpmn-graphviz", oeffnen: { label: "XML (Graph) \xF6ffnen", pill: "qs-cm-pill-graphviz" }, taste: "G", pills: ["qs-cm-pill-graphviz"] },
          {
            id: "xml-inspector",
            ordner: "xml-inspector",
            oeffnen: { label: "XML (Element) anzeigen", pill: "qs-cm-pill-xmli" },
            taste: "X",
            pills: ["qs-cm-pill-xmli"],
            extra: [".qs-xmli-dot"]
          },
          { id: "xml-full", ordner: "xml-full", oeffnen: { label: "XML (Gesamt) \xF6ffnen", pill: "qs-cm-pill-xmlfull" }, taste: "M", pills: ["qs-cm-pill-xmlfull"] },
          { id: "notation", ordner: "notation", oeffnen: { label: "BPMN-Referenz \xF6ffnen", pill: "qs-cm-pill-notation" }, taste: "B", pills: ["qs-cm-pill-notation"] },
          { id: "feel-reference", ordner: "feel-reference", oeffnen: { label: "FEEL-Referenz \xF6ffnen", pill: "qs-cm-pill-feel-ref" }, taste: "F", pills: ["qs-cm-pill-feel-ref"] },
          { id: "dmn-reference", ordner: "dmn-reference", oeffnen: { label: "DMN-Referenz \xF6ffnen", pill: "qs-cm-pill-dmn-ref" }, taste: "D", pills: ["qs-cm-pill-dmn-ref"] },
          { id: "dmn-tester", ordner: "dmn-tester", oeffnen: { label: "Tabellentest \xF6ffnen (in einer DMN-Datei)", pill: "qs-dmn-pill" }, pills: ["qs-dmn-pill"] }
        ];
        const AUS_SCHLUESSEL = "synixx-plugins-aus";
        if (typeof module !== "undefined" && module.exports) module.exports = { PLUGINS, AUS_SCHLUESSEL };
        if (typeof document === "undefined") return;
        function pluginsAus() {
          try {
            const l = JSON.parse(localStorage.getItem(AUS_SCHLUESSEL) || "[]");
            return Array.isArray(l) ? l.map(String) : [];
          } catch {
            return [];
          }
        }
        function pluginAn(id) {
          return pluginsAus().indexOf(id) < 0;
        }
        function schalterAnwenden() {
          const aus = pluginsAus().filter((id) => PLUGINS.some((p) => p.id === id));
          document.documentElement.setAttribute("data-synixx-aus", aus.join(" "));
          if (!document.getElementById("qs-cm-plugins-schalter")) {
            const st = document.createElement("style");
            st.id = "qs-cm-plugins-schalter";
            st.textContent = PLUGINS.map((p) => p.pills.map((c) => "." + c).concat(p.extra || []).map((sel) => 'html[data-synixx-aus~="' + p.id + '"] ' + sel).join(",\n") + " { display: none !important; }").join("\n");
            document.head.appendChild(st);
          }
          try {
            if (window.qsCmArrangeAnalyse) window.qsCmArrangeAnalyse();
          } catch {
          }
        }
        function oeffne(pillKlasse) {
          const sichtbar = (el2) => {
            const bar = el2.closest(".qs-cm-pills, .qs-dmn-pills");
            return !!(bar && bar.offsetParent !== null);
          };
          const el = Array.from(document.querySelectorAll("." + pillKlasse)).find(sichtbar);
          if (!el) return false;
          const plugin = PLUGINS.find((p) => p.oeffnen && p.oeffnen.pill === pillKlasse);
          if (plugin && !pluginAn(plugin.id)) return false;
          el.click();
          return true;
        }
        if (!window.__qsCmSchalter) {
          window.__qsCmSchalter = true;
          window.addEventListener("synixx-plugins", schalterAnwenden);
          window.addEventListener("keydown", (ev) => {
            if (!ev.altKey || !ev.shiftKey) return;
            const p = PLUGINS.find((x) => x.taste && ev.code === "Key" + x.taste);
            if (p && !pluginAn(p.id)) ev.stopImmediatePropagation();
          }, true);
          if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", schalterAnwenden);
          else setTimeout(schalterAnwenden, 0);
        }
        window.qsCmPlugins = { liste: PLUGINS, an: pluginAn, anwenden: schalterAnwenden, oeffne };
      })();
    }
  });

  // node_modules/camunda-modeler-plugin-helpers/index.js
  var camunda_modeler_plugin_helpers_exports = {};
  __export(camunda_modeler_plugin_helpers_exports, {
    getModelerDirectory: () => getModelerDirectory,
    getPluginsDirectory: () => getPluginsDirectory,
    registerBpmnJSModdleExtension: () => registerBpmnJSModdleExtension,
    registerBpmnJSPlugin: () => registerBpmnJSPlugin,
    registerClientExtension: () => registerClientExtension,
    registerClientPlugin: () => registerClientPlugin,
    registerCloudBpmnJSModdleExtension: () => registerCloudBpmnJSModdleExtension,
    registerCloudBpmnJSPlugin: () => registerCloudBpmnJSPlugin,
    registerCloudDmnJSModdleExtension: () => registerCloudDmnJSModdleExtension,
    registerCloudDmnJSPlugin: () => registerCloudDmnJSPlugin,
    registerCloudFormJSPlugin: () => registerCloudFormJSPlugin,
    registerDmnJSModdleExtension: () => registerDmnJSModdleExtension,
    registerDmnJSPlugin: () => registerDmnJSPlugin,
    registerFormJSPlugin: () => registerFormJSPlugin,
    registerPlatformBpmnJSModdleExtension: () => registerPlatformBpmnJSModdleExtension,
    registerPlatformBpmnJSPlugin: () => registerPlatformBpmnJSPlugin,
    registerPlatformDmnJSModdleExtension: () => registerPlatformDmnJSModdleExtension,
    registerPlatformDmnJSPlugin: () => registerPlatformDmnJSPlugin,
    registerPlatformFormJSPlugin: () => registerPlatformFormJSPlugin
  });
  function registerClientPlugin(plugin, type) {
    var plugins = window.plugins || [];
    window.plugins = plugins;
    if (!plugin) {
      throw new Error("plugin not specified");
    }
    if (!type) {
      throw new Error("type not specified");
    }
    plugins.push({
      plugin,
      type
    });
  }
  function registerClientExtension(component) {
    registerClientPlugin(component, "client");
  }
  function registerBpmnJSPlugin(module) {
    registerClientPlugin(module, "bpmn.modeler.additionalModules");
  }
  function registerPlatformBpmnJSPlugin(module) {
    registerClientPlugin(module, "bpmn.platform.modeler.additionalModules");
  }
  function registerCloudBpmnJSPlugin(module) {
    registerClientPlugin(module, "bpmn.cloud.modeler.additionalModules");
  }
  function registerBpmnJSModdleExtension(descriptor) {
    registerClientPlugin(descriptor, "bpmn.modeler.moddleExtension");
  }
  function registerPlatformBpmnJSModdleExtension(descriptor) {
    registerClientPlugin(descriptor, "bpmn.platform.modeler.moddleExtension");
  }
  function registerCloudBpmnJSModdleExtension(descriptor) {
    registerClientPlugin(descriptor, "bpmn.cloud.modeler.moddleExtension");
  }
  function registerDmnJSModdleExtension(descriptor) {
    registerClientPlugin(descriptor, "dmn.modeler.moddleExtension");
  }
  function registerCloudDmnJSModdleExtension(descriptor) {
    registerClientPlugin(descriptor, "dmn.cloud.modeler.moddleExtension");
  }
  function registerPlatformDmnJSModdleExtension(descriptor) {
    registerClientPlugin(descriptor, "dmn.platform.modeler.moddleExtension");
  }
  function registerDmnJSPlugin(module, components) {
    if (!Array.isArray(components)) {
      components = [components];
    }
    components.forEach((c) => registerClientPlugin(module, `dmn.modeler.${c}.additionalModules`));
  }
  function registerCloudDmnJSPlugin(module, components) {
    if (!Array.isArray(components)) {
      components = [components];
    }
    components.forEach((c) => registerClientPlugin(module, `dmn.cloud.modeler.${c}.additionalModules`));
  }
  function registerPlatformDmnJSPlugin(module, components) {
    if (!Array.isArray(components)) {
      components = [components];
    }
    components.forEach((c) => registerClientPlugin(module, `dmn.platform.modeler.${c}.additionalModules`));
  }
  function registerFormJSPlugin(module, components) {
    registerFormComponents(module, components, "form.modeler");
  }
  function registerCloudFormJSPlugin(module, components) {
    registerFormComponents(module, components, "form.cloud.modeler");
  }
  function registerPlatformFormJSPlugin(module, components) {
    registerFormComponents(module, components, "form.platform.modeler");
  }
  function registerFormComponents(module, components = ["editor", "viewer"], prefix) {
    if (!Array.isArray(components)) {
      components = [components];
    }
    components.forEach((c) => {
      if (c !== "editor" && c !== "viewer") {
        throw new Error(`unknown form component <${c}>, expected <editor> or <viewer>`);
      }
      registerClientPlugin(module, `${prefix}.${c}.additionalModules`);
    });
  }
  function getModelerDirectory() {
    return window.getModelerDirectory();
  }
  function getPluginsDirectory() {
    return window.getPluginsDirectory();
  }
  var init_camunda_modeler_plugin_helpers = __esm({
    "node_modules/camunda-modeler-plugin-helpers/index.js"() {
    }
  });

  // plugins/notation/entry.js
  var require_entry = __commonJS({
    "plugins/notation/entry.js"() {
      require_bpmn_comment_media();
      require_bpmn_notation();
      require_qs_cm_analyse_wrap();
      require_qs_cm_plugins();
      var { registerBpmnJSPlugin: registerBpmnJSPlugin2, registerPlatformBpmnJSPlugin: registerPlatformBpmnJSPlugin2, registerCloudBpmnJSPlugin: registerCloudBpmnJSPlugin2 } = (init_camunda_modeler_plugin_helpers(), __toCommonJS(camunda_modeler_plugin_helpers_exports));
      var getOrCreateQsToolbar = (canvas) => window.qsCmGetOrCreateToolbar(canvas);
      function NotationPlugin(eventBus, canvas, injector) {
        let pillBtn = null;
        let modeler = null;
        try {
          modeler = injector.get("bpmnjs", false);
        } catch (e) {
        }
        function api() {
          if (!modeler || !window.attachBpmnNotation) return null;
          const a = window.attachBpmnNotation(modeler);
          if (a && typeof a.setOnClose === "function") {
            a.setOnClose(() => {
              if (pillBtn) pillBtn.setAttribute("aria-pressed", "false");
            });
          }
          return a;
        }
        function togglePanel() {
          const a = api();
          if (!a) return;
          if (a.isPanelOpen()) {
            a.closePanel();
            if (pillBtn) pillBtn.setAttribute("aria-pressed", "false");
          } else {
            a.openPanel();
            if (pillBtn) pillBtn.setAttribute("aria-pressed", "true");
          }
        }
        function ensurePill() {
          const bar = getOrCreateQsToolbar(canvas);
          if (!bar || pillBtn) return;
          pillBtn = document.createElement("button");
          pillBtn.type = "button";
          pillBtn.className = "qs-cm-pill qs-cm-pill-notation";
          pillBtn.setAttribute("aria-pressed", "false");
          pillBtn.title = "Nachschlagewerk zur BPMN-Notation \u2014 Alt+Umschalt+B";
          pillBtn.innerHTML = '<span class="qs-cm-pill-icon"><span data-icon="book-open">\u{1F4D6}</span></span><span class="qs-cm-pill-label">BPMN-Referenz</span>';
          pillBtn.addEventListener("click", togglePanel);
          bar.appendChild(pillBtn);
        }
        eventBus.on("import.done", ensurePill);
        eventBus.on("canvas.viewbox.changed", ensurePill);
        setTimeout(ensurePill, 0);
        setTimeout(ensurePill, 200);
        setTimeout(ensurePill, 1e3);
        document.addEventListener("keydown", function(ev) {
          if (!ev || !ev.altKey || !ev.shiftKey) return;
          if (ev.key !== "B" && ev.key !== "b" && ev.code !== "KeyB") return;
          ev.preventDefault();
          ev.stopPropagation();
          togglePanel();
        }, true);
      }
      NotationPlugin.$inject = ["eventBus", "canvas", "injector"];
      var QsNotationModule = {
        __init__: ["qsBpmnNotation"],
        qsBpmnNotation: ["type", NotationPlugin]
      };
      if (typeof registerPlatformBpmnJSPlugin2 === "function") registerPlatformBpmnJSPlugin2(QsNotationModule);
      if (typeof registerCloudBpmnJSPlugin2 === "function") registerCloudBpmnJSPlugin2(QsNotationModule);
      if (typeof registerBpmnJSPlugin2 === "function") registerBpmnJSPlugin2(QsNotationModule);
    }
  });
  require_entry();
})();
