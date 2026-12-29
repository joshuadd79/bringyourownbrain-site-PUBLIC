// SPDX-License-Identifier: Apache-2.0
/**
 * bringYourOwnBrain.org: Web SDK v3.5 (byob-web-sdk-v3.5.js; byob-web-sdk-v3.js and -v2.js are the same file). CLASSIC SCRIPT, works from any domain, no CORS setup.
 * A drop-in replacement for byob-web-sdk-v2.js: every v2 method, option, alias (ask / generate / prompt) and the Starter Block
 * behave exactly as before. (byob-web-sdk-v2.js is now the same file, so existing <script> tags pick up v3 without edits.)
 * New in v3, all optional:
 *   brain.chat(messages, { role, minContext, model })   call-by-role ('text-generation' | 'vision' | 'embeddings' | ...) or by model
 *   brain.declareNeeds([{ role, minContext }])           say up front what the app needs; the player is guided if it is missing
 *   brain.getModelInfo({ role, minContext, model })      which model WOULD serve this call?
 *   BringYourOwnBrainWeb.patchFetch({ brain })           one line: existing OpenAI / Anthropic / Gemini (and Grok, Groq, Mistral, ...) fetch code runs on the local model
 *   patchFetch({ brain, tools: 'emulate' })              v3.2: tool / function calling on the local model (best effort); <think> reasoning kept out of answers
 *   brain.getCapabilities()                              v3.5: which roles this player has, in one call (no popup)
 *   brain.run(prompt, { role: 'image-generation' })      v3.5: images (extension + Native Companion); role: 'music' for music (extension)
 * With the browser extension installed its hub is used (offline, shared models, optional Native Engine); without it the website hub is used.
 */
(function () {
'use strict';
{ const W = window.BringYourOwnBrainWebV3; if (W && String(W.sdkVersion) >= '3.5.0') return; }   // loaded twice: the first 3.5+ copy wins (an older copy is replaced)

// The extension is found by probing a file it exposes.
const EXTENSION_IDS = ['nnphjkbancpfcdoiljpagdjpcmjkgbgg'];   // the Chrome Web Store ID (Dec 17). Unpacked test builds get the same ID from the store's public key (npm run build:dev).

const SELF = document.currentScript && document.currentScript.src;
const OFFICIAL_HUB = 'https://bringyourownbrain.org/connect-v2.html';
// The website hub sits next to the SDK file when the SDK came from a web server. When the SDK was loaded from the extension
// (chrome-extension://.../web/byob-web-sdk-v2.js, the first line of the two-line loader) or from a local file, there is no hub
// next to it, so the fallback is always the official website hub.
const DEFAULT_HUB = SELF && /^https?:\/\//i.test(SELF) ? new URL('connect-v2.html', SELF).href : OFFICIAL_HUB;

async function probeExtension(ids, timeoutMs) {
  for (const id of ids) {
    if (!/^[a-p]{32}$/.test(id)) continue;
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), timeoutMs);
    try {
      await fetch('chrome-extension://' + id + '/web/ping.txt', { mode: 'no-cors', cache: 'no-store', signal: ctl.signal });
      clearTimeout(t);
      return id;
    } catch { clearTimeout(t); }
  }
  return null;
}

