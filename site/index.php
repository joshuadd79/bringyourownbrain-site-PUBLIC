<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>bringYourOwnBrain: local AI SDK and protocol for the web</title>
<meta name="description" content="Let any web page use an AI model on the visitor's own device. No API keys, no per-token bills. An open protocol and a free Apache-2.0 SDK.">
<link rel="canonical" href="https://bringyourownbrain.org/">
<link rel="icon" href="/favicon.ico" sizes="16x16 24x24">
<link rel="alternate" type="text/plain" href="llms.txt" title="llms.txt">
<meta name="theme-color" content="#0f1115">
<meta name="color-scheme" content="dark">
<meta property="og:type" content="website">
<meta property="og:site_name" content="bringYourOwnBrain">
<meta property="og:title" content="Local AI for the entire web. One small protocol.">
<meta property="og:description" content="Let any web page use an AI model on the visitor's own device. No API keys, no per-token bills. An open protocol and a free Apache-2.0 SDK.">
<meta property="og:url" content="https://bringyourownbrain.org/">
<meta property="og:image" content="https://bringyourownbrain.org/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="bringYourOwnBrain: local AI for the entire web, one small protocol">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://bringyourownbrain.org/#website",
      "url": "https://bringyourownbrain.org/",
      "name": "bringYourOwnBrain",
      "alternateName": "BYOB",
      "inLanguage": "en",
      "description": "Let any web page use an AI model on the visitor's own device. No API keys, no per-token bills. An open protocol and a free Apache-2.0 SDK."
    },
    {
      "@type": "SoftwareSourceCode",
      "name": "bringYourOwnBrain Web SDK",
      "url": "https://bringyourownbrain.org/",
      "version": "3.5.0",
      "programmingLanguage": "JavaScript",
      "runtimePlatform": "Web browser",
      "license": "https://www.apache.org/licenses/LICENSE-2.0",
      "isPartOf": { "@id": "https://bringyourownbrain.org/#website" }
    }
  ]
}
</script>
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
section{padding:2.5rem 0;scroll-margin-top:1rem}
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
th{color:#fff}.msgs td:first-child{font-family:var(--mono);color:var(--primary);font-size:.85rem;white-space:nowrap}.msgs th{white-space:nowrap}.msgs td:last-child{width:100%}
.two{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
@media(max-width:760px){.two{grid-template-columns:1fr}}
pre{background:var(--code);border:1px solid var(--border);border-radius:12px;padding:1.1rem;overflow-x:auto;font:.85rem/1.55 var(--mono);color:#6ee7b7}
.callout{background:var(--surface);border-left:4px solid var(--accent);border-radius:0 10px 10px 0;padding:1.2rem 1.4rem}
.callout h2{font-size:1.3rem;color:var(--accent)}
footer{border-top:1px solid var(--border);padding:2rem 0 3rem;color:var(--muted);font-size:.9rem;text-align:center}
footer a{margin:0 .6rem}
.callout em{overflow-wrap:anywhere}
.four{grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr))}
.jump{display:flex;gap:.4rem 1.2rem;justify-content:center;flex-wrap:wrap;margin-top:1.8rem;font-size:.95rem}
.note{color:var(--muted);margin-top:1rem;max-width:44rem}
.note strong,.sub strong,.card strong{color:var(--text)}
.rows td:first-child{color:#fff;font-weight:600}
.two>*,.grid>*{min-width:0}
@media(max-width:640px){
  .rows thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .rows,.rows tbody,.rows tr,.rows td{display:block}
  .rows tr{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:.7rem .9rem;margin-bottom:.8rem}
  .rows td{border:0;padding:.25rem 0}
  .rows td[data-l]::before{content:attr(data-l) ": ";color:var(--text);font-weight:600}
}
</style>
</head>
<body>
<div class="wrap">

<header class="hero">
  <div class="brand">bringYour<span>OwnBrain</span>&trade; <small style="color:var(--muted);font-weight:400;font-size:.8rem">SDK v3.5 alpha</small></div>
  <h1>Local AI for the entire web.<br><em>One small protocol.</em></h1>
  <p class="lead">An SDK and an open protocol that let any web page use an AI model on the visitor&rsquo;s own device. No API keys, no per-token bills, and the person using it stays in control.</p>
  <div class="btns">
    <a class="btn primary" href="#start">Add it to a page</a>
    <a class="btn" href="documentation.html">Read the documentation</a>
    <a class="btn" href="https://freeartificialintelligence.org/marketplace">Browse apps</a>
  </div>
  <nav class="jump" aria-label="On this page">
    <a href="#why">Why</a><a href="#cloud-and-local">Cloud and local</a><a href="#how">How it works</a><a href="#features">Features</a><a href="#protocol">Protocol</a><a href="#anti-patterns">Anti-patterns</a><a href="#status">What&rsquo;s tested</a>
  </nav>
</header>

<main>
<section id="why">
  <h2>Why this needs to exist</h2>
  <p class="sub">Adding AI to a web page sounds easy until people use it. The same four problems keep coming back.</p>
  <div class="grid four">
    <div class="card"><h3>Somebody gets the bill</h3><p>In the cloud, every reply costs money. A free app that becomes popular can become a bill its developer never planned for.</p></div>
    <div class="card"><h3>Keys leak and prompts travel</h3><p>An API key in a web page can be copied by anyone who opens it. The visitor&rsquo;s words go to a company they may never have heard of.</p></div>
    <div class="card"><h3>Every device is different</h3><p>A phone and a gaming PC run the same model at very different speeds. An app that waits for the AI freezes on the slow one.</p></div>
    <div class="card"><h3>Everyone rebuilds the same plumbing</h3><p>Without a shared standard, each app downloads its own model and invents its own way to talk to it.</p></div>
  </div>
</section>

<section id="cloud-and-local">
  <h2>Cloud AI is here to stay. It shouldn&rsquo;t be the only choice.</h2>
  <p class="sub">Data centers will probably always be needed for the largest models and the hardest problems. But a lot of what people ask of AI is small: a title, a summary, a line of game dialogue. Without an easy alternative, all of it goes to a data center anyway. A local option, for small tasks and production features alike, lets people choose who pays for the AI and who controls it.</p>
  <table class="rows" role="table">
    <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col"></th><th role="columnheader" scope="col">AI in a data center</th><th role="columnheader" scope="col">AI on your own device</th></tr></thead>
    <tbody role="rowgroup">
      <tr role="row"><td role="cell">Who pays</td><td role="cell" data-l="AI in a data center">The developer or the subscriber, at the provider&rsquo;s price</td><td role="cell" data-l="AI on your own device">The person using it, with a device they already own. No per-token bill</td></tr>
      <tr role="row"><td role="cell">Who decides</td><td role="cell" data-l="AI in a data center">The provider sets the prices, limits and rules, and can change them</td><td role="cell" data-l="AI on your own device">The user picks the model and chooses which sites may use it</td></tr>
      <tr role="row"><td role="cell">Where prompts go</td><td role="cell" data-l="AI in a data center">To the provider&rsquo;s servers</td><td role="cell" data-l="AI on your own device">To the model on the device. The SDK sends them nowhere else</td></tr>
      <tr role="row"><td role="cell">Without internet</td><td role="cell" data-l="AI in a data center">Stops</td><td role="cell" data-l="AI on your own device">Keeps working with the extension, once a model is downloaded</td></tr>
      <tr role="row"><td role="cell">Best at</td><td role="cell" data-l="AI in a data center">The largest models and the hardest problems</td><td role="cell" data-l="AI on your own device">Small everyday tasks, and production features a smaller model does well</td></tr>
    </tbody>
  </table>
  <p class="note"><strong>Where the real savings are.</strong> When a request would have gone to a data center and a device answers it instead, that is one request no data center has to serve. Each one is small, so the goal is to make the local choice easy enough that people really take it. The device still uses its own electricity, so what we claim is fewer data center requests, not free energy.</p>
</section>

<section id="how">
  <h2>How it works</h2>
  <p class="sub">The model never runs inside your page. A small iframe on its own origin, the <strong>hub</strong>, sits between them. Your page and the hub exchange a few <code>postMessage</code> messages, and the user decides whether your site may connect.</p>
  <div class="flow" role="img" aria-label="Your page talks to the SDK, the SDK talks to the hub, and the hub talks to the engine on the user's device">
    <div class="node"><b>Your page</b><small>any website or app</small></div><div class="arrow">&rarr;</div>
    <div class="node"><b>SDK</b><small>two script tags</small></div><div class="arrow">&rarr;</div>
    <div class="node hub"><b>Hub</b><small>website or extension</small></div><div class="arrow">&rarr;</div>
    <div class="node"><b>Engine</b><small>the model, on the user&rsquo;s device</small></div>
  </div>
  <p class="sub">There are three ways to run the model. Your code stays the same: the SDK uses the extension when it is there and the website hub when it isn&rsquo;t.</p>
  <table class="rows" role="table">
    <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col"></th><th role="columnheader" scope="col">What it adds</th><th role="columnheader" scope="col">Where it stands</th></tr></thead>
    <tbody role="rowgroup">
      <tr role="row"><td role="cell">Website hub</td><td role="cell" data-l="What it adds">Text chat with nothing to install. The model runs in the browser, on the GPU (WebGPU) or the CPU</td><td role="cell" data-l="Where it stands">Alpha. Needs the internet to load</td></tr>
      <tr role="row"><td role="cell">Free Artificial Intelligence&trade; extension</td><td role="cell" data-l="What it adds">One model download shared by every app, offline use, and more than text: vision, embeddings, speech to text, text to speech and music</td><td role="cell" data-l="Where it stands">Alpha, for Chrome, Edge and Brave on a computer. In testing before v3.5 goes to the Chrome Web Store</td></tr>
      <tr role="row"><td role="cell">Native Companion (optional)</td><td role="cell" data-l="What it adds">Models too big for a browser (llama.cpp), image generation, and a local API server for programs and agents</td><td role="cell" data-l="Where it stands">Early alpha. For now you <a href="native-setup.html">build it from source</a></td></tr>
    </tbody>
  </table>
</section>

<section id="start">
  <h2>Add it to a page</h2>
  <p class="sub">Load the script, mount the connect button, ask for a reply. The text streams in as it is written.</p>
<pre>&lt;!-- the extension's copy: works offline --&gt;
&lt;script src="chrome-extension://nnphjkbancpfcdoiljpagdjpcmjkgbgg/web/byob-web-sdk-v2.js"&gt;&lt;/script&gt;
&lt;!-- the official URL: used when the one above did not load --&gt;
&lt;script src="https://bringyourownbrain.org/byob-web-sdk-v2.js"&gt;&lt;/script&gt;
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
  <p class="note">For a real app, copy the <a href="documentation.html#setup">Starter Block</a> from the documentation. It also handles the cases where the AI is missing, refused or unreachable.</p>
</section>

<section id="features">
  <h2>What the SDK gives you</h2>
  <p class="sub">Everything beyond chat is optional. Code written for v2 is designed to keep working unchanged.</p>
  <div class="grid">
    <div class="card fix"><h3>Bring existing AI code</h3><p><code>patchFetch</code>&trade; answers calls made for OpenAI, Anthropic, Gemini, Ollama and similar APIs with the local model. It reads no API key and, by default, never falls back to the cloud.</p></div>
    <div class="card fix"><h3>Ask by role, not by model</h3><p>Ask for text, vision, speech, images or music. <code>getCapabilities()</code> tells your app what this user has, so it can adapt.</p></div>
    <div class="card fix"><h3>Made for slow hardware</h3><p>Three priorities, streaming, and cancel at any time. Every request ends with one clear result: done, error or cancelled.</p></div>
    <div class="card fix"><h3>Tools and JSON</h3><p>Tool calling and JSON output, both best effort. Small models miss sometimes, so check the answer and keep a fallback.</p></div>
    <div class="card fix"><h3>Programs and agents too</h3><p>The Native Companion can serve the local model on <code>127.0.0.1</code>, behind a token, in OpenAI, Anthropic and Ollama formats.</p></div>
    <div class="card fix"><h3>Private by design</h3><p>Conversations are not stored by the hub. The app you are using still sees what you type into it, so use apps you trust.</p></div>
  </div>
</section>

<section id="protocol">
  <h2>The whole protocol at a glance</h2>
  <p class="sub">Seven message types, unchanged since v2. The <a href="documentation.html#protocol">specification</a> has every field and rule, and is enough to build your own client.</p>
  <div class="two">
    <table class="msgs"><tr><th>Page &rarr; hub</th><th></th></tr>
      <tr><td>BYOB_HELLO</td><td>Are you there? Repeated until the hub answers.</td></tr>
      <tr><td>BYOB_OPEN</td><td>Start the connect flow.</td></tr>
      <tr><td>BYOB_CHAT</td><td>Generate a reply (messages and options).</td></tr>
      <tr><td>BYOB_CANCEL</td><td>Stop that request.</td></tr></table>
    <table class="msgs"><tr><th>Hub &rarr; page</th><th></th></tr>
      <tr><td>BYOB_STATE</td><td>idle, ready, error or denied.</td></tr>
      <tr><td>BYOB_UI</td><td>Expand or collapse the connect box (v3.1 adds a small banner layout).</td></tr>
      <tr><td>BYOB_STREAM_EVENT</td><td>CHUNK, then exactly one of DONE, ERROR or CANCELLED.</td></tr></table>
  </div>
</section>

<section id="apps">
  <h2>Apps that use it</h2>
  <p class="sub">The <a href="https://freeartificialintelligence.org/marketplace">Free AI marketplace</a> lists apps and games that run on your own AI. New ones start as untested, and the people who try them do the rating.</p>
  <p class="sub"><strong>List yours:</strong> put it in a public GitHub repository with an open-source license and add the topic <code>byob-app</code>, <code>byob-game</code> or <code>byob-ai</code>. Nobody has to approve it.</p>
</section>

<section id="anti-patterns">
  <h2>Anti-patterns we ran into</h2>
  <p class="sub">These come from building and testing real apps. Several look fine on a fast computer and only break on someone else&rsquo;s.</p>
  <table class="rows" role="table">
    <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">Don&rsquo;t</th><th role="columnheader" scope="col">What happens</th><th role="columnheader" scope="col">Do this instead</th></tr></thead>
    <tbody role="rowgroup">
      <tr role="row"><td role="cell">Make people wait for the AI</td><td role="cell" data-l="What happens">Buttons lock and the app freezes on slower devices</td><td role="cell" data-l="Do this instead">Respond right away and let the AI&rsquo;s text arrive after. Always have a version without AI</td></tr>
      <tr role="row"><td role="cell">Put an API key in the page</td><td role="cell" data-l="What happens">Anyone can copy it and spend your money</td><td role="cell" data-l="Do this instead">Use the local model. It needs no key</td></tr>
      <tr role="row"><td role="cell">Fall back to the cloud quietly</td><td role="cell" data-l="What happens">People think it is private when it isn&rsquo;t</td><td role="cell" data-l="Do this instead">Say it clearly, or show a scripted answer</td></tr>
      <tr role="row"><td role="cell">Copy or re-host the SDK</td><td role="cell" data-l="What happens">It looks for the hub in the wrong place and misses fixes</td><td role="cell" data-l="Do this instead">Use the two official script tags</td></tr>
      <tr role="row"><td role="cell">Reload the SDK or clear its box when something fails</td><td role="cell" data-l="What happens">Duplicate connect buttons and mixed-up replies</td><td role="cell" data-l="Do this instead">Mount once and show a plain status message</td></tr>
      <tr role="row"><td role="cell">Send several requests at once</td><td role="cell" data-l="What happens">They run one at a time, and the oldest waiting one can be dropped</td><td role="cell" data-l="Do this instead">Keep one going, and cancel it when it is no longer needed</td></tr>
      <tr role="row"><td role="cell">Write long prompts for small models</td><td role="cell" data-l="What happens">A long silence before the first word on a CPU</td><td role="cell" data-l="Do this instead">Aim for about 100 tokens and one short example</td></tr>
      <tr role="row"><td role="cell">Insert the AI&rsquo;s text as HTML</td><td role="cell" data-l="What happens">A reply can inject code into your page</td><td role="cell" data-l="Do this instead">Use <code>textContent</code></td></tr>
      <tr role="row"><td role="cell">Let a coding assistant guess the API</td><td role="cell" data-l="What happens">It invents methods that don&rsquo;t exist</td><td role="cell" data-l="Do this instead">Give it <a href="llms.txt">llms.txt</a> first</td></tr>
      <tr role="row"><td role="cell">Say it works because a mock test passed</td><td role="cell" data-l="What happens">It can still fail with a real model</td><td role="cell" data-l="Do this instead">Test with a real connected model, and say what you didn&rsquo;t test</td></tr>
    </tbody>
  </table>
  <p class="note">The <a href="documentation.html#antipatterns">full list</a> is in the documentation.</p>
</section>

<section id="status">
  <h2>What&rsquo;s tested, and what isn&rsquo;t yet</h2>
  <p class="sub">This is an alpha, so here is where it stands. Details are in the <a href="documentation.html#verified">documentation</a> and <a href="known-issues.html">known issues</a>.</p>
  <div class="grid">
    <div class="card"><h3>On real hardware</h3><p>Chat on CPU and GPU, offline chat after the first download, the website hub on a phone, and a game connected to local AI. So far that is only the author&rsquo;s own devices.</p></div>
    <div class="card"><h3>In automated tests only</h3><p><code>patchFetch</code>, tool calling, role selection, image generation and the local API server, all tested against stand-ins rather than real models.</p></div>
    <div class="card"><h3>Not confirmed yet</h3><p>Real models in the Native Companion, music, vision, agents, and the official OpenAI, Anthropic and Gemini SDKs.</p></div>
  </div>
</section>

<section id="ai-assistants">
  <div class="callout">
    <h2>Building with an AI assistant?</h2>
    <p class="sub" style="margin-bottom:1rem">Give it <a href="llms.txt">llms.txt</a> first. It has the complete v3.5 API, the exact shape of every result, and the mistakes assistants make most. Then ask: <em>&ldquo;Build me a BYOB app (https://bringyourownbrain.org/documentation.html) that &hellip;&rdquo;</em></p>
    <div class="btns" style="justify-content:flex-start">
      <a class="btn primary" href="llms.txt">Open llms.txt</a>
      <a class="btn" href="documentation.html#with-ai">Guide for AI-built apps</a>
    </div>
  </div>
</section>
</main>

<footer>
  <a href="documentation.html">Documentation</a>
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
