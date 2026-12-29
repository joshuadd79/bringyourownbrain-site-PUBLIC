<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>bringYourOwnBrain: local AI for web games, one small protocol</title>
<meta name="description" content="bringYourOwnBrain lets any web page talk to an AI model running on the player's own device. No API keys, no per-token bills. One small postMessage protocol, optional native speed, one-line support for existing OpenAI, Anthropic, Gemini and Ollama code, and a local API server for agents.">
<link rel="alternate" type="text/plain" href="llms.txt" title="llms.txt">
<style>
:root{--bg:#0f1115;--surface:#1a1d24;--text:#e2e8f0;--muted:#94a3b8;--primary:#00ffcc;--accent:#ff00aa;--border:#334155;--code:#0b0c10;--mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--bg);color:var(--text);font:17px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--primary)}
.wrap{max-width:960px;margin:0 auto;padding:0 1.25rem}
header.hero{padding:4.5rem 0 3rem;text-align:center}
.brand{font-weight:800;letter-spacing:-.5px;font-size:1.1rem;margin-bottom:2rem}.brand span{color:var(--primary)}
h1{font-size:clamp(2rem,6vw,3.4rem);line-height:1.1;color:#fff;text-shadow:0 0 30px rgba(0,255,204,.25);margin-bottom:1rem}
h1 em{font-style:normal;color:var(--primary)}
.lead{font-size:1.2rem;color:var(--muted);max-width:42rem;margin:0 auto 2rem}
.btns{display:flex;gap:.75rem;justify-content:center;flex-wrap:wrap}
.btn{display:inline-block;padding:.8rem 1.4rem;border-radius:10px;font-weight:700;text-decoration:none;border:1px solid var(--border);color:var(--text);background:var(--surface)}
.btn.primary{background:var(--primary);color:#04130d;border-color:var(--primary)}
.btn:hover{filter:brightness(1.15)}
section{padding:2.5rem 0}
h2{font-size:1.7rem;color:#fff;margin-bottom:.5rem}
.sub{color:var(--muted);margin-bottom:1.5rem;max-width:44rem}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1rem}
.card{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:1.1rem 1.2rem}
.card h3{font-size:1.05rem;color:#fff;margin-bottom:.35rem}
.card p{color:var(--muted);font-size:.97rem}
.card.fix{border-color:rgba(0,255,204,.35)}
.flow{display:flex;align-items:stretch;gap:.5rem;flex-wrap:wrap;margin:1.5rem 0}
.node{flex:1 1 150px;background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:.9rem;text-align:center}
.node b{display:block;color:#fff}.node small{color:var(--muted);font-size:.85rem}
.node.hub{border-color:var(--primary)}
.arrow{align-self:center;color:var(--primary);font-size:1.4rem}
@media(max-width:640px){.arrow{display:none}}
table{width:100%;border-collapse:collapse;font-size:.95rem}
th,td{text-align:left;padding:.55rem .7rem;border-bottom:1px solid var(--border);vertical-align:top;color:var(--muted)}
th{color:#fff}td:first-child{font-family:var(--mono);color:var(--primary);white-space:nowrap;font-size:.85rem}
.two{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
@media(max-width:760px){.two{grid-template-columns:1fr}}
pre{background:var(--code);border:1px solid var(--border);border-radius:12px;padding:1.1rem;overflow-x:auto;font:.85rem/1.55 var(--mono);color:#6ee7b7}
.callout{background:var(--surface);border-left:4px solid var(--accent);border-radius:0 10px 10px 0;padding:1.2rem 1.4rem}
.callout h2{font-size:1.3rem;color:var(--accent)}
footer{border-top:1px solid var(--border);padding:2rem 0 3rem;color:var(--muted);font-size:.9rem;text-align:center}
footer a{margin:0 .6rem}
</style>
</head>
<body>
<div class="wrap">

<header class="hero">
  <div class="brand">bringYour<span>OwnBrain</span> <small style="color:var(--muted);font-weight:400;font-size:.8rem">SDK v3.5</small></div>
  <h1>Local AI for the entire web.<br><em>One small protocol.</em></h1>
  <p class="lead">Let any web page talk to an AI model running on your own device. No API keys, no cloud bills, and nothing leaves your machine.</p>
  <div class="btns">
    <a class="btn primary" href="documentation.html" target="_blank" rel="noopener">Read the documentation &#8599;</a>
    <a class="btn" href="llms.txt">llms.txt for AI assistants</a>
  </div>
</header>

<section>
  <h2>Why this needs to exist</h2>
  <p class="sub">Putting an AI character in a web game sounds easy until you ship it. Four problems keep coming back.</p>
  <div class="grid">
    <div class="card"><h3>Cloud AI bills the developer</h3><p>Every line an NPC speaks costs tokens. A free game with a lot of players becomes a bill nobody planned for.</p></div>
    <div class="card"><h3>Keys and privacy</h3><p>An API key in browser code leaks, and the player&rsquo;s conversation travels to someone else&rsquo;s server.</p></div>
    <div class="card"><h3>Local models are unpredictable</h3><p>A phone CPU and a gaming GPU behave very differently. A game that waits for the AI freezes on the slow one.</p></div>
    <div class="card"><h3>Everyone reinvents the glue</h3><p>Each game ships its own huge model and its own half-working integration. AI assistants asked to help guess at it and get it wrong.</p></div>
  </div>
</section>

<section>
  <h2>The idea</h2>
  <p class="sub">The model never runs inside the game page. A small cross-origin iframe, the <strong>hub</strong>, owns the connection, and the game and hub exchange a handful of <code>postMessage</code> messages.</p>
  <div class="flow" aria-label="Architecture">
    <div class="node"><b>Game page</b><small>your code</small></div><div class="arrow">&rarr;</div>
    <div class="node"><b>SDK</b><small>one script tag</small></div><div class="arrow">&rarr;</div>
    <div class="node hub"><b>Hub (iframe)</b><small>website or browser extension</small></div><div class="arrow">&rarr;</div>
    <div class="node"><b>Engine</b><small>the model, on the player&rsquo;s device: browser (WebGPU/CPU) or optional native (llama.cpp)</small></div>
  </div>
</section>

<section>
  <h2>Why a protocol, not just a library</h2>
  <div class="grid">
    <div class="card fix"><h3>Isolation and consent</h3><p>The hub lives on its own origin, and the player approves each site. Your page never touches the model.</p></div>
    <div class="card fix"><h3>One model, many games</h3><p>With the extension, one download is shared by every game and works offline. Without it, the website hub speaks the same messages.</p></div>
    <div class="card fix"><h3>Same code either way</h3><p>The SDK picks the extension or the website hub. Your game cannot tell which, and does not need to.</p></div>
    <div class="card fix"><h3>Built for slow hardware</h3><p>One generation at a time, three priorities, cancel at any moment, and every request ends with exactly one final event. Games stay responsive.</p></div>
    <div class="card fix"><h3>Open and small</h3><p>A client or a hub can be built from the spec alone. The SDK and extension are Apache-2.0.</p></div>
    <div class="card fix"><h3>Private by design</h3><p>Conversations are not stored. Only local counters are kept so players can see what ran on their own device.</p></div>
  </div>
</section>

<section>
  <h2>What v3 adds (everything is optional)</h2>
  <p class="sub">v3.5 is a drop-in superset of v2. Every v2 call, option and the Starter Block work unchanged. Without the extension, or without any of the new options, nothing behaves differently.</p>
  <div class="grid">
    <div class="card fix"><h3>Two engines, one router</h3><p>The browser engine (WebGPU, ONNX, WASM) is always the default and the fallback. Players can add an optional native companion running llama.cpp for bigger models, with a prompt cache. If it is missing, the browser engine answers silently.</p></div>
    <div class="card fix"><h3>Ask by role</h3><p>Ask for a kind of model (<code>text-generation</code>, <code>vision</code>, <code>embeddings</code>, speech-to-text, text-to-speech, and since v3.5 <code>image-generation</code> and <code>music</code>) or a minimum context size. <code>getCapabilities()</code> shows every role in one call, <code>declareNeeds()</code> tells the player what you would like, and a missing model shows a small non-blocking banner. Players can let the extension install a curated default by itself.</p></div>
    <div class="card fix"><h3>Images, voice and music (v3.5)</h3><p>One idea in, a short clip out: a text model writes the brief, an image model paints the frame (Native Companion + stable-diffusion.cpp), a voice reads the line. Every stage has a local fallback. The guide walks through it step by step.</p></div>
    <div class="card fix"><h3>patchFetch: old code, new life</h3><p>One line makes existing OpenAI, Grok, Groq, Mistral, Anthropic, Gemini, OpenAI Responses and Ollama code run on the player&rsquo;s local model, including OpenAI image generation (v3.5). No key is read or sent, and nothing silently falls back to the cloud.</p></div>
    <div class="card fix"><h3>Tools and thinking models</h3><p>Opt-in tool calling (<code>tools: 'emulate'</code>) answers in each provider&rsquo;s own format, best effort. Reasoning from thinking models stays out of the answer text. JSON mode is best effort, and the player&rsquo;s own limits always apply.</p></div>
    <div class="card fix"><h3>A local API server for agents</h3><p>Node, Python and CLI apps, and agents such as OpenClaw, can use the player&rsquo;s native model over HTTP on <code>127.0.0.1</code>: OpenAI, Anthropic, Responses and Ollama formats on one port, behind a token, plus <code>/v1/images/generations</code> (v3.5).</p></div>
    <div class="card fix"><h3>Found by players</h3><p>The extension&rsquo;s Apps &amp; Games tab and the <a href="https://freeartificialintelligence.org/marketplace" target="_blank" rel="noopener">web directory</a> help players find games that use their local AI. List yours by adding the GitHub topic <code>byob-app</code> or <code>byob-game</code>: players&rsquo; ratings do the rest. Popular models, news and community videos come from one curated feed.</p></div>
  </div>
</section>

<section>
  <h2>The whole protocol at a glance</h2>
  <p class="sub">Seven message types, unchanged since v2. The documentation has every field, the rules, and a minimal client you can copy.</p>
  <div class="two">
    <table><tr><th>Game &rarr; hub</th><th></th></tr>
      <tr><td>BYOB_HELLO</td><td>Are you there? Repeated until the hub answers.</td></tr>
      <tr><td>BYOB_OPEN</td><td>Start the connect flow.</td></tr>
      <tr><td>BYOB_CHAT</td><td>Generate a reply (messages and options).</td></tr>
      <tr><td>BYOB_CANCEL</td><td>Stop that request.</td></tr></table>
    <table><tr><th>Hub &rarr; game</th><th></th></tr>
      <tr><td>BYOB_STATE</td><td>idle, ready, error or denied.</td></tr>
      <tr><td>BYOB_UI</td><td>Expand or collapse the connect box (v3.1 adds a small banner layout).</td></tr>
      <tr><td>BYOB_STREAM_EVENT</td><td>CHUNK, then exactly one of DONE, ERROR or CANCELLED.</td></tr></table>
  </div>
</section>

<section>
  <h2>Try it in three steps</h2>
  <p class="sub">Load the script, mount the connect button, ask for a reply. Text streams in as it is generated. The same script URL always serves the current release, so existing pages upgrade without edits.</p>
<pre>&lt;script src="chrome-extension://nnphjkbancpfcdoiljpagdjpcmjkgbgg/web/byob-web-sdk-v2.js"&gt;&lt;/script&gt;   &lt;!-- the extension's copy: works offline --&gt;
&lt;script src="https://bringyourownbrain.org/byob-web-sdk-v2.js"&gt;&lt;/script&gt;   &lt;!-- the official URL: used when line 1 did not load --&gt;
&lt;div id="ai-connector"&gt;&lt;/div&gt;
&lt;script&gt;
  const brain = new BringYourOwnBrainWeb({
    container: document.getElementById('ai-connector'),
    width: '220px', height: '44px',
    onState: (state) =&gt; console.log(state)   // 'idle' | 'ready' | 'error' | 'denied'
  });
  brain.mount();                               // async: call it once

  async function hello() {                     // once state is 'ready'
    return brain.chat([{ role: 'user', content: 'Hello' }],
                      { onChunk: (text) =&gt; console.log(text) });
  }
&lt;/script&gt;</pre>
</section>

<section>
  <div class="callout">
    <h2>Building with an AI assistant?</h2>
    <p class="sub" style="margin-bottom:1rem">Give it <a href="llms.txt">llms.txt</a> first. It lists the complete v3.5 API, the exact shape of every result, and the mistakes assistants most often make, so they stop inventing methods or guessing result fields. Then point it at the full documentation; its last sections are a worked example, a ready prompt and <strong>Patterns &amp; Tips (T1&ndash;T10)</strong>: tested answers for priorities, timeouts, JSON and context size. Or simply ask: <em>&ldquo;Build me a BYOB app (https://bringyourownbrain.org/documentation.html) that &hellip;&rdquo;</em></p>
    <div class="btns" style="justify-content:flex-start">
      <a class="btn" href="llms.txt">Open llms.txt</a>
      <a class="btn primary" href="documentation.html" target="_blank" rel="noopener">Full documentation &#8599;</a>
    </div>
  </div>
</section>


<footer>
  <a href="documentation.html" target="_blank" rel="noopener">Documentation</a>
  <a href="llms.txt">llms.txt</a>
  <a href="native-setup.html">Native Companion guide</a>
  <a href="known-issues.html">Known issues</a>
  <p style="margin-top:.8rem">bringYourOwnBrain SDK v3.5: the SDK and extension are Apache-2.0.</p>
  <p style="margin-top:1.2rem">Vibe-coded with AI. Deployment managed by Claude (AI) and Joshua (Responsible Human): every change is reviewed and approved by a human before it goes live.</p>
  <p style="margin-top:.8rem"><a href="https://freeartificialintelligence.org/contact/">Report a bug</a> <a href="https://github.com/joshuadd79/bringyourownbrain-site-PUBLIC/issues">Report it on GitHub</a> <a href="changelog.html">Changelog</a></p>
  <p style="margin-top:.8rem;font-size:.85rem"><!--stamp-->Last updated: see the changelog<!--/stamp--></p>
</footer>

</div>
</body>
</html>