// Typed arrays, audio, images and Blobs cross the iframe/extension boundary as tagged base64 (the extension has the same two helpers).
const TYPED = { Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array, BigInt64Array, BigUint64Array };
function bytesToB64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
function b64ToBytes(b64) { const s = atob(b64); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
async function packValue(v, depth = 0) {
  if (v == null || typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return v;
  if (typeof v === 'bigint') return Number(v);
  if (typeof v === 'function' || typeof v === 'symbol' || depth > 12) return undefined;
  if (v instanceof ArrayBuffer) return { __byob: 'ab', b64: bytesToB64(new Uint8Array(v)) };
  if (ArrayBuffer.isView(v)) return { __byob: 'ta', t: v.constructor.name, b64: bytesToB64(new Uint8Array(v.buffer, v.byteOffset, v.byteLength)) };
  if (typeof Blob !== 'undefined' && v instanceof Blob) return { __byob: 'blob', type: v.type, b64: bytesToB64(new Uint8Array(await v.arrayBuffer())) };
  if (Array.isArray(v)) { const out = []; for (const x of v) out.push(await packValue(x, depth + 1)); return out; }
  const out = {};
  for (const k of Object.keys(v)) { const x = await packValue(v[k], depth + 1); if (x !== undefined) out[k] = x; }
  return out;
}
function unpackValue(v) {
  if (v == null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(unpackValue);
  if (v.__byob === 'ta') { const u = b64ToBytes(v.b64); const C = TYPED[v.t]; return C ? new C(u.buffer, 0, u.byteLength / C.BYTES_PER_ELEMENT) : u; }
  if (v.__byob === 'ab') return b64ToBytes(v.b64).buffer;
  if (v.__byob === 'blob') return new Blob([b64ToBytes(v.b64)], { type: v.type || '' });
  if (v.__byob === 'tensor') return { dims: v.dims, type: v.type, data: unpackValue(v.data) };
  const out = {}; for (const k of Object.keys(v)) out[k] = unpackValue(v[k]); return out;
}

class BringYourOwnBrainWeb {
  constructor(options = {}) {
    this.ask = this.chat.bind(this);
    this.generate = this.chat.bind(this);
    this.prompt = this.chat.bind(this);
    this._webHubUrl = options.hubUrl || DEFAULT_HUB;
    this._explicitHub = !!options.hubUrl;
    this.useExtension = options.useExtension !== false && !this._explicitHub;
    this.extensionIds = [].concat(options.extensionId || EXTENSION_IDS);
    this.container = options.container || null;
    this.onChunk = options.onChunk || null;
    this.onState = options.onState || null;
    // What this app needs from the player's model. Declared once; the extension uses it to tell the player what to pick and to refuse a hopeless call.
    //   requires: { task: 'text-to-speech' | [..], chat: true, inputs: ['image','audio'], minContext: 8192 }
    //   prefers:  { repos: ['owner/model-name'] }   (shown to the player as a suggestion they must accept themselves)
    //   onModelMismatch({ ok, blocking: [..], advisory: [..], info }) is called when the selected model does not fit.
    this.requires = options.requires || null;
    this.prefers = options.prefers || null;
    this.onModelMismatch = options.onModelMismatch || null;
    this.modelStatus = null;          // last { ok, blocking, advisory } from the extension
    this.lastUsage = null;            // metadata of the last finished request (see chat/run options.onDone)
    this.compact = { width: options.width || '240px', height: options.height || '52px' };
    this.bannerSize = { width: options.bannerWidth || '320px', height: options.bannerHeight || '150px' };   // v3: the compact box grows a little to show a "no model for this" banner
    this.state = 'idle';
    this.iframe = null;
    this._waiters = [];
    this._pending = new Set();
    this._hubSeen = false;
    this._wantOpen = false;
    this.version = '3.5.0';
    this._needs = null;               // v3: declareNeeds()
    this._needsWaiters = [];
    this.lastResolution = null;       // v3: which model getModelInfo({ role... }) resolved to, and why
    this._useWebHub();
    this._onMessage = this._onMessage.bind(this);
  }

  _useWebHub() {
    this.hubUrl = this._webHubUrl;
    this.hubOrigin = new URL(this.hubUrl, location.href).origin;
    this.mode = 'web'; 
    this.viaExtension = false;
  }

  _useExtensionHub(id) {
    this.hubUrl = 'chrome-extension://' + id + '/web/connect.html';
    this.hubOrigin = 'chrome-extension://' + id;
    this.mode = 'extension'; 
    this.viaExtension = true;
  }

  async mount() {
    if (this.iframe) return;

    // 1. Probe for the extension
    let extId = null;
    if (this.useExtension) {
      extId = await probeExtension(this.extensionIds, 400);
    }

    if (extId) {
      this._useExtensionHub(extId);
    } else {
      this._useWebHub();
      if (!navigator.onLine) {
        if (this.container) {
          this.container.innerHTML = '<div style="color:#fca5a5; font-size:13px; font-family:sans-serif; padding:10px;">⚠️ BYOB cannot be reached. Needs the Free AI extension for offline use.</div>';
        }
        this._setState('error', 'Needs extension for offline use.');
        return;
      }
    }

    // 2. Create and store iframe instance
    const iframe = document.createElement('iframe');
    this.iframe = iframe;
    iframe.src = this.hubUrl;
    iframe.style.border = 'none';
    iframe.style.background = 'transparent';
    iframe.style.display = 'block';
    iframe.setAttribute('allow', 'storage-access');

    // 3. Set initial compact sizing
    this._layout(false);

    // 4. Attach core message listener
    window.addEventListener('message', this._onMessage);

    // 5. Mount to DOM
    if (this.container) {
      this.container.innerHTML = '';
      this.container.appendChild(iframe);
    } else {
      document.body.appendChild(iframe);
    }

    // 6. Handshake loop: Repeatedly ping until connect.html answers
    let tries = 0;
    const helloPing = setInterval(() => {
      if (this._hubSeen || tries++ > 150 || !this.iframe) {   // ~15 s: a slow website hub (first visit, mobile data) still gets the handshake
        clearInterval(helloPing);
        return;
      }
      try {
        iframe.contentWindow.postMessage({ type: 'BYOB_HELLO' }, this.hubOrigin || '*');
      } catch {}
    }, 100);
  }

  open() {
    this._wantOpen = true;
    if (!this.iframe) this.mount();
    if (this._hubSeen) this._sendOpen();
  }

  _sendOpen() {
    this._wantOpen = false;
    try { this.iframe.contentWindow.postMessage({ type: 'BYOB_OPEN' }, this.hubOrigin); } catch {}
  }

  _layout(mode) {                                  // true | 'expand' = full screen, 'banner' = compact box with the banner showing, anything else = compact
    if (!this.iframe) return;
    const expanded = mode === true || mode === 'expand';
    const w = mode === 'banner' ? (parseInt(this.compact.width, 10) > parseInt(this.bannerSize.width, 10) ? this.compact.width : this.bannerSize.width) : this.compact.width;
    const h = mode === 'banner' ? this.bannerSize.height : this.compact.height;
    const s = this.iframe.style;
    if (expanded) {
      Object.assign(s, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', zIndex: '2147483647', borderRadius: '0' });
    } else if (this.container) {
      Object.assign(s, { position: 'static', inset: 'auto', width: w, height: h, zIndex: 'auto', borderRadius: '12px' });
    } else {
      Object.assign(s, { position: 'fixed', inset: 'auto 16px 16px auto', width: w, height: h, zIndex: '2147483000', borderRadius: '12px' });
    }
  }

  _setState(state, message) {
    this.state = state;
    if (this.onState) this.onState(state, message);
    if (state === 'ready') this._sendRequires();
    if (state === 'ready' && this._needsWaiters.length && this.mode !== 'extension') this._flushNeeds({ ok: true, supported: false, needs: (this._needs || []).map((n) => ({ ...n, ok: null })) });
    if (state === 'ready') { 
      this._waiters.forEach((w) => w.resolve({ success: true })); 
      this._waiters = []; 
    }
  }

  _onMessage(e) {
    if (!this.iframe || e.source !== this.iframe.contentWindow || e.origin !== this.hubOrigin) return;
    const d = e.data || {};
    this._hubSeen = true;
    if (d.type === 'BYOB_UI') this._layout(d.action);                 // 'expand' | 'collapse' | 'banner' (a v2 hub only ever sends the first two)
    else if (d.type === 'BYOB_STATE') this._setState(d.state, d.message);
    else if (d.type === 'BYOB_REQUIRES_RESULT') {
      this.modelStatus = { ok: !!d.ok, blocking: d.blocking || [], advisory: d.advisory || [], info: d.info || null, needs: d.needs || null };
      if (d.needs) this._flushNeeds({ ok: d.needs.every((n) => n.ok), supported: true, needs: d.needs });
      if (this.onModelMismatch && (!d.ok || (d.advisory && d.advisory.length))) { try { this.onModelMismatch(this.modelStatus); } catch {} }
    }
    if (this._wantOpen) this._sendOpen();
  }

  _sendRequires() {
    if (this.mode !== 'extension' || !this.iframe || (!this.requires && !this.prefers && !this._needs)) return;
    try { this.iframe.contentWindow.postMessage({ type: 'BYOB_REQUIRES', requires: { ...(this.requires || {}), prefers: this.prefers || undefined, needs: this._needs || undefined } }, this.hubOrigin); } catch {}
  }

  _flushNeeds(result) {
    const ws = this._needsWaiters; this._needsWaiters = [];
    for (const w of ws) { clearTimeout(w.timer); w.resolve(result); }
  }

  /**
   * declareNeeds([{ role: 'text-generation', minContext: 8192 }, { role: 'vision' }]): tell the extension up front what this app needs, by ROLE.
   * Resolves { ok, supported, needs: [{ role, minContext, ok, model?, reason?, note?, code?, message?, recommended? }] }. Never rejects and never blocks:
   * if something is missing the player sees a small, non-blocking banner and the app keeps running (chat() then rejects with err.code 'no_model_for_role',
   * so your own fallback can take over). supported:false = no extension (the website hub does not route by role). onModelMismatch also fires for unmet needs.
   */
  declareNeeds(reqs) {
    const list = (Array.isArray(reqs) ? reqs : reqs ? [reqs] : []).filter((r) => r && typeof r.role === 'string')
      .map((r) => ({ role: r.role, minContext: Number(r.minContext) > 0 ? Math.floor(Number(r.minContext)) : undefined, inputs: Array.isArray(r.inputs) ? r.inputs.filter((x) => typeof x === 'string') : undefined }));
    this._needs = list;
    return new Promise((resolve) => {
      const w = { resolve, timer: setTimeout(() => { this._needsWaiters = this._needsWaiters.filter((x) => x !== w); resolve({ ok: true, supported: this.mode === 'extension', timedOut: true, needs: [] }); }, 10000) };
      this._needsWaiters.push(w);
      if (!this.iframe) this.mount();
      if (this.state === 'ready') { if (this.mode !== 'extension') this._flushNeeds({ ok: true, supported: false, needs: list.map((n) => ({ ...n, ok: null })) }); else this._sendRequires(); }
    });
  }

  connect() {
    if (!this.iframe) this.mount();
    if (this.state === 'ready') return Promise.resolve({ success: true });
    return new Promise((resolve, reject) => this._waiters.push({ resolve, reject }));
  }

  chat(messages, options = {}) {
    if (typeof messages === 'string') messages = [{ role: 'user', content: messages }];
    const { onChunk: perRequestChunk, onDone: perRequestDone, ...rest } = options || {};
    const id = 'byob_req_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    let cancelNow = () => {};
    const p = new Promise((resolve, reject) => {
      if (this.state !== 'ready' || !this.iframe) { 
        reject(new Error('bringYourOwnBrain is not connected yet.')); 
        return; 
      }
      const frame = this.iframe;
      let text = '';
      let settled = false;
      const entry = { abort: (msg) => finish(reject, new Error(msg)) };
      const finish = (fn, v) => {
        if (settled) return;
        settled = true;
        window.removeEventListener('message', handler);
        this._pending.delete(entry);
        fn(v);
      };
      const handler = (e) => {
        if (e.source !== frame.contentWindow || e.origin !== this.hubOrigin) return;
        const d = e.data;
        if (!d || d.type !== 'BYOB_STREAM_EVENT' || d.streamId !== id) return;
        if (d.eventType === 'CHUNK') {
          text += d.text;
          const cb = perRequestChunk || this.onChunk;
          if (cb) { try { cb(d.text); } catch {} }
        } else if (d.eventType === 'DONE') {
          if (d.data) { this.lastUsage = d.data; if (perRequestDone) { try { perRequestDone(d.data); } catch {} } }
          finish(resolve, text);
        }
        else if (d.eventType === 'ERROR') {
          const err = new Error(d.text || 'Inference error');
          if (d.data && typeof d.data === 'object') Object.assign(err, d.data);   // err.code: 'context_exceeded' | 'model_mismatch' | ...
          finish(reject, err);
        }
        else if (d.eventType === 'CANCELLED') {
          const err = new Error('cancelled');
          err.cancelled = true; 
          err.reason = d.text || 'cancelled'; 
          err.partial = text;
          finish(reject, err);
        }
      };
      window.addEventListener('message', handler);
      this._pending.add(entry);
      cancelNow = () => {
        if (settled) return;
        try { frame.contentWindow.postMessage({ type: 'BYOB_CANCEL', id }, this.hubOrigin); } catch {}
      };
      try { 
        frame.contentWindow.postMessage({ type: 'BYOB_CHAT', id, payload: { messages, ...rest } }, this.hubOrigin); 
      } catch (err) { 
        finish(reject, err); 
      }
    });
    p.id = id;
    p.cancel = () => cancelNow();
    return p;
  }

  // One request to the extension (run / countTokens). Same events as chat(), plus RESULT for the answer.
  _job(msgType, name, input, options, { onChunk, onDone } = {}) {
    const id = 'byob_req_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    let cancelNow = () => {};
    const p = new Promise((resolve, reject) => {
      if (this.state !== 'ready' || !this.iframe) { reject(new Error('bringYourOwnBrain is not connected yet.')); return; }
      if (this.mode !== 'extension') { reject(new Error(name + '() needs the BYOB browser extension (the website hub only supports chat).')); return; }
      const frame = this.iframe;
      let text = '', result, haveResult = false, settled = false;
      const entry = { abort: (msg) => finish(reject, new Error(msg)) };
      const finish = (fn, v) => {
        if (settled) return;
        settled = true;
        window.removeEventListener('message', handler);
        this._pending.delete(entry);
        fn(v);
      };
      const handler = (e) => {
        if (e.source !== frame.contentWindow || e.origin !== this.hubOrigin) return;
        const d = e.data;
        if (!d || d.type !== 'BYOB_STREAM_EVENT' || d.streamId !== id) return;
        if (d.eventType === 'CHUNK') {
          text += d.text;
          const cb = onChunk || this.onChunk;
          if (cb) { try { cb(d.text); } catch {} }
        } else if (d.eventType === 'RESULT') { result = unpackValue(d.data); haveResult = true; }
        else if (d.eventType === 'DONE') {
          if (d.data) { this.lastUsage = d.data; if (onDone) { try { onDone(d.data); } catch {} } }
          finish(resolve, haveResult ? result : text);
        } else if (d.eventType === 'ERROR') {
          const err = new Error(d.text || 'Inference error');
          if (d.data && typeof d.data === 'object') Object.assign(err, d.data);
          finish(reject, err);
        } else if (d.eventType === 'CANCELLED') {
          const err = new Error('cancelled');
          err.cancelled = true; err.reason = d.text || 'cancelled'; err.partial = text;
          finish(reject, err);
        }
      };
      window.addEventListener('message', handler);
      this._pending.add(entry);
      cancelNow = () => {
        if (settled) return;
        try { frame.contentWindow.postMessage({ type: 'BYOB_CANCEL', id }, this.hubOrigin); } catch {}
      };
      Promise.all([packValue(input), packValue(options)]).then(([pi, po]) => {
        if (settled) return;
        frame.contentWindow.postMessage({ type: msgType, id, payload: { input: pi, options: po } }, this.hubOrigin);
      }).catch((err) => finish(reject, err));
    });
    p.id = id;
    p.cancel = () => cancelNow();
    return p;
  }

  /**
   * run(input, options): talk to ANY model the player selected, not just chat models.
   * The player picks the model in the extension; declare `requires` (or check getModelInfo().task) so they are told which kind to pick
   * (e.g. a "text-to-speech" model for a TTS app). input and the result may contain typed arrays (Float32Array audio, Uint8Array
   * image bytes), ArrayBuffers and Blobs. Extension only.
   *   Transformers.js models: calls pipeline(input, options). options.stream = true streams text through onChunk,
   *                           options.spread = true calls pipeline(...input, options) for pipelines taking several arguments.
   *   WebLLM models:          options.api = 'chat' (default) | 'completions' | 'embeddings'; input is the OpenAI-style request,
   *                           a messages array, or a string.
   * Also takes { priority, onChunk, onDone }. Resolves with the result (typed arrays are rebuilt; Tensors arrive as { dims, type, data }).
   */
  run(input, options = {}) {
    const { onChunk, onDone, ...rest } = options || {};
    return this._job('BYOB_RUN', 'run', input, rest, { onChunk, onDone });
  }

  /** How many tokens is this prompt (a string or a messages array) for the selected model? Resolves { tokens, exact, contextWindow }.
   *  exact is false when the model's tokenizer is not available here (WebGPU models): then tokens is an estimate. Extension only. */
  countTokens(input) { return this._job('BYOB_COUNT', 'countTokens', input, {}); }

  /** Which model is selected? Resolves { key, name, task, chat, custom, backends, hot, device } or null when none is selected. Extension only. */
  getModelInfo(query) {                              // v3: optional { role, minContext, model } = which model would serve that call?
    return new Promise((resolve, reject) => {
      if (this.state !== 'ready' || !this.iframe) { reject(new Error('bringYourOwnBrain is not connected yet.')); return; }
      if (this.mode !== 'extension') { reject(new Error('getModelInfo() needs the BYOB browser extension.')); return; }
      const frame = this.iframe;
      const id = 'byob_info_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
      const done = (fn, v) => { clearTimeout(timer); window.removeEventListener('message', handler); fn(v); };
      const handler = (e) => {
        if (e.source !== frame.contentWindow || e.origin !== this.hubOrigin) return;
        const d = e.data;
        if (!d || d.type !== 'BYOB_INFO_RESULT' || d.id !== id) return;
        if (d.error) done(reject, new Error(d.error)); else { this.lastResolution = d.resolution || null; done(resolve, d.info || null); }
      };
      const timer = setTimeout(() => done(reject, new Error('The extension did not answer.')), 8000);
      window.addEventListener('message', handler);
      try { frame.contentWindow.postMessage({ type: 'BYOB_INFO', id, query: query && typeof query === 'object' ? { role: query.role, minContext: query.minContext, model: query.model } : undefined }, this.hubOrigin); } catch (err) { done(reject, err); }
    });
  }

  /**
   * v3.5: everything this player's setup can do, in ONE round trip (for multi-role apps and the Marketplace directory). Never rejects and never
   * opens the connect box. Resolves { sdkVersion, mode, viaExtension, connected, webgpu, nativeConnected, deviceMemoryGB, roles: { <role>:
   * { ready, installed, model?, name?, backend?, maxContext?, models?, recommended? } } }. On the website hub only 'text-generation' is listed.
   * legacy: true = an older extension answered through getModelInfo() (text-generation only).
   */
  getCapabilities() {
    const nav = typeof navigator !== 'undefined' ? navigator : {};
    const base = { sdkVersion: BringYourOwnBrainWeb.sdkVersion, mode: this.mode, viaExtension: this.mode === 'extension', connected: this.state === 'ready' && !!this.iframe,
      webgpu: !!nav.gpu, nativeConnected: false, deviceMemoryGB: Number(nav.deviceMemory) || null };
    const textOnly = (ready, info) => ({ ...base, roles: { 'text-generation': info ? { ready, installed: true, model: info.key || info.id || null, name: info.name || null, backend: info.backend || 'browser', maxContext: Number(info.contextWindow) || null } : { ready, installed: null, model: null, maxContext: null } } });
    if (!base.connected) return Promise.resolve(textOnly(false));
    if (this.mode !== 'extension') return Promise.resolve(textOnly(true));
    const frame = this.iframe;
    return new Promise((resolve) => {
      const id = 'byob_caps_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
      const done = (v) => { clearTimeout(timer); window.removeEventListener('message', handler); resolve(v); };
      const handler = (e) => {
        if (e.source !== frame.contentWindow || e.origin !== this.hubOrigin) return;
        const d = e.data;
        if (!d || d.type !== 'BYOB_CAPS_RESULT' || d.id !== id) return;
        if (!d.caps) { done({ ...textOnly(false), error: d.error || 'unavailable' }); return; }
        const c = d.caps;
        done({ ...base, webgpu: c.webgpu == null ? base.webgpu : !!c.webgpu, nativeConnected: !!c.nativeConnected, deviceMemoryGB: c.deviceMemoryGB || base.deviceMemoryGB,
          ...(c.sdServer !== undefined ? { sdServer: !!c.sdServer } : {}), ...(c.extensionVersion ? { extensionVersion: c.extensionVersion } : {}), roles: c.roles || {} });
      };
      // an extension older than 3.5 does not know BYOB_CAPS: after a short wait, one getModelInfo() gives the text-generation row
      const timer = setTimeout(() => {
        window.removeEventListener('message', handler);
        this.getModelInfo().then((info) => resolve({ ...textOnly(!!info, info), legacy: true }), () => resolve({ ...textOnly(false), legacy: true }));
      }, this._capsTimeoutMs || 3000);
      window.addEventListener('message', handler);
      try { frame.contentWindow.postMessage({ type: 'BYOB_CAPS', id }, this.hubOrigin); } catch { done(textOnly(false)); }
    });
  }

  destroy() {
    for (const p of [...this._pending]) p.abort('bringYourOwnBrain was disconnected.');
    window.removeEventListener('message', this._onMessage);
    if (this.iframe) this.iframe.remove();
    this.iframe = null;
  }
}

// Copyright 2026 The Free Artificial Intelligence Authors
// SPDX-License-Identifier: Apache-2.0
//
// agentic.js v3.2: tool calling and reasoning for local models that have no native tool API.
//
// Used by patchFetch (and later the local server) when the app asks for tools and `tools: 'emulate'` is on:
//   1. renderForTools()  turns a normalized request WITH tools (definitions, tool-call history, tool results) into plain chat messages:
//                        the tool list and an output contract go into the system prompt, history is written in the same text format.
//                        The format is the Hermes / Qwen one (<tools>, <tool_call>, <tool_response>), which Qwen 2.5 / 3 models are trained on.
//   2. ReplyParser       reads the model's streamed text and splits it into events: text, reasoning (<think>...</think>), and tool calls
//                        (<tool_call>{"name":..,"arguments":{..}}</tool_call>, or a reply that is nothing but such a JSON object).
//                        A tool call that does not parse, or names a tool the app did not offer, is returned as plain text: never invented.
//
// No imports, no globals; valid ES module. tools/build-sdk.mjs inlines it into the classic-script SDK ahead of patchfetch.js.

const AGENTIC_VERSION = '3.5.0';

const aIsObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const aRid = () => Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 8);

const OPEN_THINK = '<think>', CLOSE_THINK = '</think>', OPEN_CALL = '<tool_call>', CLOSE_CALL = '</tool_call>';

// longest suffix of `buf` that is a (proper) prefix of `tag`: that much must be held back, it may be the start of the tag
function heldSuffix(buf, tag) {
  const max = Math.min(buf.length, tag.length - 1);
  for (let k = max; k > 0; k--) if (tag.startsWith(buf.slice(buf.length - k))) return k;
  return 0;
}

/** A tool's arguments as an object: JSON strings are parsed, anything unreadable becomes {}. */
function argsObject(a) {
  if (aIsObj(a)) return a;
  if (typeof a === 'string' && a.trim()) { try { const v = JSON.parse(a); return aIsObj(v) ? v : {}; } catch { return {}; } }
  return {};
}

// --------------------------------------------------------------------------------------------------------------------------
// 1. request side

/**
 * renderForTools(messages, tools) -> plain chat messages for a model without a tool API.
 *   messages: normalized [{ role: 'system'|'user'|'assistant'|'tool', content, parts?, toolCalls?: [{ id, name, arguments }], toolCallId?, name?, isError? }]
 *   tools:    { defs: [{ name, description, parameters }], choice: 'auto'|'none'|'required'|{ name }, parallel: boolean }
 * When choice is 'none' (or there are no definitions) the tool list is left out, but tool history is still written in the same format.
 */
function renderForTools(messages, tools) {
  const t = tools || {};
  const defs = Array.isArray(t.defs) ? t.defs : [];
  const offer = defs.length && t.choice !== 'none';
  const out = [];
  let pendingResults = [];
  const flushResults = () => {
    if (!pendingResults.length) return;
    out.push({ role: 'user', content: pendingResults.map((r) => '<tool_response>\n' + (r.isError ? 'Error: ' : '') + r.content + '\n</tool_response>').join('\n') });
    pendingResults = [];
  };
  for (const m of messages || []) {
    if (!m) continue;
    if (m.role === 'tool') { pendingResults.push({ content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content ?? ''), isError: !!m.isError }); continue; }
    flushResults();
    if (m.role === 'assistant' && Array.isArray(m.toolCalls) && m.toolCalls.length) {
      const calls = m.toolCalls.map((c) => OPEN_CALL + '\n' + JSON.stringify({ name: c.name, arguments: argsObject(c.arguments) }) + '\n' + CLOSE_CALL);
      out.push({ role: 'assistant', content: [m.content || '', ...calls].filter(Boolean).join('\n') });
      continue;
    }
    out.push({ role: m.role, content: m.content == null ? '' : m.content, parts: m.parts });
  }
  flushResults();
  if (offer) {
    const note = toolPrompt(defs, t.choice, t.parallel !== false);
    const sys = out.find((m) => m.role === 'system');
    if (sys) { sys.content = (sys.content ? sys.content + '\n\n' : '') + note; sys.parts = undefined; } else out.unshift({ role: 'system', content: note });
  }
  return out;
}

/** The system-prompt text that offers the tools (exported for tests and for the token counter). */
function toolPrompt(defs, choice, parallel) {
  const lines = defs.map((d) => JSON.stringify({ type: 'function', function: { name: d.name, description: d.description || '', parameters: aIsObj(d.parameters) ? d.parameters : { type: 'object', properties: {} } } }));
  let s = '# Tools\n\nYou may call one or more functions to assist with the user query.\n\n' +
    'You are provided with function signatures within <tools></tools> XML tags:\n<tools>\n' + lines.join('\n') + '\n</tools>\n\n' +
    'For each function call, return a json object with function name and arguments within <tool_call></tool_call> XML tags:\n' +
    '<tool_call>\n{"name": <function-name>, "arguments": <args-json-object>}\n</tool_call>\n\n' +
    'The results come back inside <tool_response></tool_response> tags. Never write <tool_response> yourself and never invent results.';
  if (aIsObj(choice) && choice.name) s += '\nYou must call the function "' + choice.name + '" now.';
  else if (choice === 'required') s += '\nYou must call at least one function now.';
  else s += '\nIf no function is needed, answer in plain text without any tags.';
  if (!parallel) s += '\nCall at most one function per reply.';
  return s;
}

// --------------------------------------------------------------------------------------------------------------------------
// 2. response side

// parse one tool call written by the model: {"name": .., "arguments": {..}} (also accepts parameters / args / input, fenced json, arguments as a string)
function parseCallJson(raw, names) {
  let s = String(raw || '').trim();
  const fence = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(s);
  if (fence) s = fence[1].trim();
  let v = null;
  try { v = JSON.parse(s); } catch {
    const i = s.indexOf('{'), j = s.lastIndexOf('}');
    if (i >= 0 && j > i) { try { v = JSON.parse(s.slice(i, j + 1)); } catch { v = null; } }
  }
  const one = (o) => {
    if (!aIsObj(o)) return null;
    const fn = aIsObj(o.function) ? o.function : o;
    const name = typeof fn.name === 'string' ? fn.name.trim() : '';
    if (!name || (names && names.size && !names.has(name))) return null;
    const a = fn.arguments ?? fn.parameters ?? fn.args ?? fn.input;
    if (a != null && !aIsObj(a) && typeof a !== 'string') return null;
    if (typeof a === 'string' && a.trim()) { try { if (!aIsObj(JSON.parse(a))) return null; } catch { return null; } }
    return { id: aRid(), name, arguments: argsObject(a) };
  };
  if (Array.isArray(v)) { const calls = v.map(one); return calls.length && calls.every(Boolean) ? calls : null; }
  if (aIsObj(v) && Array.isArray(v.tool_calls)) { const calls = v.tool_calls.map(one); return calls.length && calls.every(Boolean) ? calls : null; }
  const c = one(v);
  return c ? [c] : null;
}

/** For a complete (non-streamed) reply: a model whose template already opened <think> writes only the closing tag. Move that part into <think>. */
function normalizeImplicitThink(text) {
  const s = String(text || '');
  const close = s.indexOf(CLOSE_THINK);
  if (close < 0) return s;
  const open = s.indexOf(OPEN_THINK);
  if (open >= 0 && open < close) return s;
  return OPEN_THINK + s.slice(0, close) + s.slice(close);
}

/**
 * new ReplyParser({ tools: boolean, names: Set<string>, reasoning: 'separate'|'strip'|'inline', parallel: boolean })
 *   push(text) -> events     end() -> events
 *   events: { type: 'text', text } | { type: 'reasoning', text } | { type: 'tool', call: { id, name, arguments } }
 * Streaming-safe: anything that could be the start of a tag is held back until it is known. A reply that starts with '{' or a ``` fence while tools
 * are offered is held until the end, then read as tool call(s) if it is exactly that, or released as text.
 */
class ReplyParser {
  constructor(o) {
    o = o || {};
    this.tools = !!o.tools;
    this.names = o.names instanceof Set ? o.names : new Set(o.names || []);
    this.reasoning = o.reasoning === 'strip' || o.reasoning === 'inline' ? o.reasoning : 'separate';
    this.parallel = o.parallel !== false;
    this.state = 'start';                    // start | think | text | call | bare | done
    this.buf = '';
    this.thinkDone = false;
    this.calls = 0;
    this.out = [];
  }
  _text(t) { if (t) { if (this.calls && !t.trim()) return; this.out.push({ type: 'text', text: t }); } }
  _reason(t) { if (t && this.reasoning === 'separate') this.out.push({ type: 'reasoning', text: t }); }
  _call(c) { if (!this.parallel && this.calls) return; this.calls++; this.out.push({ type: 'tool', call: c }); }
  push(text) {
    if (text) this.buf += String(text);
    this._run(false);
    const ev = this.out; this.out = []; return ev;
  }
  end() {
    this._run(true);
    const b = this.buf; this.buf = '';
    if (this.state === 'start') this._text(this.thinkDone ? b.trim() : b);
    else if (this.state === 'text') this._text(b);
    else if (this.state === 'think') this._reason(b);                                    // never closed: it was all reasoning (usually cut off by max_tokens)
    else if (this.state === 'call') { const c = parseCallJson(b, this.names); if (c) c.forEach((x) => this._call(x)); else this._text(OPEN_CALL + b); }
    else if (this.state === 'bare') { const c = parseCallJson(b, this.names); if (c) c.forEach((x) => this._call(x)); else this._text(b); }
    this.state = 'done';
    const ev = this.out; this.out = []; return ev;
  }
  _run(final) {
    for (let guard = 0; guard < 10000; guard++) {
      if (this.state === 'start') {
        const lead = this.buf.replace(/^\s+/, '');
        if (!lead) return;                                                                  // only whitespace so far: wait
        if (!this.thinkDone && this.reasoning !== 'inline') {
          if (lead.startsWith(OPEN_THINK)) { this.buf = lead.slice(OPEN_THINK.length); this.state = 'think'; continue; }
          if (!final && OPEN_THINK.startsWith(lead)) return;                                   // could still become <think>
        }
        if (this.tools && (lead[0] === '{' || lead[0] === '[' || lead.startsWith('```'))) { this.buf = lead; this.state = 'bare'; continue; }
        if (this.tools && !final && (lead.length < 3 && '```'.startsWith(lead))) return;
        this.buf = this.thinkDone ? lead : this.buf;                                         // after </think> drop the blank lines before the answer
        this.state = 'text'; continue;
      }
      if (this.state === 'think') {
        const i = this.buf.indexOf(CLOSE_THINK);
        if (i >= 0) { this._reason(this.buf.slice(0, i)); this.buf = this.buf.slice(i + CLOSE_THINK.length); this.thinkDone = true; this.state = 'start'; continue; }
        const keep = final ? 0 : heldSuffix(this.buf, CLOSE_THINK);
        this._reason(this.buf.slice(0, this.buf.length - keep)); this.buf = this.buf.slice(this.buf.length - keep);
        return;
      }
      if (this.state === 'text') {
        if (!this.tools) { this._text(this.buf); this.buf = ''; return; }
        const i = this.buf.indexOf(OPEN_CALL);
        if (i >= 0) { this._text(this.buf.slice(0, i)); this.buf = this.buf.slice(i + OPEN_CALL.length); this.state = 'call'; continue; }
        const keep = final ? 0 : heldSuffix(this.buf, OPEN_CALL);
        this._text(this.buf.slice(0, this.buf.length - keep)); this.buf = this.buf.slice(this.buf.length - keep);
        return;
      }
      if (this.state === 'call') {
        const i = this.buf.indexOf(CLOSE_CALL);
        if (i < 0) return;                                                                  // wait for the closing tag (end() handles a cut-off call)
        const raw = this.buf.slice(0, i); this.buf = this.buf.slice(i + CLOSE_CALL.length);
        const c = parseCallJson(raw, this.names);
        if (c) c.forEach((x) => this._call(x)); else this._text(OPEN_CALL + raw + CLOSE_CALL);
        this.state = 'text'; continue;
      }
      return;                                                                               // bare / done: everything waits for end()
    }
  }
}

// Copyright 2026 The Free Artificial Intelligence Authors
// SPDX-License-Identifier: Apache-2.0
//
// patchFetch v3.2: make existing cloud-LLM code run on the player's local model with one line.
// v3.2: opt-in tool calling (tools: 'emulate') and reasoning separation (<think> -> each provider's reasoning field), see agentic.js.
//
//   const brain = new BringYourOwnBrainWeb();
//   BringYourOwnBrainWeb.patchFetch({ brain });          // every supported provider, detected automatically
//
// How it works
//   1. DETECT  detectProvider() decides whether a fetch() is an LLM call we understand, and which provider / endpoint it is:
//                tier 1  a known host (api.openai.com, api.anthropic.com, generativelanguage.googleapis.com, api.x.ai, api.groq.com, ...)
//                        or a base URL you listed in `baseUrls`
//                tier 2  (opt-in: interceptUnknown) any other host whose PATH has an LLM shape AND whose BODY confirms it
//                everything else passes through to the real network untouched.
//   2. PARSE   one CODEC per provider turns the provider's request into one normalized request.
//   3. SERVE   one shared core runs it on brain.chat() / brain.run() / brain.countTokens() (routing, stop sequences, streaming, limits).
//   4. FORMAT  the same codec turns the result back into that provider's JSON / streaming format, so the app's own SDK parses it normally.
//
// Keys are never read, copied or sent anywhere: Authorization, x-api-key, x-goog-api-key and ?key= are ignored, and reports strip query strings.
//
// This file imports only from ./agentic.js and is a valid ES module; tools/build-sdk.mjs drops that import, strips the `export` keywords and inlines
// agentic.js + this file into the classic-script SDK.

const PATCHFETCH_VERSION = '3.5.0';
const PROVIDERS = ['openai', 'anthropic', 'gemini', 'ollama'];

// ---------------------------------------------------------------------------------------------------------------------------
// small helpers
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const str = (x) => (typeof x === 'string' ? x : x == null ? '' : String(x));
const toList = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
const posInt = (x) => { const n = Math.floor(Number(x)); return Number.isFinite(n) && n > 0 ? n : 0; };
const numOr = (x, d) => (typeof x === 'number' && Number.isFinite(x) ? x : d);
const rid = () => Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 8);
const nowSec = () => Math.floor(Date.now() / 1000);
const estTokens = (chars) => Math.max(1, Math.ceil(chars / 4));

class Unsupported extends Error { constructor(feature, message) { super(message); this.feature = feature; this.code = 'unsupported_feature'; } }
class BadRequest extends Error { constructor(message, param) { super(message); this.code = 'invalid_request'; this.param = param || null; } }

// ---------------------------------------------------------------------------------------------------------------------------
// provider hosts (tier 1). Add your own with the `baseUrls` option; these are only the well-known ones.
const OPENAI_COMPATIBLE_HOSTS = {
  'api.openai.com': 'OpenAI', 'api.x.ai': 'xAI (Grok)', 'api.groq.com': 'Groq', 'api.mistral.ai': 'Mistral', 'api.deepseek.com': 'DeepSeek',
  'api.together.xyz': 'Together', 'api.together.ai': 'Together', 'openrouter.ai': 'OpenRouter', 'api.perplexity.ai': 'Perplexity', 'api.fireworks.ai': 'Fireworks',
  'api.cerebras.ai': 'Cerebras', 'api.sambanova.ai': 'SambaNova', 'integrate.api.nvidia.com': 'NVIDIA NIM', 'api.deepinfra.com': 'DeepInfra', 'api.hyperbolic.xyz': 'Hyperbolic',
  'api.studio.nebius.com': 'Nebius', 'api.studio.nebius.ai': 'Nebius', 'api.moonshot.ai': 'Moonshot', 'api.moonshot.cn': 'Moonshot',
  'dashscope.aliyuncs.com': 'Alibaba DashScope', 'dashscope-intl.aliyuncs.com': 'Alibaba DashScope', 'api.siliconflow.cn': 'SiliconFlow', 'api.novita.ai': 'Novita',
  'router.huggingface.co': 'Hugging Face', 'models.inference.ai.azure.com': 'GitHub Models', 'models.github.ai': 'GitHub Models', 'api.cohere.com': 'Cohere (compat)',
  'api.cohere.ai': 'Cohere (compat)', 'api.venice.ai': 'Venice', 'api.inceptionlabs.ai': 'Inception', 'api.anyscale.com': 'Anyscale'
};
const OPENAI_COMPATIBLE_SUFFIXES = { '.openai.azure.com': 'Azure OpenAI', '.services.ai.azure.com': 'Azure AI', '.cognitiveservices.azure.com': 'Azure' };
const ANTHROPIC_HOSTS = { 'api.anthropic.com': 'Anthropic' };
const GEMINI_HOSTS = { 'generativelanguage.googleapis.com': 'Google Gemini', 'aiplatform.googleapis.com': 'Google Vertex AI' };
const GEMINI_SUFFIXES = { '-aiplatform.googleapis.com': 'Google Vertex AI' };
const OLLAMA_HOSTS = { 'ollama.com': 'Ollama Cloud' };   // a local Ollama (localhost:11434) is opt-in: patchFetch({ ollama: true }) or baseUrls

const LOCAL_HOST = /^(localhost|127\.\d+\.\d+\.\d+|\[?::1\]?|0\.0\.0\.0|[^.]+\.local|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/i;
const isLocalHost = (h) => LOCAL_HOST.test(String(h || ''));

function knownHost(host) {
  const h = String(host || '').toLowerCase();
  if (OPENAI_COMPATIBLE_HOSTS[h]) return { label: OPENAI_COMPATIBLE_HOSTS[h], allow: ['openai'] };
  for (const s of Object.keys(OPENAI_COMPATIBLE_SUFFIXES)) if (h.endsWith(s)) return { label: OPENAI_COMPATIBLE_SUFFIXES[s], allow: ['openai'] };
  if (ANTHROPIC_HOSTS[h]) return { label: ANTHROPIC_HOSTS[h], allow: ['anthropic'] };
  if (GEMINI_HOSTS[h]) return { label: GEMINI_HOSTS[h], allow: ['gemini', 'openai'] };      // Gemini also serves an OpenAI-compatible endpoint under /v1beta/openai/
  for (const s of Object.keys(GEMINI_SUFFIXES)) if (h.endsWith(s)) return { label: GEMINI_SUFFIXES[s], allow: ['gemini', 'openai'] };
  if (OLLAMA_HOSTS[h]) return { label: OLLAMA_HOSTS[h], allow: ['ollama'] };
  return null;
}

// what an LLM request PATH looks like, independent of the host. GETs are model listings only (v3.2).
const decodeSeg = (x) => { try { return decodeURIComponent(x); } catch { return x; } };
function classifyPath(pathname, method) {
  const p = String(pathname || '').replace(/\/+$/, '');
  let m;
  if (method === 'GET') {
    if ((m = /\/api\/(tags|version|ps)$/.exec(p))) return { provider: 'ollama', endpoint: 'models', op: m[1] };
    if ((m = /\/models\/([^/:]+)$/.exec(p))) return { provider: 'any', endpoint: 'models', op: 'get', model: decodeSeg(m[1]) };
    if (/\/models$/.test(p)) return { provider: 'any', endpoint: 'models', op: 'list' };
    return null;
  }
  m = /\/models\/([^/:]+):(generateContent|streamGenerateContent|countTokens|embedContent|batchEmbedContents)$/.exec(p);
  if (m) return { provider: 'gemini', op: m[2], model: decodeSeg(m[1]), endpoint: m[2] === 'countTokens' ? 'count' : /embed/i.test(m[2]) ? 'embeddings' : 'chat' };
  const dep = /\/deployments\/([^/]+)\//.exec(p);
  const deployment = dep ? decodeURIComponent(dep[1]) : '';
  if (/\/chat\/completions$/.test(p)) return { provider: 'openai', endpoint: 'chat', deployment };
  if (/\/embeddings$/.test(p) && !/\/api\/embeddings$/.test(p)) return { provider: 'openai', endpoint: 'embeddings', deployment };
  if (/\/images\/generations$/.test(p)) return { provider: 'openai', endpoint: 'images', deployment };   // v3.5
  if (/\/responses$/.test(p)) return { provider: 'openai', endpoint: 'chat', codec: 'responses', deployment };
  if (/\/v1\/messages\/count_tokens$/.test(p)) return { provider: 'anthropic', endpoint: 'count' };
  if (/\/v1\/messages$/.test(p)) return { provider: 'anthropic', endpoint: 'chat' };
  if ((m = /\/api\/(chat|generate|embed|embeddings|show)$/.exec(p))) return { provider: 'ollama', codec: 'ollama', op: m[1], endpoint: m[1] === 'show' ? 'models' : /embed/.test(m[1]) ? 'embeddings' : 'chat' };
  return null;
}
// a GET /models on a known host: which provider's listing format?
function listingProvider(k, u, fallback) {
  if (!k) return fallback || 'openai';
  if (k.allow.includes('anthropic')) return 'anthropic';
  if (k.allow.includes('ollama')) return 'ollama';
  if (k.allow.includes('gemini')) return /\/openai\//.test(u.pathname) ? 'openai' : 'gemini';
  return 'openai';
}

// does the BODY look like what the path claims? (used for unknown hosts only)
function sniff(provider, endpoint, b) {
  if (!isObj(b)) return false;
  if (provider === 'openai') return endpoint === 'embeddings' ? b.input != null : endpoint === 'images' ? typeof b.prompt === 'string' : Array.isArray(b.messages);
  if (provider === 'anthropic') return endpoint === 'count' ? Array.isArray(b.messages) : Array.isArray(b.messages) && typeof b.max_tokens === 'number';
  if (provider === 'gemini') return endpoint === 'embeddings' ? b.content != null || Array.isArray(b.requests) : endpoint === 'count' ? Array.isArray(b.contents) || isObj(b.generateContentRequest) : Array.isArray(b.contents);
  if (provider === 'ollama') return typeof b.model === 'string' && (Array.isArray(b.messages) || typeof b.prompt === 'string' || b.input != null || endpoint === 'models');
  return false;
}

function normalizeDetectConfig(c, base) {
  let providers = null;
  if (Array.isArray(c.providers)) providers = new Set(c.providers.map(String));
  else if (typeof c.providers === 'string' && c.providers !== 'auto') providers = new Set([c.providers]);
  const baseUrls = [].concat(c.baseUrls || c.baseUrl || []).filter(Boolean).map((b) => {
    const url = new URL(typeof b === 'string' ? b : b.url, base);
    return { url, provider: typeof b === 'object' && b.provider ? String(b.provider) : '' };
  });
  if (c.ollama === true) for (const h of ['http://localhost:11434', 'http://127.0.0.1:11434']) baseUrls.push({ url: new URL(h), provider: '' });   // the player's "Ollama" is BYOB
  const excludeHosts = new Set([].concat(c.excludeHosts || [], c.includeOpenAI === false ? ['api.openai.com'] : []).map((h) => String(h).toLowerCase()));
  return { providers, baseUrls, excludeHosts, interceptUnknown: !!c.interceptUnknown, includeLocal: !!c.includeLocal, listings: c.models !== 'passthrough' };
}

/**
 * detectProvider({ url, method, body }, config) -> { provider, endpoint, tier, via, host, label, ... } | null
 *   tier 1: known host, or a listed base URL        tier 2: unknown host, LLM-shaped path AND matching body (needs interceptUnknown: true)
 * Pure function: no network, no side effects. Exposed for diagnostics (BringYourOwnBrainWeb.detectProvider) and tests.
 */
function detectProvider(req, config) {
  const cfg = config && config._normalized ? config : normalizeDetectConfig(config || {}, (globalThis.location && globalThis.location.href) || 'http://localhost/');
  const method = String((req && req.method) || 'POST').toUpperCase();
  if (method !== 'POST' && method !== 'GET') return null;
  let u; try { u = new URL(String(req.url), (globalThis.location && globalThis.location.href) || 'http://localhost/'); } catch { return null; }
  const shape = classifyPath(u.pathname, method);
  if (!shape) return null;
  if (shape.endpoint === 'models' && !cfg.listings) return null;
  const host = u.hostname.toLowerCase();
  if (cfg.excludeHosts.has(host)) return null;
  const allowed = (prov) => !cfg.providers || cfg.providers.has(prov);
  const out = (prov, tier, via, label) => ({ ...shape, provider: prov, tier, via, host, label: label || host });
  for (const b of cfg.baseUrls) {                                           // you named this URL: your decision, local hosts included
    if (u.origin !== b.url.origin) continue;
    const prefix = b.url.pathname.replace(/\/+$/, '');
    if (prefix && !(u.pathname === prefix || u.pathname.startsWith(prefix + '/'))) continue;
    if (b.provider && shape.provider !== 'any' && b.provider !== shape.provider) continue;
    const prov = shape.provider === 'any' ? (b.provider || 'openai') : shape.provider;
    return allowed(prov) ? out(prov, 1, 'baseUrl') : null;
  }
  const k = knownHost(host);
  if (k) {
    const prov = shape.provider === 'any' ? listingProvider(k, u) : shape.provider;
    return k.allow.includes(prov) && allowed(prov) ? out(prov, 1, 'host', k.label) : null;
  }
  // tier 2: unknown hosts, POST only, body must confirm; Ollama's generic /api/* paths only on Ollama's own port
  if (method !== 'POST' || shape.provider === 'any' || !allowed(shape.provider)) return null;
  if (shape.provider === 'ollama' && u.port !== '11434') return null;
  if (cfg.interceptUnknown && (cfg.includeLocal || !isLocalHost(host)) && sniff(shape.provider, shape.endpoint, req.body)) return out(shape.provider, 2, 'path');
  return null;
}

// ---------------------------------------------------------------------------------------------------------------------------
// normalized request (what every codec produces and the core consumes)
function blankRequest(provider, endpoint) {
  return { provider, endpoint, model: '', stream: false, messages: [], hasImage: false, imageCount: 0, maxTokens: 0, temperature: undefined, stop: [],
    tools: { requested: false, history: false, defs: [], choice: 'auto', parallel: true, unsupported: [], legacy: false, emulate: false }, unsupportedMedia: [], json: { mode: 'none' }, includeUsage: false, ignored: [], inputs: [], encodingFormat: 'float', dimensions: 0, countMessages: null, extra: {} };
}
const pushIgnored = (n, body, keys) => { for (const k of keys) if (body[k] !== undefined && body[k] !== null) n.ignored.push(k); };
const joinText = (parts) => parts.filter((p) => typeof p === 'string' && p).join('\n');
// the text of a tool result / message content that may be a string, an array of parts / blocks, or any JSON value
const contentText = (c) => (typeof c === 'string' ? c : Array.isArray(c) ? joinText(c.map((p) => (typeof p === 'string' ? p : isObj(p) && typeof p.text === 'string' ? p.text : ''))) : c == null ? '' : JSON.stringify(c));
const toolsWanted = (n) => { if ((n.tools.defs.length || n.tools.unsupported.length) && n.tools.choice !== 'none') n.tools.requested = true; };

// error code -> HTTP status + kind (kinds are mapped to each provider's own error vocabulary)
function errInfo(err) {
  const code = String((err && err.code) || '');
  // v3.3: the extension is installing a model for this role right now (autoManageModels): a retryable 503, so cloud SDKs retry on their own
  if (err && err.installing === true) return { status: 503, kind: 'unavailable', code: 'model_installing', retryAfter: 30 };
  if (/^(no_model_for_role|model_not_found|model_not_installed)$/.test(code)) return { status: 404, kind: 'notfound', code };
  if (/^(context_exceeded|context_too_small|model_mismatch|request_too_large|invalid_request|unsupported_feature|unknown_role)$/.test(code)) return { status: 400, kind: 'invalid', code: code === 'context_exceeded' ? 'context_length_exceeded' : code };
  if (/^(memory_budget|memory_busy|not_connected|backend_unavailable|native_unavailable|native_disconnected|NO_MODEL|NOT_INSTALLED)$/.test(code)) return { status: 503, kind: 'unavailable', code };
  return { status: 500, kind: 'server', code: code || 'local_model_error' };
}

// ---------------------------------------------------------------------------------------------------------------------------
// CODEC: OpenAI-compatible  (OpenAI, Azure OpenAI, Grok / xAI, Groq, Mistral, DeepSeek, Together, OpenRouter, Gemini's compat layer, ...)
const IGNORED_OPENAI = ['top_p', 'frequency_penalty', 'presence_penalty', 'logprobs', 'top_logprobs', 'logit_bias', 'seed', 'user', 'store', 'metadata', 'reasoning_effort', 'service_tier', 'parallel_tool_calls', 'prediction', 'modalities', 'audio'];
const sse = (obj) => 'data: ' + JSON.stringify(obj) + '\n\n';

function embeddingInputs(input) {
  if (typeof input === 'string') return [input];
  if (Array.isArray(input) && input.every((x) => typeof x === 'string')) return input.slice();
  throw new Unsupported('token_input', 'Token-array embedding input is not supported; send text.');
}

const openaiCodec = {
  id: 'openai',
  parse(shape, body) {
    const n = blankRequest('openai', shape.endpoint);
    n.model = str(body.model) || shape.deployment || '';
    if (shape.endpoint === 'images') {                                // v3.5: OpenAI images (gpt-image-1 / dall-e request shape)
      const prompt = str(body.prompt);
      if (!prompt.trim() || prompt.length > 16000) throw new BadRequest('prompt must be 1 to 16000 characters', 'prompt');
      const size = body.size == null || body.size === 'auto' ? '' : str(body.size);
      const m = /^(\d{2,4})x(\d{2,4})$/.exec(size);
      if (size && (!m || +m[1] < 64 || +m[2] < 64 || +m[1] > 2048 || +m[2] > 2048)) throw new BadRequest('size must look like 1024x1024 (64 to 2048 per side) or "auto"', 'size');
      const count = body.n == null ? 1 : Number(body.n);
      if (!Number.isInteger(count) || count < 1 || count > 4) throw new BadRequest('n must be 1 to 4 for a local image model', 'n');
      const fmt = body.response_format == null ? (/^gpt-image/i.test(n.model) ? 'b64_json' : 'url') : str(body.response_format);   // OpenAI's own defaults
      if (fmt !== 'b64_json' && fmt !== 'url') throw new BadRequest('response_format must be "b64_json" or "url"', 'response_format');
      n.image = { prompt, ...(size ? { size } : {}), n: count };
      for (const k of ['seed', 'steps', 'cfg_scale', 'strength']) if (typeof body[k] === 'number' && Number.isFinite(body[k])) n.image[k] = body[k];
      if (typeof body.negative_prompt === 'string' && body.negative_prompt) n.image.negative_prompt = body.negative_prompt;
      n.responseFormat = fmt;
      pushIgnored(n, body, ['quality', 'style', 'background', 'moderation', 'output_compression', 'user']);
      return n;
    }
    if (shape.endpoint === 'embeddings') {
      if (body.input == null) throw new BadRequest('input is required', 'input');
      n.inputs = embeddingInputs(body.input);
      n.encodingFormat = body.encoding_format === 'base64' ? 'base64' : 'float';   // the official Node SDK asks for base64 by default
      n.dimensions = posInt(body.dimensions);
      return n;
    }
    if (!Array.isArray(body.messages)) throw new BadRequest('messages must be an array', 'messages');
    n.stream = body.stream === true;
    n.includeUsage = !!(body.stream_options && body.stream_options.include_usage);
    n.maxTokens = posInt(body.max_completion_tokens ?? body.max_tokens);
    n.temperature = typeof body.temperature === 'number' ? body.temperature : undefined;
    n.stop = toList(body.stop).filter((s) => typeof s === 'string' && s).slice(0, 16);
    for (const m of body.messages) {
      if (!isObj(m)) continue;
      let role = str(m.role) || 'user';
      if (role === 'tool' || role === 'function') { n.tools.history = true; n.messages.push({ role: 'tool', toolCallId: str(m.tool_call_id), name: str(m.name), content: contentText(m.content) }); continue; }
      let toolCalls;
      if (Array.isArray(m.tool_calls) && m.tool_calls.length) { n.tools.history = true; toolCalls = m.tool_calls.filter(isObj).map((tc) => ({ id: str(tc.id), name: str(isObj(tc.function) ? tc.function.name : ''), arguments: argsObject(isObj(tc.function) ? tc.function.arguments : null) })); }
      else if (m.function_call) { n.tools.history = true; const fc = isObj(m.function_call) ? m.function_call : {}; toolCalls = [{ id: '', name: str(fc.name), arguments: argsObject(fc.arguments) }]; }
      if (role === 'developer') role = 'system';
      let content = m.content, parts, hasImg = false;
      if (Array.isArray(content)) {
        const texts = []; parts = [];
        for (const p of content) {
          if (typeof p === 'string') { texts.push(p); parts.push({ type: 'text', text: p }); }
          else if (isObj(p) && (p.type === 'image_url' || p.type === 'input_image')) { n.hasImage = hasImg = true; n.imageCount++; parts.push({ type: 'image_url', image_url: isObj(p.image_url) ? p.image_url : { url: str(p.image_url) } }); }
          else if (isObj(p) && (p.type === 'input_audio' || p.type === 'file')) n.unsupportedMedia.push(p.type);
          else if (isObj(p) && typeof p.text === 'string') { texts.push(p.text); parts.push({ type: 'text', text: p.text }); }
        }
        content = joinText(texts);
      }
      n.messages.push({ role, content: content == null ? '' : str(content), parts: hasImg ? parts : undefined, toolCalls });
    }
    for (const t of toList(body.tools)) {
      if (isObj(t) && t.type === 'function' && isObj(t.function) && t.function.name) n.tools.defs.push({ name: str(t.function.name), description: str(t.function.description), parameters: t.function.parameters });
      else if (isObj(t)) n.tools.unsupported.push(str(t.type) || 'tool');                // built-in / hosted tools (web_search, file_search, custom, ...)
    }
    if (!n.tools.defs.length && !n.tools.unsupported.length) {                            // the deprecated `functions` API
      for (const f of toList(body.functions)) if (isObj(f) && f.name) n.tools.defs.push({ name: str(f.name), description: str(f.description), parameters: f.parameters });
      n.tools.legacy = n.tools.defs.length > 0;
    }
    const choice = body.tool_choice !== undefined ? body.tool_choice : body.function_call;
    if (choice === 'none') n.tools.choice = 'none';
    else if (choice === 'required') n.tools.choice = 'required';
    else if (isObj(choice)) { const nm = isObj(choice.function) ? choice.function.name : choice.name; if (nm) n.tools.choice = { name: str(nm) }; }
    if (body.parallel_tool_calls === false) n.tools.parallel = false;
    toolsWanted(n);
    const rf = body.response_format;
    if (isObj(rf) && rf.type === 'json_object') n.json = { mode: 'object' };
    else if (isObj(rf) && rf.type === 'json_schema') n.json = { mode: 'schema', schema: rf.json_schema && rf.json_schema.schema };
    pushIgnored(n, body, IGNORED_OPENAI);
    if (numOr(body.n, 1) > 1) n.ignored.push('n');
    return n;
  },
  respond: {
    json(n, r, s) {
      const calls = r.toolCalls || [];
      const message = { role: 'assistant', content: calls.length && !r.text ? null : r.text, refusal: null };
      if (r.reasoning) message.reasoning_content = r.reasoning;            // the field DeepSeek / llama.cpp / vLLM use; SDKs that do not know it ignore it
      let finish = r.finish === 'length' ? 'length' : 'stop';
      if (calls.length && n.tools.legacy) { message.function_call = { name: calls[0].name, arguments: JSON.stringify(calls[0].arguments) }; finish = 'function_call'; }
      else if (calls.length) { message.tool_calls = calls.map((c) => ({ id: 'call_' + c.id, type: 'function', function: { name: c.name, arguments: JSON.stringify(c.arguments) } })); finish = 'tool_calls'; }
      return { id: s.id, object: 'chat.completion', created: s.created, model: s.model,
        choices: [{ index: 0, message, finish_reason: finish, logprobs: null }],
        usage: { prompt_tokens: r.usage.p, completion_tokens: r.usage.c, total_tokens: r.usage.p + r.usage.c } };
    },
    images(n, images, s) {                                            // v3.5: b64_json, or a data: URL for response_format "url" (nothing is hosted)
      return { created: s.created, data: images.map((im) => (n.responseFormat === 'url' ? { url: 'data:' + im.mime + ';base64,' + im.b64 } : { b64_json: im.b64 })), output_format: (images[0] && images[0].mime || 'image/png').split('/')[1] };
    },
    embeddings(n, vectors, usage, s) {
      return { object: 'list', model: s.model, usage: { prompt_tokens: usage, total_tokens: usage },
        data: vectors.map((v, i) => ({ object: 'embedding', index: i, embedding: n.encodingFormat === 'base64' ? f32ToBase64(v) : v })) };
    },
    stream: {
      contentType: 'text/event-stream; charset=utf-8',
      base: (s) => ({ id: s.id, object: 'chat.completion.chunk', created: s.created, model: s.model }),
      start(n, s) { return sse({ ...this.base(s), choices: [{ index: 0, delta: { role: 'assistant', content: '' }, finish_reason: null }] }); },
      delta(n, s, text) { return sse({ ...this.base(s), choices: [{ index: 0, delta: { content: text }, finish_reason: null }] }); },
      reasoning(n, s, text) { return sse({ ...this.base(s), choices: [{ index: 0, delta: { reasoning_content: text }, finish_reason: null }] }); },
      tool(n, s, c, i) {                                         // the same two-step shape OpenAI streams: name first, then the arguments
        const args = JSON.stringify(c.arguments);
        if (n.tools.legacy) return i ? '' : sse({ ...this.base(s), choices: [{ index: 0, delta: { function_call: { name: c.name, arguments: '' } }, finish_reason: null }] })
          + sse({ ...this.base(s), choices: [{ index: 0, delta: { function_call: { arguments: args } }, finish_reason: null }] });
        return sse({ ...this.base(s), choices: [{ index: 0, delta: { tool_calls: [{ index: i, id: 'call_' + c.id, type: 'function', function: { name: c.name, arguments: '' } }] }, finish_reason: null }] })
          + sse({ ...this.base(s), choices: [{ index: 0, delta: { tool_calls: [{ index: i, function: { arguments: args } }] }, finish_reason: null }] });
      },
      end(n, s, r) {
        const fin = (r.toolCalls || []).length ? (n.tools.legacy ? 'function_call' : 'tool_calls') : r.finish === 'length' ? 'length' : 'stop';
        let out = sse({ ...this.base(s), model: s.model, choices: [{ index: 0, delta: {}, finish_reason: fin }] });
        if (n.includeUsage) out += sse({ ...this.base(s), choices: [], usage: { prompt_tokens: r.usage.p, completion_tokens: r.usage.c, total_tokens: r.usage.p + r.usage.c } });
        return out + 'data: [DONE]\n\n';
      },
      error(n, s, err) { const e = errInfo(err); return sse({ error: { message: err.message, type: e.kind === 'invalid' || e.kind === 'notfound' ? 'invalid_request_error' : 'server_error', param: null, code: e.code } }) + 'data: [DONE]\n\n'; }
    },
    error(err) {
      const e = errInfo(err);
      return { status: e.status, body: { error: { message: (err && err.message) || 'Local model error', type: e.kind === 'invalid' || e.kind === 'notfound' ? 'invalid_request_error' : 'server_error', param: (err && err.param) || null, code: e.code } } };
    },
    models(n, list, s) {
      const one = (m) => ({ id: m.id, object: 'model', created: s.created, owned_by: 'byob-local' });
      return n.extra.op === 'get' ? one({ id: n.model }) : { object: 'list', data: list.map(one) };   // any name is served (it routes to the role), so a lookup never 404s
    }
  }
};

// ---------------------------------------------------------------------------------------------------------------------------
// CODEC: Anthropic Messages API (/v1/messages, /v1/messages/count_tokens)
const ev = (name, obj) => 'event: ' + name + '\ndata: ' + JSON.stringify(obj) + '\n\n';
const anthropicCodec = {
  id: 'anthropic',
  parse(shape, body) {
    const n = blankRequest('anthropic', shape.endpoint);
    n.model = str(body.model);
    if (!Array.isArray(body.messages)) throw new BadRequest('messages: Input should be a valid list', 'messages');
    n.stream = body.stream === true;
    n.maxTokens = posInt(body.max_tokens);
    n.temperature = typeof body.temperature === 'number' ? body.temperature : undefined;
    n.stop = toList(body.stop_sequences).filter((s) => typeof s === 'string' && s).slice(0, 16);
    const sys = typeof body.system === 'string' ? body.system : Array.isArray(body.system) ? joinText(body.system.map((b) => (isObj(b) ? b.text : b))) : '';
    if (sys) n.messages.push({ role: 'system', content: sys });
    for (const m of body.messages) {
      if (!isObj(m)) continue;
      const role = m.role === 'assistant' ? 'assistant' : 'user';
      let content = m.content, parts, hasImg = false;
      const calls = [], results = [];
      if (Array.isArray(content)) {
        const texts = []; parts = [];
        for (const b of content) {
          if (typeof b === 'string') { texts.push(b); parts.push({ type: 'text', text: b }); }
          else if (!isObj(b)) continue;
          else if (b.type === 'text' && typeof b.text === 'string') { texts.push(b.text); parts.push({ type: 'text', text: b.text }); }
          else if (b.type === 'image') {
            n.hasImage = hasImg = true; n.imageCount++;
            const src = isObj(b.source) ? b.source : {};
            parts.push({ type: 'image_url', image_url: { url: src.type === 'base64' ? 'data:' + str(src.media_type) + ';base64,' + str(src.data) : str(src.url) } });
          }
          else if (b.type === 'tool_use') { n.tools.history = true; calls.push({ id: str(b.id), name: str(b.name), arguments: argsObject(b.input) }); }
          else if (b.type === 'tool_result') { n.tools.history = true; results.push({ role: 'tool', toolCallId: str(b.tool_use_id), content: contentText(b.content), isError: b.is_error === true }); }
          else if (/tool_use$|tool_result$/.test(str(b.type))) n.tools.history = true;           // server / MCP tool blocks: nothing a local model can replay
          else if (b.type === 'document') n.unsupportedMedia.push('document');
          // thinking / redacted_thinking blocks are dropped
        }
        content = joinText(texts);
      }
      for (const r of results) n.messages.push(r);                                          // tool results come first in a user turn
      content = content == null ? '' : str(content);
      if (role === 'assistant' || content || hasImg || !results.length) n.messages.push({ role, content, parts: hasImg ? parts : undefined, toolCalls: calls.length ? calls : undefined });
    }
    for (const t of toList(body.tools)) {
      if (isObj(t) && t.name && (t.type == null || t.type === 'custom')) n.tools.defs.push({ name: str(t.name), description: str(t.description), parameters: t.input_schema });
      else if (isObj(t)) n.tools.unsupported.push(str(t.type) || str(t.name) || 'tool');    // Anthropic-hosted tools: web_search, code_execution, bash, ...
    }
    const tc = isObj(body.tool_choice) ? body.tool_choice : {};
    if (tc.type === 'none') n.tools.choice = 'none'; else if (tc.type === 'any') n.tools.choice = 'required'; else if (tc.type === 'tool' && tc.name) n.tools.choice = { name: str(tc.name) };
    if (tc.disable_parallel_tool_use === true) n.tools.parallel = false;
    toolsWanted(n);
    n.extra.thinking = isObj(body.thinking) && (body.thinking.type === 'enabled' || body.thinking.type === 'adaptive');
    pushIgnored(n, body, ['top_p', 'top_k', 'metadata', 'service_tier', 'container', 'mcp_servers']);
    return n;
  },
  respond: {
    json(n, r, s) {
      const calls = r.toolCalls || [], content = [];
      if (r.reasoning && n.extra.thinking) content.push({ type: 'thinking', thinking: r.reasoning, signature: '' });
      if (r.text || !calls.length) content.push({ type: 'text', text: r.text });
      for (const c of calls) content.push({ type: 'tool_use', id: 'toolu_' + c.id, name: c.name, input: c.arguments });
      return { id: s.id, type: 'message', role: 'assistant', model: s.model, content,
        stop_reason: calls.length ? 'tool_use' : r.stopSeq ? 'stop_sequence' : r.finish === 'length' ? 'max_tokens' : 'end_turn', stop_sequence: calls.length ? null : r.stopSeq || null,
        usage: { input_tokens: r.usage.p, output_tokens: r.usage.c } };
    },
    count(n, tokens) { return { input_tokens: tokens }; },
    stream: {
      contentType: 'text/event-stream; charset=utf-8',
      // content blocks are opened as they are needed: thinking, text and tool_use blocks each get the next index (a plain reply is block 0, text)
      _open(s, block) { s.blk = (s.blk ?? -1) + 1; s.open = block.type; return ev('content_block_start', { type: 'content_block_start', index: s.blk, content_block: block }); },
      _close(s) {
        if (!s.open) return '';
        const sig = s.open === 'thinking' ? ev('content_block_delta', { type: 'content_block_delta', index: s.blk, delta: { type: 'signature_delta', signature: '' } }) : '';
        s.open = null; return sig + ev('content_block_stop', { type: 'content_block_stop', index: s.blk });
      },
      start(n, s) {
        const lazy = n.tools.emulate || n.extra.thinking;
        return ev('message_start', { type: 'message_start', message: { id: s.id, type: 'message', role: 'assistant', model: s.model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: s.promptEstimate, output_tokens: 1 } } })
          + (lazy ? '' : this._open(s, { type: 'text', text: '' }))
          + ev('ping', { type: 'ping' });
      },
      delta(n, s, text) { return (s.open === 'text' ? '' : this._close(s) + this._open(s, { type: 'text', text: '' })) + ev('content_block_delta', { type: 'content_block_delta', index: s.blk, delta: { type: 'text_delta', text } }); },
      reasoning(n, s, text) {
        if (!n.extra.thinking) return '';                           // only shown when the request enabled thinking, like the real API
        return (s.open === 'thinking' ? '' : this._close(s) + this._open(s, { type: 'thinking', thinking: '' })) + ev('content_block_delta', { type: 'content_block_delta', index: s.blk, delta: { type: 'thinking_delta', thinking: text } });
      },
      tool(n, s, c) {
        return this._close(s) + this._open(s, { type: 'tool_use', id: 'toolu_' + c.id, name: c.name, input: {} })
          + ev('content_block_delta', { type: 'content_block_delta', index: s.blk, delta: { type: 'input_json_delta', partial_json: JSON.stringify(c.arguments) } }) + this._close(s);
      },
      end(n, s, r) {
        const calls = (r.toolCalls || []).length;
        return (s.blk == null ? this._open(s, { type: 'text', text: '' }) : '') + this._close(s)
          + ev('message_delta', { type: 'message_delta', delta: { stop_reason: calls ? 'tool_use' : r.stopSeq ? 'stop_sequence' : r.finish === 'length' ? 'max_tokens' : 'end_turn', stop_sequence: calls ? null : r.stopSeq || null }, usage: { output_tokens: r.usage.c } })
          + ev('message_stop', { type: 'message_stop' });
      },
      error(n, s, err) { const e = errInfo(err); return ev('error', { type: 'error', error: { type: ANTHROPIC_ERR[e.kind], message: err.message } }); }
    },
    error(err) { const e = errInfo(err); return { status: e.status === 503 ? 529 : e.status, body: { type: 'error', error: { type: ANTHROPIC_ERR[e.kind], message: (err && err.message) || 'Local model error' } } }; },
    models(n, list, s) {
      const one = (m) => ({ type: 'model', id: m.id, display_name: m.name || m.id, created_at: new Date(s.created * 1000).toISOString() });
      if (n.extra.op === 'get') return one({ id: n.model });
      const data = list.map(one);
      return { data, has_more: false, first_id: data.length ? data[0].id : null, last_id: data.length ? data[data.length - 1].id : null };
    }
  }
};
const ANTHROPIC_ERR = { invalid: 'invalid_request_error', notfound: 'not_found_error', unavailable: 'overloaded_error', server: 'api_error' };

// ---------------------------------------------------------------------------------------------------------------------------
// CODEC: Google Gemini / Vertex (:generateContent, :streamGenerateContent, :countTokens, :embedContent, :batchEmbedContents)
const GEMINI_STATUS = { invalid: 'INVALID_ARGUMENT', notfound: 'NOT_FOUND', unavailable: 'UNAVAILABLE', server: 'INTERNAL' };
function geminiParts(parts, n, texts, ps, calls, results) {  // ps (optional) collects OpenAI-style parts for the vision route; calls / results collect tool history; true if an image was seen
  let img = false;
  for (const p of toList(parts)) {
    if (typeof p === 'string') { texts.push(p); if (ps) ps.push({ type: 'text', text: p }); continue; }
    if (!isObj(p)) continue;
    if (typeof p.text === 'string') { texts.push(p.text); if (ps) ps.push({ type: 'text', text: p.text }); }
    const inl = p.inlineData || p.inline_data;
    const file = p.fileData || p.file_data;
    if (isObj(inl)) {
      const mime = str(inl.mimeType || inl.mime_type);
      if (/^image\//i.test(mime)) { n.hasImage = img = true; n.imageCount++; if (ps) ps.push({ type: 'image_url', image_url: { url: 'data:' + mime + ';base64,' + str(inl.data) } }); } else n.unsupportedMedia.push(mime || 'media');
    } else if (isObj(file)) n.unsupportedMedia.push(str(file.mimeType || file.mime_type) || 'file');     // a cloud file URI: nothing a local model can fetch
    const fc = p.functionCall || p.function_call, fr = p.functionResponse || p.function_response;
    if (fc || fr) n.tools.history = true;
    if (isObj(fc) && calls) calls.push({ id: str(fc.id), name: str(fc.name), arguments: argsObject(fc.args) });
    if (isObj(fr) && results) results.push({ role: 'tool', toolCallId: str(fr.id), name: str(fr.name), content: JSON.stringify(fr.response ?? {}) });
  }
  return img;
}
const geminiSse = (obj) => 'data: ' + JSON.stringify(obj) + '\r\n\r\n';
const geminiUsage = (r) => ({ promptTokenCount: r.usage.p, candidatesTokenCount: r.usage.c, totalTokenCount: r.usage.p + r.usage.c });
const geminiCodec = {
  id: 'gemini',
  parse(shape, body, url) {
    const n = blankRequest('gemini', shape.endpoint);
    n.model = shape.model;
    n.stream = shape.op === 'streamGenerateContent';
    n.extra.sseAlt = !!(url && url.searchParams && url.searchParams.get('alt') === 'sse');
    if (shape.endpoint === 'embeddings') {
      const texts = [];
      const reqs = shape.op === 'batchEmbedContents' ? toList(body.requests) : [body];
      for (const r of reqs) { const t = []; geminiParts(isObj(r) && isObj(r.content) ? r.content.parts : [], n, t); texts.push(t.join('\n')); }
      if (!texts.length || shape.op === 'batchEmbedContents' && !Array.isArray(body.requests)) throw new BadRequest('content is required');
      n.inputs = texts; n.extra.batch = shape.op === 'batchEmbedContents';
      n.dimensions = posInt(isObj(body) ? body.outputDimensionality : 0);
      return n;
    }
    const src = shape.endpoint === 'count' && isObj(body.generateContentRequest) ? body.generateContentRequest : body;
    const contents = src.contents;
    if (!Array.isArray(contents)) throw new BadRequest('contents is required', 'contents');
    const si = src.systemInstruction || src.system_instruction;
    if (si) { const t = []; geminiParts(isObj(si) ? si.parts : si, n, t); if (t.length) n.messages.push({ role: 'system', content: t.join('\n') }); }
    for (const c of contents) {
      if (!isObj(c)) continue;
      const texts = [], ps = [], calls = [], results = []; const img = geminiParts(c.parts, n, texts, ps, calls, results);
      for (const r of results) n.messages.push(r);
      const role = c.role === 'model' ? 'assistant' : 'user', content = texts.join('\n');
      if (role === 'assistant' || content || img || !results.length) n.messages.push({ role, content, parts: img ? ps : undefined, toolCalls: calls.length ? calls : undefined });
    }
    const gc = src.generationConfig || src.generation_config || {};
    n.maxTokens = posInt(gc.maxOutputTokens ?? gc.max_output_tokens);
    n.temperature = typeof gc.temperature === 'number' ? gc.temperature : undefined;
    n.stop = toList(gc.stopSequences ?? gc.stop_sequences).filter((s) => typeof s === 'string' && s).slice(0, 16);
    const mime = gc.responseMimeType ?? gc.response_mime_type;
    if (mime === 'application/json') n.json = { mode: gc.responseSchema || gc.response_schema ? 'schema' : 'object', schema: gc.responseSchema || gc.response_schema };
    for (const t of toList(src.tools)) {
      if (!isObj(t)) continue;
      const decl = t.functionDeclarations || t.function_declarations;
      for (const d of toList(decl)) if (isObj(d) && d.name) n.tools.defs.push({ name: str(d.name), description: str(d.description), parameters: d.parameters || d.parametersJsonSchema || d.parameters_json_schema });
      for (const k of Object.keys(t)) if (k !== 'functionDeclarations' && k !== 'function_declarations') n.tools.unsupported.push(k);   // googleSearch, codeExecution, urlContext, ...
    }
    const tcfg = src.toolConfig || src.tool_config;
    const fcc = tcfg && (tcfg.functionCallingConfig || tcfg.function_calling_config);
    const mode = fcc && str(fcc.mode).toUpperCase();
    const allowed = fcc ? toList(fcc.allowedFunctionNames || fcc.allowed_function_names).map(String) : [];
    if (allowed.length) n.tools.defs = n.tools.defs.filter((d) => allowed.includes(d.name));
    if (mode === 'NONE') n.tools.choice = 'none';
    else if (mode === 'ANY') n.tools.choice = allowed.length === 1 ? { name: allowed[0] } : 'required';
    toolsWanted(n);
    const think = gc.thinkingConfig || gc.thinking_config;
    n.extra.thinking = isObj(think) && (think.includeThoughts === true || think.include_thoughts === true);
    for (const k of ['topP', 'top_p', 'topK', 'top_k', 'candidateCount', 'presencePenalty', 'frequencyPenalty', 'seed', 'responseLogprobs']) if (gc[k] !== undefined && !(k === 'candidateCount' && numOr(gc[k], 1) <= 1)) n.ignored.push(k);
    if (src.safetySettings || src.safety_settings) n.ignored.push('safetySettings');
    return n;
  },
  respond: {
    json(n, r, s) {
      const calls = r.toolCalls || [], parts = [];
      if (r.reasoning && n.extra.thinking) parts.push({ text: r.reasoning, thought: true });
      if (r.text || !calls.length) parts.push({ text: r.text });
      for (const c of calls) parts.push({ functionCall: { name: c.name, args: c.arguments } });
      return { candidates: [{ content: { role: 'model', parts }, finishReason: r.finish === 'length' && !calls.length ? 'MAX_TOKENS' : 'STOP', index: 0 }], usageMetadata: geminiUsage(r), modelVersion: s.model };
    },
    count(n, tokens) { return { totalTokens: tokens }; },
    embeddings(n, vectors) { return n.extra.batch ? { embeddings: vectors.map((values) => ({ values })) } : { embedding: { values: vectors[0] } }; },
    stream: {
      contentType(n) { return n.extra.sseAlt ? 'text/event-stream' : 'application/json; charset=UTF-8'; },
      chunk(n, s, parts, final, r) {
        const c = { candidates: [{ content: { role: 'model', parts }, index: 0 }], modelVersion: s.model };
        if (final) { c.candidates[0].finishReason = r.finish === 'length' && !(r.toolCalls || []).length ? 'MAX_TOKENS' : 'STOP'; c.usageMetadata = geminiUsage(r); }
        return c;
      },
      frame(n, s, obj) {                                    // SSE (?alt=sse) or the legacy streamed JSON array
        if (n.extra.sseAlt) return geminiSse(obj);
        const sep = s.sent++ ? ',\n' : '[\n';
        return sep + JSON.stringify(obj);
      },
      start(n, s) { return ''; },
      delta(n, s, text) { return this.frame(n, s, this.chunk(n, s, [{ text }], false)); },
      reasoning(n, s, text) { return n.extra.thinking ? this.frame(n, s, this.chunk(n, s, [{ text, thought: true }], false)) : ''; },
      tool(n, s, c) { return this.frame(n, s, this.chunk(n, s, [{ functionCall: { name: c.name, args: c.arguments } }], false)); },
      end(n, s, r) { return this.frame(n, s, this.chunk(n, s, [{ text: '' }], true, r)) + (n.extra.sseAlt ? '' : '\n]'); },
      error(n, s, err) { const e = errInfo(err); const obj = { error: { code: e.status, message: err.message, status: GEMINI_STATUS[e.kind] } }; return n.extra.sseAlt ? geminiSse(obj) : (s.sent ? ',\n' : '[\n') + JSON.stringify(obj) + '\n]'; }
    },
    error(err) { const e = errInfo(err); return { status: e.status, body: { error: { code: e.status, message: (err && err.message) || 'Local model error', status: GEMINI_STATUS[e.kind] } } }; },
    models(n, list) {
      const one = (m) => ({ name: 'models/' + String(m.id).replace(/^models\//, ''), displayName: m.name || m.id, description: 'Served by bringYourOwnBrain on this device',
        inputTokenLimit: m.contextWindow || undefined, outputTokenLimit: 1024,
        supportedGenerationMethods: m.kind === 'embeddings' ? ['embedContent', 'batchEmbedContents'] : ['generateContent', 'streamGenerateContent', 'countTokens'] });
      return n.extra.op === 'get' ? one({ id: n.model }) : { models: list.map(one) };
    }
  }
};

// ---------------------------------------------------------------------------------------------------------------------------
// CODEC: OpenAI Responses API (/v1/responses), v3.2. Stateless by nature here; previous_response_id is served from a small in-memory store
// (per createFetch instance, last 100 responses, only while the page is open).
const RESPONSES_STORE_MAX = 100;
function responsesOutput(n, r, s) {
  const calls = r.toolCalls || [], out = [];
  if (r.reasoning) out.push({ type: 'reasoning', id: 'rs_' + s.rid, summary: [], content: [{ type: 'reasoning_text', text: r.reasoning }] });
  if (r.text || !calls.length) out.push({ type: 'message', id: 'msg_' + s.rid, status: 'completed', role: 'assistant', content: [{ type: 'output_text', text: r.text, annotations: [], logprobs: [] }] });
  for (const c of calls) out.push({ type: 'function_call', id: 'fc_' + c.id, call_id: 'call_' + c.id, name: c.name, arguments: JSON.stringify(c.arguments), status: 'completed' });
  return out;
}
function responsesObject(n, r, s, output, status) {
  const incomplete = status === 'incomplete';
  return { id: s.id, object: 'response', created_at: s.created, status, background: false, error: null, incomplete_details: incomplete ? { reason: 'max_output_tokens' } : null,
    instructions: n.extra.instructions, max_output_tokens: n.maxTokens || null, model: s.model, output, parallel_tool_calls: n.tools.parallel,
    previous_response_id: n.extra.previous || null, reasoning: { effort: null, summary: null }, store: n.extra.store, temperature: n.temperature ?? 1,
    text: { format: n.json.mode === 'schema' ? { type: 'json_schema', schema: n.json.schema } : n.json.mode === 'object' ? { type: 'json_object' } : { type: 'text' } },
    tool_choice: isObj(n.tools.choice) ? { type: 'function', name: n.tools.choice.name } : n.tools.choice, tools: n.extra.toolsEcho || [], top_p: 1, truncation: 'disabled',
    usage: r ? { input_tokens: r.usage.p, input_tokens_details: { cached_tokens: 0 }, output_tokens: r.usage.c, output_tokens_details: { reasoning_tokens: r.reasoning ? estTokens(r.reasoning.length) : 0 }, total_tokens: r.usage.p + r.usage.c } : null,
    metadata: {}, output_text: output.filter((o) => o.type === 'message').map((o) => o.content.map((c) => c.text).join('')).join('') };
}
const responsesCodec = {
  id: 'responses',
  parse(shape, body) {
    const n = blankRequest('openai', 'chat');
    n.extra.api = 'responses'; n.extra.thinking = true;
    n.model = str(body.model) || shape.deployment || '';
    n.stream = body.stream === true;
    n.maxTokens = posInt(body.max_output_tokens);
    n.temperature = typeof body.temperature === 'number' ? body.temperature : undefined;
    n.extra.store = body.store !== false;
    n.extra.previous = typeof body.previous_response_id === 'string' ? body.previous_response_id : '';
    n.extra.instructions = typeof body.instructions === 'string' ? body.instructions : null;
    if (body.input == null && !n.extra.previous) throw new BadRequest('input is required', 'input');
    if (n.extra.instructions) n.messages.push({ role: 'system', content: n.extra.instructions });
    const items = typeof body.input === 'string' ? [{ role: 'user', content: body.input }] : toList(body.input);
    for (const it of items) {
      if (!isObj(it)) continue;
      const type = it.type || (it.role ? 'message' : '');
      if (type === 'message') {
        const role = it.role === 'developer' || it.role === 'system' ? 'system' : it.role === 'assistant' ? 'assistant' : 'user';
        let content = it.content, parts, hasImg = false;
        if (Array.isArray(content)) {
          const texts = []; parts = [];
          for (const c of content) {
            if (typeof c === 'string') { texts.push(c); parts.push({ type: 'text', text: c }); }
            else if (!isObj(c)) continue;
            else if (typeof c.text === 'string') { texts.push(c.text); parts.push({ type: 'text', text: c.text }); }          // input_text, output_text, text
            else if (typeof c.refusal === 'string') texts.push(c.refusal);
            else if (c.type === 'input_image' && typeof c.image_url === 'string') { n.hasImage = hasImg = true; n.imageCount++; parts.push({ type: 'image_url', image_url: { url: c.image_url } }); }
            else if (c.type === 'input_image' || c.type === 'input_file' || c.type === 'input_audio') n.unsupportedMedia.push(c.type === 'input_image' ? 'file_id image' : c.type);
          }
          content = joinText(texts);
        }
        n.messages.push({ role, content: content == null ? '' : str(content), parts: hasImg ? parts : undefined });
      } else if (type === 'function_call') {
        n.tools.history = true;
        const call = { id: str(it.call_id || it.id), name: str(it.name), arguments: argsObject(it.arguments) };
        const last = n.messages[n.messages.length - 1];
        if (last && last.role === 'assistant' && !last.parts) (last.toolCalls || (last.toolCalls = [])).push(call); else n.messages.push({ role: 'assistant', content: '', toolCalls: [call] });
      } else if (type === 'function_call_output') {
        n.tools.history = true; n.messages.push({ role: 'tool', toolCallId: str(it.call_id), content: contentText(it.output) });
      } else if (type === 'reasoning') continue;                                            // our own earlier reasoning: not replayed
      else if (/_call$|_call_output$/.test(type)) n.tools.history = true;                   // hosted tool history (web_search_call, ...): nothing to replay
      else if (type === 'item_reference') n.ignored.push('item_reference');
    }
    n.extra.toolsEcho = [];
    for (const t of toList(body.tools)) {
      if (isObj(t) && t.type === 'function' && t.name) { n.tools.defs.push({ name: str(t.name), description: str(t.description), parameters: t.parameters }); n.extra.toolsEcho.push(t); }
      else if (isObj(t)) n.tools.unsupported.push(str(t.type) || 'tool');
    }
    const tc = body.tool_choice;
    if (tc === 'none') n.tools.choice = 'none'; else if (tc === 'required') n.tools.choice = 'required'; else if (isObj(tc) && tc.type === 'function' && tc.name) n.tools.choice = { name: str(tc.name) };
    if (body.parallel_tool_calls === false) n.tools.parallel = false;
    toolsWanted(n);
    const fmt = isObj(body.text) && isObj(body.text.format) ? body.text.format : null;
    if (fmt && fmt.type === 'json_schema') n.json = { mode: 'schema', schema: fmt.schema }; else if (fmt && fmt.type === 'json_object') n.json = { mode: 'object' };
    pushIgnored(n, body, ['top_p', 'user', 'metadata', 'service_tier', 'truncation', 'include', 'prompt_cache_key', 'safety_identifier', 'top_logprobs', 'background', 'reasoning', 'conversation']);
    return n;
  },
  // state: previous_response_id
  prepare(n, shared) {
    if (!n.extra.previous) return null;
    const prev = shared.responses.get(n.extra.previous);
    if (!prev) return new BadRequest("Previous response with id '" + n.extra.previous + "' not found. (bringYourOwnBrain keeps the last " + RESPONSES_STORE_MAX + ' responses in memory while the page is open.)', 'previous_response_id');
    const sys = n.messages.filter((m) => m.role === 'system');                         // instructions are NOT carried over, as in the real API
    n.messages = [...sys, ...prev, ...n.messages.filter((m) => m.role !== 'system')];
    if (prev.some((m) => m.role === 'tool' || m.toolCalls)) n.tools.history = true;
    return null;
  },
  remember(n, r, s, shared) {
    if (!n.extra.store) return;
    const convo = n.messages.filter((m) => m.role !== 'system');
    convo.push({ role: 'assistant', content: r.text, toolCalls: (r.toolCalls || []).length ? r.toolCalls.map((c) => ({ id: 'call_' + c.id, name: c.name, arguments: c.arguments })) : undefined });
    shared.responses.set(s.id, convo);
    while (shared.responses.size > RESPONSES_STORE_MAX) shared.responses.delete(shared.responses.keys().next().value);
  },
  respond: {
    json(n, r, s) {
      const output = responsesOutput(n, r, s);
      return responsesObject(n, r, s, output, r.finish === 'length' && !(r.toolCalls || []).length ? 'incomplete' : 'completed');
    },
    stream: {
      contentType: 'text/event-stream; charset=utf-8',
      _ev(s, type, obj) { const data = { type, sequence_number: s.seq++, ...obj }; return 'event: ' + type + '\ndata: ' + JSON.stringify(data) + '\n\n'; },
      _open(s, item, part) {
        s.cur = { item, index: s.items.length, text: '' }; s.items.push(item);
        let out = this._ev(s, 'response.output_item.added', { output_index: s.cur.index, item: { ...item, ...(item.content ? { content: [] } : {}), status: 'in_progress' } });
        if (part) out += this._ev(s, 'response.content_part.added', { item_id: item.id, output_index: s.cur.index, content_index: 0, part });
        return out;
      },
      _close(s) {
        const c = s.cur; if (!c) return '';
        s.cur = null;
        const base = { item_id: c.item.id, output_index: c.index, content_index: 0 };
        let out = '';
        if (c.item.type === 'message') {
          c.item.content = [{ type: 'output_text', text: c.text, annotations: [], logprobs: [] }];
          out += this._ev(s, 'response.output_text.done', { ...base, text: c.text, logprobs: [] }) + this._ev(s, 'response.content_part.done', { ...base, part: c.item.content[0] });
        } else if (c.item.type === 'reasoning') {
          c.item.content = [{ type: 'reasoning_text', text: c.text }];
          out += this._ev(s, 'response.reasoning_text.done', { ...base, text: c.text }) + this._ev(s, 'response.content_part.done', { ...base, part: c.item.content[0] });
        }
        c.item.status = c.item.type === 'reasoning' ? undefined : 'completed';
        return out + this._ev(s, 'response.output_item.done', { output_index: c.index, item: c.item });
      },
      start(n, s) {
        s.seq = 0; s.items = []; s.cur = null;
        const resp = responsesObject(n, null, s, [], 'in_progress');
        return this._ev(s, 'response.created', { response: resp }) + this._ev(s, 'response.in_progress', { response: resp });
      },
      delta(n, s, text) {
        let out = '';
        if (!s.cur || s.cur.item.type !== 'message') out += this._close(s) + this._open(s, { type: 'message', id: 'msg_' + rid(), status: 'in_progress', role: 'assistant', content: [] }, { type: 'output_text', text: '', annotations: [], logprobs: [] });
        s.cur.text += text;
        return out + this._ev(s, 'response.output_text.delta', { item_id: s.cur.item.id, output_index: s.cur.index, content_index: 0, delta: text, logprobs: [] });
      },
      reasoning(n, s, text) {
        let out = '';
        if (!s.cur || s.cur.item.type !== 'reasoning') out += this._close(s) + this._open(s, { type: 'reasoning', id: 'rs_' + rid(), summary: [], content: [] }, { type: 'reasoning_text', text: '' });
        s.cur.text += text;
        return out + this._ev(s, 'response.reasoning_text.delta', { item_id: s.cur.item.id, output_index: s.cur.index, content_index: 0, delta: text });
      },
      tool(n, s, c) {
        const args = JSON.stringify(c.arguments);
        const item = { type: 'function_call', id: 'fc_' + c.id, call_id: 'call_' + c.id, name: c.name, arguments: '', status: 'in_progress' };
        let out = this._close(s) + this._open(s, item, null);
        const base = { item_id: item.id, output_index: s.cur.index };
        out += this._ev(s, 'response.function_call_arguments.delta', { ...base, delta: args }) + this._ev(s, 'response.function_call_arguments.done', { ...base, arguments: args });
        item.arguments = args; s.cur = null; item.status = 'completed';
        return out + this._ev(s, 'response.output_item.done', { output_index: base.output_index, item });
      },
      end(n, s, r) {
        let out = '';
        if (!s.items.length) out += this._open(s, { type: 'message', id: 'msg_' + rid(), status: 'in_progress', role: 'assistant', content: [] }, { type: 'output_text', text: '', annotations: [], logprobs: [] });
        out += this._close(s);
        const status = r.finish === 'length' && !(r.toolCalls || []).length ? 'incomplete' : 'completed';
        return out + this._ev(s, status === 'incomplete' ? 'response.incomplete' : 'response.completed', { response: responsesObject(n, r, s, s.items, status) });
      },
      error(n, s, err) { const e = errInfo(err); return this._ev(s, 'error', { code: e.code, message: err.message, param: null }); }
    },
    error: (err) => openaiCodec.respond.error(err)
  }
};

// ---------------------------------------------------------------------------------------------------------------------------
// CODEC: Ollama native API (/api/chat, /api/generate, /api/embed, /api/embeddings, /api/show, /api/tags, /api/version, /api/ps), v3.2.
// Streams newline-delimited JSON, and streams BY DEFAULT (stream:false turns it off), exactly like Ollama.
const nd = (obj) => JSON.stringify(obj) + '\n';
const b64Mime = (b) => (/^\/9j\//.test(b) ? 'image/jpeg' : /^iVBOR/.test(b) ? 'image/png' : /^R0lG/.test(b) ? 'image/gif' : /^UklG/.test(b) ? 'image/webp' : 'image/png');
function ollamaImages(n, text, images) {
  const imgs = toList(images).filter((x) => typeof x === 'string' && x);
  if (!imgs.length) return undefined;
  n.hasImage = true; n.imageCount += imgs.length;
  return [{ type: 'text', text }, ...imgs.map((b) => ({ type: 'image_url', image_url: { url: /^data:/.test(b) ? b : 'data:' + b64Mime(b) + ';base64,' + b } }))];
}
const OLLAMA_OPTIONS_USED = ['temperature', 'num_predict', 'stop'];
const ollamaCodec = {
  id: 'ollama',
  parse(shape, body) {
    const n = blankRequest('ollama', shape.endpoint);
    n.model = str(body.model || body.name);
    n.extra.op = shape.op;
    if (shape.endpoint === 'embeddings') {
      if (shape.op === 'embeddings') { if (typeof body.prompt !== 'string') throw new BadRequest('prompt is required'); n.inputs = [body.prompt]; n.extra.legacy = true; }
      else { if (body.input == null) throw new BadRequest('input is required'); n.inputs = embeddingInputs(body.input); }
      n.dimensions = posInt(body.dimensions);
      return n;
    }
    n.stream = body.stream !== false;                                                     // Ollama streams unless told not to
    if (shape.op === 'generate') {
      if (typeof body.prompt !== 'string') throw new BadRequest('prompt is required');
      if (typeof body.system === 'string' && body.system) n.messages.push({ role: 'system', content: body.system });
      n.messages.push({ role: 'user', content: body.prompt, parts: ollamaImages(n, body.prompt, body.images) });
      pushIgnored(n, body, ['raw', 'suffix', 'context', 'template']);
    } else {
      if (!Array.isArray(body.messages)) throw new BadRequest('messages is required');
      for (const m of body.messages) {
        if (!isObj(m)) continue;
        const role = ['system', 'user', 'assistant', 'tool'].includes(m.role) ? m.role : 'user';
        const content = contentText(m.content);
        if (role === 'tool') { n.tools.history = true; n.messages.push({ role: 'tool', name: str(m.tool_name || m.name), toolCallId: str(m.tool_call_id), content }); continue; }
        let toolCalls;
        if (Array.isArray(m.tool_calls) && m.tool_calls.length) { n.tools.history = true; toolCalls = m.tool_calls.filter(isObj).map((tc) => ({ id: str(tc.id), name: str(isObj(tc.function) ? tc.function.name : ''), arguments: argsObject(isObj(tc.function) ? tc.function.arguments : null) })); }
        n.messages.push({ role, content, parts: ollamaImages(n, content, m.images), toolCalls });
      }
      for (const t of toList(body.tools)) {
        if (isObj(t) && (t.type === 'function' || t.type == null) && isObj(t.function) && t.function.name) n.tools.defs.push({ name: str(t.function.name), description: str(t.function.description), parameters: t.function.parameters });
        else if (isObj(t)) n.tools.unsupported.push(str(t.type) || 'tool');
      }
      toolsWanted(n);
    }
    const o = isObj(body.options) ? body.options : {};
    n.temperature = typeof o.temperature === 'number' ? o.temperature : undefined;
    n.maxTokens = posInt(o.num_predict);
    n.stop = toList(o.stop).filter((x) => typeof x === 'string' && x).slice(0, 16);
    for (const k of Object.keys(o)) if (!OLLAMA_OPTIONS_USED.includes(k)) n.ignored.push('options.' + k);
    if (body.format === 'json') n.json = { mode: 'object' }; else if (isObj(body.format)) n.json = { mode: 'schema', schema: body.format };
    n.extra.thinking = body.think === true || (typeof body.think === 'string' && body.think !== 'false');
    pushIgnored(n, body, ['keep_alive']);
    return n;
  },
  respond: {
    _base(s) { return { model: s.model, created_at: new Date().toISOString() }; },
    _stats(r, s) { const ns = Math.max(1, Date.now() - s.created * 1000) * 1e6; return { total_duration: ns, load_duration: 0, prompt_eval_count: r.usage.p, prompt_eval_duration: 0, eval_count: r.usage.c, eval_duration: 0 }; },
    _calls(r) { return (r.toolCalls || []).map((c, i) => ({ id: 'call_' + c.id, function: { index: i, name: c.name, arguments: c.arguments } })); },
    json(n, r, s) {
      const done = { done: true, done_reason: r.finish === 'length' && !(r.toolCalls || []).length ? 'length' : 'stop', ...this._stats(r, s) };
      const thinking = n.extra.thinking && r.reasoning ? { thinking: r.reasoning } : {};
      if (n.extra.op === 'generate') return { ...this._base(s), response: r.text, ...thinking, ...done };
      const message = { role: 'assistant', content: r.text, ...thinking };
      if ((r.toolCalls || []).length) message.tool_calls = this._calls(r);
      return { ...this._base(s), message, ...done };
    },
    embeddings(n, vectors, usage, s) { return n.extra.legacy ? { embedding: vectors[0] } : { model: s.model, embeddings: vectors, total_duration: 0, load_duration: 0, prompt_eval_count: usage }; },
    stream: {
      contentType: 'application/x-ndjson',
      start() { return ''; },
      _line(n, s, msg, extra) {
        const base = { model: s.model, created_at: new Date().toISOString() };
        if (n.extra.op === 'generate') return nd({ ...base, response: msg.content || '', ...(msg.thinking ? { thinking: msg.thinking } : {}), done: false, ...(extra || {}) });
        return nd({ ...base, message: { role: 'assistant', ...msg }, done: false, ...(extra || {}) });
      },
      delta(n, s, text) { return this._line(n, s, { content: text }); },
      reasoning(n, s, text) { return n.extra.thinking ? this._line(n, s, { content: '', thinking: text }) : ''; },
      tool(n, s, c, i) { return n.extra.op === 'generate' ? '' : this._line(n, s, { content: '', tool_calls: [{ id: 'call_' + c.id, function: { index: i, name: c.name, arguments: c.arguments } }] }); },
      end(n, s, r) {
        const R = ollamaCodec.respond;
        return this._line(n, s, { content: '' }, { done: true, done_reason: r.finish === 'length' && !(r.toolCalls || []).length ? 'length' : 'stop', ...R._stats(r, s) });
      },
      error(n, s, err) { return nd({ error: (err && err.message) || 'Local model error' }); }
    },
    error(err) { const e = errInfo(err); return { status: e.status, body: { error: (err && err.message) || 'Local model error' } }; },
    models(n, list, s, cfg) {
      const details = { parent_model: '', format: 'gguf', family: 'byob', families: ['byob'], parameter_size: '', quantization_level: '' };
      const op = n.extra.op;
      if (op === 'version') return { version: cfg.ollamaVersion };
      if (op === 'ps') return { models: [] };
      if (op === 'tags') return { models: list.filter((m) => m.kind !== 'embeddings' || true).map((m) => ({ name: m.id, model: m.id, modified_at: new Date(s.created * 1000).toISOString(), size: 0, digest: '', details })) };
      // show: any name is served (it routes to the role). OpenClaw-style clients read model_info["<arch>.context_length"] and capabilities.
      const ctx = (list.find((m) => m.id === n.model) || list[0] || {}).contextWindow || 0;
      const caps = ['completion']; if (cfg.tools === 'emulate') caps.push('tools');
      const info = { 'general.architecture': 'byob', 'general.name': n.model || 'byob-local' }; if (ctx) info['byob.context_length'] = ctx;
      return { modelfile: '', parameters: '', template: '', details, model_info: info, capabilities: caps, modified_at: new Date(s.created * 1000).toISOString() };
    }
  }
};

const CODECS = { openai: openaiCodec, anthropic: anthropicCodec, gemini: geminiCodec, responses: responsesCodec, ollama: ollamaCodec };

// ---------------------------------------------------------------------------------------------------------------------------
// v3.5: image helpers. brain.run(..., { api: 'image' }) answers { data: [{ bytes: Uint8Array | ArrayBuffer, mime } | { b64_json }] }
function bytesToBase64(bytes) {
  const u = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return typeof btoa === 'function' ? btoa(s) : Buffer.from(s, 'binary').toString('base64');
}
const MIME_OF = (b64) => (b64.startsWith('iVBORw0KGgo') ? 'image/png' : b64.startsWith('UklGR') ? 'image/webp' : b64.startsWith('/9j/') ? 'image/jpeg' : '');
function extractImages(res) {
  const list = Array.isArray(res) ? res : isObj(res) && Array.isArray(res.data) ? res.data : isObj(res) && Array.isArray(res.images) ? res.images : [];
  const out = [];
  for (const d of list) {
    let b64 = '';
    if (typeof d === 'string') b64 = d.replace(/^data:[^,]*,/, '');
    else if (isObj(d) && typeof d.b64_json === 'string') b64 = d.b64_json;
    else if (isObj(d) && d.bytes && (d.bytes instanceof Uint8Array || d.bytes instanceof ArrayBuffer || ArrayBuffer.isView(d.bytes))) b64 = bytesToBase64(ArrayBuffer.isView(d.bytes) ? new Uint8Array(d.bytes.buffer, d.bytes.byteOffset, d.bytes.byteLength) : d.bytes);
    else if (isObj(d) && typeof d.url === 'string' && /^data:image\//.test(d.url)) b64 = d.url.replace(/^data:[^,]*,/, '');
    const mime = (isObj(d) && typeof d.mime === 'string' && d.mime) || MIME_OF(b64);
    if (!b64 || !mime) throw new Error('The local image model returned no image.');
    out.push({ b64, mime });
  }
  if (!out.length) throw new Error('The local image model returned no image.');
  return out;
}

// embeddings helpers
function f32ToBase64(vec) {
  const dv = new DataView(new ArrayBuffer(vec.length * 4));
  for (let i = 0; i < vec.length; i++) dv.setFloat32(i * 4, vec[i], true);
  const bytes = new Uint8Array(dv.buffer); let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
const isVec = (a) => (Array.isArray(a) || ArrayBuffer.isView(a)) && a.length > 0 && typeof a[0] === 'number';
const l2 = (v) => { let s = 0; for (const x of v) s += x * x; s = Math.sqrt(s); return s > 0 ? v.map((x) => x / s) : v; };
// brain.run(..., { api: 'embeddings' }) may answer in several shapes (OpenAI-style list, arrays, a tensor { data, dims }). -> { vectors, pooled }
function extractVectors(res) {
  if (res && Array.isArray(res.data) && res.data.length && isObj(res.data[0]) && res.data[0].embedding) {
    return { vectors: res.data.slice().sort((a, b) => (a.index || 0) - (b.index || 0)).map((d) => Array.from(d.embedding)), pooled: false };
  }
  if (Array.isArray(res) && res.length && res.every(isVec)) return { vectors: res.map((v) => Array.from(v)), pooled: false };
  if (isVec(res)) return { vectors: [Array.from(res)], pooled: false };
  if (res && res.dims && res.data && res.data.length != null) {
    const d = Array.from(res.dims), data = Array.from(res.data);
    if (d.length === 1) return { vectors: [data], pooled: false };
    if (d.length === 2) { const out = []; for (let i = 0; i < d[0]; i++) out.push(data.slice(i * d[1], (i + 1) * d[1])); return { vectors: out, pooled: false };  }
    if (d.length === 3) {                                         // [batch, tokens, dim]: mean-pool the tokens, then normalise
      const [b, t, k] = d, out = [];
      for (let i = 0; i < b; i++) { const v = new Array(k).fill(0); for (let j = 0; j < t; j++) for (let x = 0; x < k; x++) v[x] += data[(i * t + j) * k + x] / t; out.push(l2(v)); }
      return { vectors: out, pooled: true };
    }
  }
  throw Object.assign(new Error('The local embedding model returned a format that could not be read.'), { code: 'unsupported_embedding_result' });
}

// ---------------------------------------------------------------------------------------------------------------------------
// stop sequences: the local engine has none, so they are applied to the stream here (and generation is cancelled as soon as one appears)
class StopFilter {
  constructor(stops) { this.stops = (stops || []).filter(Boolean); this.buf = ''; this.keep = Math.max(0, ...this.stops.map((s) => s.length)) - 1; }
  push(text) {
    if (!this.stops.length) return { emit: text, hit: null };
    this.buf += text;
    let idx = -1, seq = null;
    for (const s of this.stops) { const i = this.buf.indexOf(s); if (i >= 0 && (idx < 0 || i < idx)) { idx = i; seq = s; } }
    if (idx >= 0) { const emit = this.buf.slice(0, idx); this.buf = ''; return { emit, hit: seq }; }
    if (this.buf.length > this.keep) { const cut = this.buf.length - this.keep; const emit = this.buf.slice(0, cut); this.buf = this.buf.slice(cut); return { emit, hit: null }; }
    return { emit: '', hit: null };
  }
  flush() { const r = this.buf; this.buf = ''; return r; }
}

// model-name rules: { 'claude-*': 'text-generation', 'gpt-4o': { role: 'vision' }, 'my-model': { model: 'local-id' } }  or [[pattern, rule], ...]
function matchModelRule(rules, model) {
  if (!rules || !model) return null;
  const entries = Array.isArray(rules) ? rules : Object.entries(rules);
  for (const [pat, rule] of entries) {
    let ok = false;
    if (pat instanceof RegExp) ok = pat.test(model);
    else { const re = new RegExp('^' + String(pat).replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$', 'i'); ok = re.test(model); }
    if (ok) return typeof rule === 'string' ? { role: rule } : isObj(rule) ? rule : null;
  }
  return null;
}

// ---------------------------------------------------------------------------------------------------------------------------
// the shared core
const FALLBACK_CODES = new Set(['no_model_for_role', 'model_not_found', 'model_not_installed', 'backend_unavailable', 'NO_MODEL', 'NOT_INSTALLED', 'not_connected', 'memory_budget', 'memory_busy', 'context_too_small']);
const nowMs = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
const withTimeout = (p, ms) => new Promise((resolve, reject) => {
  const t = setTimeout(() => reject(Object.assign(new Error('bringYourOwnBrain is not connected.'), { code: 'not_connected' })), ms);
  p.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
});
function withJsonInstruction(messages, json) {
  const note = 'Respond with a single valid JSON value and nothing else: no markdown fences, no commentary.' + (json.schema ? ' It must conform to this JSON Schema: ' + JSON.stringify(json.schema) : '');
  const out = messages.map((m) => ({ ...m }));
  const sys = out.find((m) => m.role === 'system');
  if (sys) { sys.content = (sys.content ? sys.content + '\n\n' : '') + note; sys.parts = undefined; } else out.unshift({ role: 'system', content: note });
  return out;
}

/**
 * createFetch(config) -> a fetch() that serves supported LLM calls locally and passes everything else to the real fetch. Does NOT touch window.fetch:
 *   new OpenAI({ fetch: BringYourOwnBrainWeb.createFetch({ brain }) })       // SDKs that accept a custom fetch need no global patch at all
 * config:
 *   brain                  (required) a BringYourOwnBrainWeb instance
 *   providers              'auto' (default) | ['openai', 'anthropic', 'gemini']: which families to intercept
 *   baseUrls               ['https://my.proxy/v1', { url: 'https://x.example/api', provider: 'anthropic' }]: extra endpoints you name (local hosts allowed)
 *   interceptUnknown       false: also intercept unknown hosts whose path AND body look like an LLM call     includeLocal: false: ...even on localhost / LAN
 *   excludeHosts           ['api.anthropic.com']: never intercept these hosts (e.g. an app that deliberately compares clouds)
 *   role 'text-generation', minContext, priority          routing for every intercepted chat call
 *   modelMap               { 'claude-*': 'text-generation', 'gpt-4o': { role: 'vision' }, 'my-cloud-model': { model: 'local-id' } }
 *   echoModel              'local' (default: responses name the model that really answered) | 'requested' (echo what the app asked for)
 *   onUnsupported          'error' (default: tool calling etc. gets a clean provider-style error) | 'ignore' (drop tools and answer as plain text)
 *   tools                  (v3.2) 'emulate': tool / function calling works: the tools are offered to the local model in its prompt and its reply is
 *                          parsed back into each provider's tool-call format (best effort; small models often fail). Default: the onUnsupported rule
 *   reasoning              (v3.2) 'separate' (default: <think>...</think> goes to reasoning_content / thinking blocks / thought parts, never into the
 *                          answer) | 'strip' (dropped) | 'inline' (left in the text, the v3.1 behaviour)
 *   defaultMaxTokens       (v3.2) reply limit when the app sends none (default: the engine's own default; 1024 when tools are emulated)
 *   ollama                 (v3.2) true: also answer the Ollama API on localhost:11434 / 127.0.0.1:11434 (the player needs no Ollama install)
 *   models                 (v3.2) 'local' (default: GET /models, /api/tags, ... list the player's local model) | 'passthrough' (v3.1: sent to the network)
 *   ollamaVersion          (v3.2) what GET /api/version reports (default '0.12.0'; some Ollama clients check a minimum version)
 *   fallbackToNetwork      false. true = if no local model can serve the call, send the ORIGINAL request to the real network
 *   connectTimeoutMs       30000          onIntercept(info)  called after every intercepted call (no keys, no query strings)
 *   match(url, init)       full control over which requests are intercepted           fetch   the fetch to wrap (default window.fetch)
 */
function createFetch(config) {
  config = config || {};
  const brain = config.brain;
  if (!brain || typeof brain.chat !== 'function') throw new Error('patchFetch({ brain }) needs a BringYourOwnBrainWeb instance.');
  const g = config.window || globalThis;
  const origFetch = (config.fetch || g.fetch).bind(g);
  const baseHref = (g.location && g.location.href) || 'http://localhost/';
  const det = normalizeDetectConfig(config, baseHref); det._normalized = true;
  const cfg = {
    role: config.role || 'text-generation', minContext: config.minContext, priority: config.priority, connectTimeoutMs: config.connectTimeoutMs || 30000,
    fallbackToNetwork: !!config.fallbackToNetwork, onUnsupported: config.onUnsupported === 'ignore' ? 'ignore' : 'error', modelMap: config.modelMap,
    echoModel: config.echoModel === 'requested' ? 'requested' : 'local', onIntercept: typeof config.onIntercept === 'function' ? config.onIntercept : null,
    match: typeof config.match === 'function' ? config.match : null,
    tools: config.tools === 'emulate' ? 'emulate' : 'error',
    reasoning: config.reasoning === 'strip' || config.reasoning === 'inline' ? config.reasoning : 'separate',
    defaultMaxTokens: posInt(config.defaultMaxTokens),
    ollamaVersion: typeof config.ollamaVersion === 'string' ? config.ollamaVersion : '0.12.0'
  };
  const shared = { responses: new Map() };                           // Responses API: previous_response_id store (memory only)
  const stats = { requests: 0, ok: 0, errors: 0, passthrough: 0, networkFallback: 0, byProvider: {}, degraded: {}, ignored: {} };
  let last = null;
  const bump = (o, k) => { o[k] = (o[k] || 0) + 1; };
  function report(info) {
    stats.requests++; if (info.ok) stats.ok++; else stats.errors++;
    const pp = stats.byProvider[info.provider] || (stats.byProvider[info.provider] = { requests: 0, ok: 0, errors: 0 });
    pp.requests++; if (info.ok) pp.ok++; else pp.errors++;
    for (const d of info.degraded) bump(stats.degraded, d);
    for (const i of info.ignored) bump(stats.ignored, i);
    last = { ...info };
    if (cfg.onIntercept) { try { cfg.onIntercept({ ...info }); } catch { /* a faulty callback must never break the call */ } }
  }
  const headersFor = (decision, extra) => ({ 'x-byob-local': '1', 'x-byob-provider': decision.provider, ...extra });
  const json = (obj, status, decision, extra) => new Response(JSON.stringify(obj), { status: status || 200, headers: { 'Content-Type': 'application/json', ...headersFor(decision, extra) } });
  const errorResponse = (codec, err, decision) => { const e = codec.respond.error(err), ra = errInfo(err).retryAfter; return json(e.body, e.status, decision, ra ? { 'Retry-After': String(ra) } : undefined); };

  function customDecision(rawUrl, body) {
    let u; try { u = new URL(rawUrl, baseHref); } catch { return null; }
    const shape = classifyPath(u.pathname, 'POST');
    if (shape && sniff(shape.provider, shape.endpoint, body)) return { ...shape, tier: 1, via: 'custom', host: u.hostname, label: u.hostname };
    if (!shape && Array.isArray(body.messages)) return { provider: 'openai', endpoint: 'chat', deployment: '', tier: 1, via: 'custom', host: u.hostname, label: u.hostname };
    return null;
  }

  function routeFor(n) {
    const rule = matchModelRule(cfg.modelMap, n.model);
    const route = { role: n.endpoint === 'embeddings' ? 'embeddings' : n.hasImage ? 'vision' : cfg.role, strictModel: false };
    if (rule && rule.role) route.role = rule.role;
    if (rule && rule.model) route.model = rule.model;
    else if (!rule && n.model) route.model = n.model;               // a local model with exactly this id wins; cloud names such as "gpt-4o" fall through to the role
    if (rule && rule.minContext) route.minContext = rule.minContext; else if (cfg.minContext) route.minContext = cfg.minContext;
    if (cfg.priority) route.priority = cfg.priority;
    return route;
  }
  async function localModels() {
    const list = [{ id: 'byob-local', name: 'bringYourOwnBrain local model', contextWindow: 0, kind: 'chat' }];
    if (brain.state !== 'ready' || brain.mode !== 'extension' || typeof brain.getModelInfo !== 'function') return list;
    const add = (info, kind) => {
      if (!isObj(info)) return;
      const id = str(info.key || info.id || info.name), ctx = posInt(info.contextWindow);
      if (kind === 'chat' && ctx && !list[0].contextWindow) list[0].contextWindow = ctx;
      if (id && !list.some((m) => m.id === id)) list.push({ id, name: str(info.name) || id, contextWindow: ctx, kind });
    };
    try { add(await withTimeout(brain.getModelInfo({ role: cfg.role }), 3000), 'chat'); } catch { /* none, or no answer: 'byob-local' still routes */ }
    try { add(await withTimeout(brain.getModelInfo({ role: 'embeddings' }), 3000), 'embeddings'); } catch { /* no embedding model */ }
    return list;
  }
  function newState(n, model) {
    const id = n.extra.api === 'responses' ? 'resp_byob' + rid() : n.provider === 'openai' ? 'chatcmpl-byob-' + rid() : n.provider === 'anthropic' ? 'msg_byob_' + rid() : 'byob-' + rid();
    return { id, rid: rid(), created: nowSec(), model, sent: 0, tools: 0, promptEstimate: estTokens(n.messages.reduce((a, m) => a + m.content.length, 0)) };
  }

  async function serve(ctx) {
    const { decision, codec, n, url, signal, args, t0 } = ctx;
    const info = { provider: decision.provider, label: decision.label, endpoint: n.endpoint, host: decision.host, path: url.pathname, tier: decision.tier, via: decision.via,
      requestedModel: n.model, localModel: '', backend: '', stream: n.stream, ok: false, ms: 0, degraded: [], ignored: n.ignored.slice(), error: null, tools: '', toolCalls: 0, reasoning: false };
    const finish = (extra) => { Object.assign(info, extra); info.ms = Math.round(nowMs() - t0); report(info); };
    const fail = (err) => { finish({ ok: false, error: { code: errInfo(err).code, message: String(err && err.message) } }); return errorResponse(codec, err, decision); };
    const toNetwork = (err) => { stats.networkFallback++; finish({ ok: false, error: { code: errInfo(err).code, message: 'sent to the network (fallbackToNetwork)' } }); return origFetch(...args); };

    // 0. model listings answer at once (no waiting for the player to connect): 'byob-local' plus the models that would serve the call
    if (n.endpoint === 'models') {
      const list = await localModels();
      finish({ ok: true });
      return json(codec.respond.models(n, list, newState(n, n.model || 'byob-local'), cfg), 200, decision);
    }
    if (codec.prepare) { const perr = codec.prepare(n, shared); if (perr) return fail(perr); }

    // 1. features a local model cannot do (tools: emulated when the developer opted in, otherwise refused or dropped as in v3.1)
    const usesTools = n.tools.requested || n.tools.history;
    const emulate = usesTools && cfg.tools === 'emulate';
    if (emulate) {
      if (n.tools.unsupported.length) {
        if (cfg.onUnsupported !== 'ignore') return fail(new Unsupported('tools', 'The "' + n.tools.unsupported[0] + '" tool runs on the provider\'s own servers and is not available locally. Remove it, or set onUnsupported: "ignore" to drop it.'));
        info.degraded.push('hosted_tools_dropped');
      }
      if (isObj(n.tools.choice) && !n.tools.defs.some((d) => d.name === n.tools.choice.name)) return fail(new BadRequest('tool_choice names a function that is not in tools: ' + n.tools.choice.name, 'tool_choice'));
      n.tools.emulate = true; info.tools = 'emulated';
      info.ignored = info.ignored.filter((k) => k !== 'parallel_tool_calls');
    }
    if (cfg.onUnsupported !== 'ignore') {
      if (usesTools && !emulate) return fail(new Unsupported('tools', 'Tool / function calling is off for this app. Remove tools from the request, set tools: "emulate" in patchFetch to let the local model call them (best effort), or onUnsupported: "ignore" to get a plain-text answer.'));
      if (n.unsupportedMedia.length) return fail(new Unsupported('media', 'This request contains ' + n.unsupportedMedia[0] + ' input, which the local model cannot read. Set onUnsupported: "ignore" to drop it.'));
    }
    if (usesTools && !emulate) info.degraded.push('tools_ignored');
    if (n.unsupportedMedia.length) info.degraded.push('media_dropped');
    if (n.json.mode !== 'none') info.degraded.push(n.json.mode === 'schema' ? 'json_schema_prompted' : 'json_mode_prompted');

    // 2. connection
    if (brain.state !== 'ready') {
      try { await withTimeout(brain.connect(), cfg.connectTimeoutMs); }
      catch (err) { return cfg.fallbackToNetwork ? toNetwork(err) : fail(err); }
    }
    const route = routeFor(n);
    const state = newState(n, cfg.echoModel === 'requested' ? (n.model || 'byob-local') : 'byob-local');
    // what the model really reads: tool definitions and tool history written into the prompt (emulation), or tool turns dropped (v3.1 behaviour)
    const plainMsgs = emulate ? renderForTools(n.messages, n.tools) : n.messages.filter((m) => m.role !== 'tool');
    const extraHeaders = emulate ? { 'x-byob-tools': 'emulated' } : undefined;

    // 3a. token counting
    if (n.endpoint === 'count') {
      try {
        const t = await brain.countTokens(plainMsgs.length ? plainMsgs.map((m) => ({ role: m.role, content: m.content })) : '');
        const tokens = typeof t === 'number' ? t : t && (t.tokens ?? t.total) ;
        finish({ ok: true });
        return json(codec.respond.count(n, Number(tokens) || 0, state), 200, decision);
      } catch (err) { return fail(err); }
    }

    // 3a'. images (v3.5): the local image-generation model; cloud model names ("dall-e-3", "gpt-image-1") fall through to the role
    if (n.endpoint === 'images') {
      if (typeof codec.respond.images !== 'function') return fail(new Unsupported('images', 'Image generation is only available on the OpenAI-compatible images endpoint.'));
      let res;
      try { res = await brain.run(n.image, { api: 'image', ...route, role: 'image-generation' }); }
      catch (err) { return cfg.fallbackToNetwork && FALLBACK_CODES.has(err && err.code) ? toNetwork(err) : fail(err); }
      try {
        const images = extractImages(res);
        if (res && res.model) info.localModel = String(res.model);
        finish({ ok: true });
        return json(codec.respond.images(n, images, state), 200, decision);
      } catch (err) { return fail(err); }
    }

    // 3b. embeddings
    if (n.endpoint === 'embeddings') {
      let res;
      try { res = await brain.run(n.inputs, { api: 'embeddings', ...route }); }
      catch (err) { return cfg.fallbackToNetwork && FALLBACK_CODES.has(err && err.code) ? toNetwork(err) : fail(err); }
      try {
        const ex = extractVectors(res);
        let vectors = ex.vectors;
        if (ex.pooled) info.degraded.push('pooled_client_side');
        if (n.dimensions && vectors[0] && n.dimensions < vectors[0].length) { vectors = vectors.map((v) => l2(v.slice(0, n.dimensions))); info.degraded.push('dimensions_truncated'); }
        const usage = (res && res.usage && (res.usage.prompt_tokens || res.usage.total_tokens)) || estTokens(n.inputs.reduce((a, s) => a + s.length, 0));
        finish({ ok: true });
        return json(codec.respond.embeddings(n, vectors, usage, state), 200, decision);
      } catch (err) { return fail(err); }
    }

    // 3c. chat: one generation, stream or not
    const baseMsgs = n.json.mode === 'none' ? plainMsgs : withJsonInstruction(plainMsgs, n.json);
    const messages = baseMsgs.map((m) => ({ role: m.role, content: m.content }));
    const gen = {};
    if (n.temperature !== undefined) gen.temperature = n.temperature;
    const maxTokens = n.maxTokens || cfg.defaultMaxTokens || (emulate ? 1024 : 0);
    if (maxTokens) gen.max_tokens = maxTokens;
    // the reply parser splits the model's text into answer text, reasoning and tool calls (agentic.js); off only for reasoning:'inline' without tools
    const parser = emulate || cfg.reasoning !== 'inline'
      ? new ReplyParser({ tools: emulate && n.tools.choice !== 'none' && n.tools.defs.length > 0, names: new Set(n.tools.defs.map((d) => d.name)), reasoning: cfg.reasoning, parallel: n.tools.parallel })
      : null;
    const filter = new StopFilter(n.stop);
    const out = { text: '', reasoning: '', calls: [] };
    let raw = '', stopHit = null, meta = null, pending = [], live = null, firstResolve, p, finalized = false;
    const firstChunk = new Promise((r) => { firstResolve = r; });
    const emit = (e) => {
      if (e.type === 'text') { if (!e.text) return; out.text += e.text; }
      else if (e.type === 'reasoning') { if (!e.text) return; out.reasoning += e.text; }
      else out.calls.push(e.call);
      if (live) live(e); else { pending.push(e); firstResolve(); }
    };
    // text after stop sequences: streamed replies are parsed as they arrive, complete replies once at the end
    const feed = (t) => {
      if (!t) return;
      raw += t;
      if (!n.stream) { firstResolve(); return; }
      if (parser) parser.push(t).forEach(emit); else emit({ type: 'text', text: t });
    };
    const finalize = (value) => {
      if (finalized) return; finalized = true;
      if (!stopHit) { const tail = filter.flush(); if (tail) feed(tail); }
      if (!raw) {                                                     // the engine gave the text only at the end: apply stop sequences to it now
        let v = '';
        if (n.hasImage && value && typeof value === 'object' && Array.isArray(value.choices)) v = str(value.choices[0] && value.choices[0].message && value.choices[0].message.content);
        else if (typeof value === 'string') v = value;
        if (v) { const f = new StopFilter(n.stop), r = f.push(v); if (r.hit) { stopHit = r.hit; feed(r.emit); } else feed(r.emit + f.flush()); }
      }
      if (!n.stream) {
        if (parser) { const whole = cfg.reasoning === 'inline' ? raw : normalizeImplicitThink(raw); parser.push(whole).forEach(emit); parser.end().forEach(emit); }
        else emit({ type: 'text', text: raw });
      } else if (parser) parser.end().forEach(emit);
    };
    const onChunk = (t) => { if (stopHit) return; const r = filter.push(t); feed(r.emit); if (r.hit) { stopHit = r.hit; try { p.cancel(); } catch { /* already finished */ } } };
    const onDone = (d) => { meta = d; };
    if (n.hasImage) {                                                 // pictures need run(): an OpenAI-style request goes to a vision-capable model
      const vm = baseMsgs.map((m) => ({ role: m.role, content: m.parts || m.content }));
      p = brain.run({ messages: vm, ...gen }, { api: 'chat', stream: n.stream, ...route, onChunk, onDone });
    } else {
      p = brain.chat(messages, { ...gen, ...route, onChunk, onDone });
    }
    const abort = () => { try { p.cancel(); } catch { /* already finished */ } };
    if (signal) { if (signal.aborted) abort(); else signal.addEventListener('abort', abort, { once: true }); }
    const settled = p.then((v) => ({ value: v }), (err) => (stopHit && err && err.cancelled ? { value: raw, stopped: true } : { err }));
    const early = await Promise.race([firstChunk.then(() => null), settled]);
    const aborted = () => new DOMException('The operation was aborted.', 'AbortError');
    if (early && early.err) {                                         // failed before producing anything: a real HTTP error, never a half stream
      if (early.err.cancelled && signal && signal.aborted) { finish({ ok: false, error: { code: 'aborted' } }); throw aborted(); }
      return cfg.fallbackToNetwork && FALLBACK_CODES.has(early.err.code) ? toNetwork(early.err) : fail(early.err);
    }

    const inChars = plainMsgs.reduce((a, m) => a + str(m.content).length, 0);
    const compose = (value) => {
      let u = (meta && meta.usage) || {};
      if (n.hasImage && value && typeof value === 'object' && value.usage) u = value.usage;
      const pt = u.promptTokens ?? u.prompt_tokens, ct = u.completionTokens ?? u.completion_tokens;
      return { text: out.text, reasoning: out.reasoning, toolCalls: out.calls, finish: stopHit ? 'stop' : (meta && meta.finish_reason) || 'stop', stopSeq: stopHit,
        model: (meta && meta.model) || '', backend: (meta && meta.backend) || '',
        usage: { p: pt != null ? pt : estTokens(inChars), c: ct != null ? ct : estTokens(raw.length) } };
    };
    const done = (r) => {
      if (codec.remember) { try { codec.remember(n, r, state, shared); } catch { /* the store is a convenience */ } }
      finish({ ok: true, localModel: r.model, backend: r.backend, toolCalls: r.toolCalls.length, reasoning: !!r.reasoning });
    };

    if (!n.stream) {
      const res = early || (await settled);
      if (res.err) { if (res.err.cancelled && signal && signal.aborted) { finish({ ok: false, error: { code: 'aborted' } }); throw aborted(); } return fail(res.err); }
      finalize(res.value);
      const r = compose(res.value);
      if (cfg.echoModel === 'local' && r.model) state.model = r.model;
      done(r);
      return json(codec.respond.json(n, r, state), 200, decision, { ...(r.model ? { 'x-byob-model': r.model } : {}), ...(extraHeaders || {}) });
    }

    const enc = new TextEncoder();
    const sc = codec.respond.stream;
    const rs = new ReadableStream({
      start(controller) {
        const put = (t) => { if (t) controller.enqueue(enc.encode(t)); };
        const send = (e) => put(e.type === 'text' ? sc.delta(n, state, e.text) : e.type === 'reasoning' ? (sc.reasoning ? sc.reasoning(n, state, e.text) : '') : sc.tool(n, state, e.call, state.tools++));
        put(sc.start(n, state));
        for (const e of pending) send(e);
        pending = []; live = send;
        settled.then((res) => {
          try {
            if (signal && signal.aborted) { live = null; controller.error(aborted()); finish({ ok: false, error: { code: 'aborted' } }); return; }
            if (res.err) {
              live = null;
              if (!res.err.cancelled) put(sc.error(n, state, res.err));
              controller.close(); finish({ ok: false, error: { code: errInfo(res.err).code, message: String(res.err.message) } }); return;
            }
            finalize(res.value);                                     // flushes held-back text / a pending tool call through `send`
            live = null;
            const r = compose(res.value);
            if (cfg.echoModel === 'local' && r.model) state.model = r.model;
            put(sc.end(n, state, r));
            controller.close();
            done(r);
          } catch (e) { try { controller.error(e); } catch { /* consumer gone */ } }
        });
      },
      cancel() { abort(); }
    });
    const ct = typeof sc.contentType === 'function' ? sc.contentType(n) : sc.contentType;
    return new Response(rs, { status: 200, headers: { 'Content-Type': ct, 'Cache-Control': 'no-cache', ...headersFor(decision, extraHeaders) } });
  }

  const urlOf = (i) => (typeof i === 'string' ? i : (i && (i.href || i.url)) || '');
  async function readBody(input, init) {
    if (init && typeof init.body === 'string') return init.body;
    if (init && init.body != null) return null;                      // FormData, streams, blobs: not an LLM call we understand
    if (input && typeof input.clone === 'function') { try { return await input.clone().text(); } catch { return null; } }
    return null;
  }

  async function intercepted(input, init) {
    const args = [input, init];
    const pass = () => { stats.passthrough++; return origFetch(...args); };
    let committed = null;                                            // set once we have decided to serve this call locally
    try {
      const rawUrl = urlOf(input);
      const method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      if (method !== 'POST' && method !== 'GET') return pass();
      let body = {};
      if (method === 'POST') {
        const text = await readBody(input, init);
        body = null; if (text != null) { try { body = JSON.parse(text); } catch { body = null; } }
        if (!isObj(body)) return pass();
      }
      const decision = cfg.match ? (cfg.match(rawUrl, init) ? customDecision(rawUrl, body) : null) : detectProvider({ url: rawUrl, method, body }, det);
      if (!decision) return pass();
      const codec = CODECS[decision.codec || decision.provider];
      const url = new URL(rawUrl, baseHref);
      let n;
      if (decision.endpoint === 'models') { n = blankRequest(decision.provider, 'models'); n.extra.op = decision.op; n.model = str(decision.model || body.model || body.name); }
      else try { n = codec.parse(decision, body, url); }
      catch (e) {
        if (e instanceof Unsupported) return errorResponse(codec, e, decision);
        if (decision.endpoint === 'images' && e instanceof BadRequest) return errorResponse(codec, e, decision);   // v3.5: a recognised image call is answered here (400), never sent on
        return pass();                                               // not the shape we expected: leave the request alone
      }
      committed = { codec, decision };
      return await serve({ decision, codec, n, url, signal: (init && init.signal) || (input && input.signal) || null, args, t0: nowMs() });
    } catch (err) {
      if (err && err.name === 'AbortError') throw err;
      // Once we have taken a call, a bug here must NOT silently send the player's prompt (and the app's key) to the cloud:
      // answer with an error instead, unless the developer explicitly allowed the network fallback.
      if (committed && !config.fallbackToNetwork) return errorResponse(committed.codec, Object.assign(new Error('bringYourOwnBrain could not serve this request: ' + String(err && err.message)), { code: 'local_model_error' }), committed.decision);
      return pass();
    }
  }
  intercepted.byob = { stats: () => stats, last: () => last, detect: (url, body, method) => detectProvider({ url, method: method || 'POST', body }, det) };
  return intercepted;
}

/**
 * patchFetch(config) -> { restore(), stats(), last(), detect(url, body), providers, fetch }
 * Replaces window.fetch with createFetch(config). See createFetch for every option. Call it BEFORE the SDK you want to redirect is created
 * (some SDKs keep a reference to the fetch they saw first; for those use createFetch and pass it to the SDK instead).
 */
function patchFetch(config) {
  const g = (config && config.window) || globalThis;
  const f = createFetch(config);
  const prev = g.fetch;
  g.fetch = f;
  return {
    restore() { if (g.fetch === f) g.fetch = prev; },
    stats: () => JSON.parse(JSON.stringify(f.byob.stats())), last: () => f.byob.last(), detect: (url, body, method) => f.byob.detect(url, body, method),
    providers: PROVIDERS.slice(), fetch: f
  };
}


BringYourOwnBrainWeb.patchFetch = patchFetch;
BringYourOwnBrainWeb.detectPatchFetch = patchFetch;      // alias: patchFetch already detects the provider of every request ("auto")
BringYourOwnBrainWeb.createFetch = createFetch;          // the intercepting fetch WITHOUT touching window.fetch: new OpenAI({ fetch: BringYourOwnBrainWeb.createFetch({ brain }) })
BringYourOwnBrainWeb.detectProvider = detectProvider;    // diagnostics: which provider / endpoint is this request?
BringYourOwnBrainWeb.sdkVersion = '3.5.0';
window.BringYourOwnBrainWebV3 = BringYourOwnBrainWeb;
window.BringYourOwnBrainWebV2 = window.BringYourOwnBrainWebV2 || BringYourOwnBrainWeb;     // v2 code that looks for the old global keeps working
if (!window.BringYourOwnBrainWeb || !window.BringYourOwnBrainWeb.sdkVersion || String(window.BringYourOwnBrainWeb.sdkVersion) < '3.5.0') window.BringYourOwnBrainWeb = BringYourOwnBrainWeb;   // an older class that got there first is replaced
})();
