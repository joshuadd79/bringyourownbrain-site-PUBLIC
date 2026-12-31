<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>bringYourOwnBrain: private, local AI for any website</title>
<meta name="description" content="Private AI for any web page, running on the visitor's own device instead of a data center. An open protocol and a free SDK. No API keys, no per-token bills.">
<link rel="canonical" href="https://bringyourownbrain.org/">
<link rel="icon" href="/favicon.ico" sizes="16x16 24x24">
<link rel="alternate" type="text/plain" href="llms.txt" title="llms.txt">
<meta name="theme-color" content="#0f1115">
<meta name="color-scheme" content="dark">
<meta property="og:type" content="website">
<meta property="og:site_name" content="bringYourOwnBrain">
<meta property="og:title" content="Local AI for the entire web. One small protocol.">
<meta property="og:description" content="Private AI for any web page, running on the visitor's own device instead of a data center. An open protocol and a free SDK. No API keys, no per-token bills.">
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
      "description": "Private AI for any web page, running on the visitor's own device instead of a data center. An open protocol and a free SDK. No API keys, no per-token bills."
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
header.hero{padding:1.2rem 0 2rem;text-align:center}
.brand{font-weight:800;letter-spacing:-.5px;font-size:1.1rem;margin-bottom:.8rem}.brand span{color:var(--primary)}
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
.btn.small{padding:.45rem .9rem;font-size:.9rem;font-family:inherit;line-height:1.4;cursor:pointer}
h3.mid{font-size:1.2rem;color:#fff;margin:2rem 0 .5rem}
.sharebar{display:flex;gap:.4rem;justify-content:center;flex-wrap:wrap}
.sharebar .btn.small{padding:.3rem .7rem;font-size:.82rem;font-weight:600}
.sharebar .star{border-color:var(--primary);color:var(--primary)}
.btn svg{width:1.15em;height:1.15em;fill:currentColor;vertical-align:-.2em;margin-right:.45em}
.hero h1{margin-top:2.2rem}
.maker{background:var(--surface);border:1px solid var(--primary);border-radius:16px;padding:1.4rem 1.5rem;margin:0 auto 2rem;max-width:46rem;text-align:left;scroll-margin-top:1rem}
.maker h2{font-size:1.45rem}
.maker>p{color:var(--muted);margin-bottom:1rem}
.maker label,.maker legend{display:block;font-weight:700;color:#fff;margin-bottom:.35rem}
.maker textarea,.maker input[type=text]{width:100%;background:var(--code);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:.7rem .8rem;font:inherit;font-size:1rem;margin-bottom:.9rem}
.maker textarea{min-height:4.2rem;resize:vertical}
.maker fieldset{border:0;margin-bottom:.4rem}
.maker .opt{display:inline-block;font-weight:400;color:var(--text);margin-right:1.4rem}
.maker .opt input{margin-right:.4rem;width:1.05rem;height:1.05rem;vertical-align:-.15rem;accent-color:var(--primary)}
.chips{display:flex;gap:.4rem;flex-wrap:wrap;margin-bottom:.6rem}
.chips button{background:none;border:1px solid var(--border);border-radius:999px;color:var(--text);padding:.3rem .8rem;font:inherit;font-size:.88rem;cursor:pointer}
.chips button:hover{border-color:var(--primary)}
.maker .btns{justify-content:flex-start;margin:.4rem 0 .6rem}
.maker .btn{font-family:inherit;font-size:1rem;cursor:pointer;line-height:1.4}
.maker .say{min-height:1.6em;color:var(--primary);margin:0 0 .3rem}
.maker .fine{font-size:.92rem;color:var(--muted);margin:.4rem 0}
.maker details{border-top:1px solid var(--border);padding-top:.7rem;margin-top:.7rem}
.maker summary{cursor:pointer;font-weight:600;color:var(--text)}
.maker details pre{margin-top:.7rem;white-space:pre-wrap;overflow-wrap:anywhere;max-height:22rem;overflow-y:auto}
.maker ol{margin:.7rem 0 0 1.3rem;color:var(--muted)}.maker li{margin:.35rem 0}.maker li strong{color:var(--text)}
:focus-visible{outline:2px solid var(--primary);outline-offset:2px}
.play{margin:0 auto 1.8rem}.play p{margin-bottom:.7rem;color:var(--text)}
.play small{display:block;margin-top:.6rem;color:var(--muted);font-size:.9rem}
.share{text-align:center;padding-top:1rem}
.share p{color:var(--muted);margin-bottom:.8rem}
.big{font-size:1.25rem;line-height:1.5;color:var(--text);max-width:44rem;margin:.3rem 0 .9rem}
.big strong{color:var(--primary)}
.note{color:var(--muted);margin-top:1rem;max-width:44rem}
.note strong,.sub strong,.card strong{color:var(--text)}
.rows td:first-child{color:#fff;font-weight:600}
@media(min-width:641px){#why .rows td:first-child{width:17%}#why .rows td:nth-child(2){width:35%}}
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
  <div class="brand">bringYour<span>OwnBrain</span>&trade; <small style="color:var(--muted);font-weight:400;font-size:.8rem">SDK v3.5 open alpha</small></div>
  <div class="sharebar">
      <a class="btn small star" href="https://github.com/joshuadd79/bringyourownbrain-site-PUBLIC" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.1-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>Star on GitHub</a>
      <button class="btn small js-share" type="button" hidden>Share&hellip;</button>
      <button class="btn small js-copylink" type="button">Copy link</button>
      <a class="btn small" href="https://x.com/intent/tweet?text=Local%20AI%20for%20the%20entire%20web&amp;url=https%3A%2F%2Fbringyourownbrain.org%2F" target="_blank" rel="noopener">X</a>
      <a class="btn small" href="https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fbringyourownbrain.org%2F" target="_blank" rel="noopener">Facebook</a>
      <a class="btn small" href="https://www.reddit.com/submit?url=https%3A%2F%2Fbringyourownbrain.org%2F&amp;title=Local%20AI%20for%20the%20entire%20web" target="_blank" rel="noopener">Reddit</a>
      <a class="btn small" href="https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fbringyourownbrain.org%2F" target="_blank" rel="noopener">LinkedIn</a>
      <a class="btn small" href="https://bsky.app/intent/compose?text=Local%20AI%20for%20the%20entire%20web%20https%3A%2F%2Fbringyourownbrain.org%2F" target="_blank" rel="noopener">Bluesky</a>
    </div>
  <h1>Local AI for the entire web.<br><em>One small protocol.</em></h1>
  <p class="lead">An open protocol and a free SDK that bring private, on-device AI to any web page. It runs on hardware people already own, and they stay in control of it. No API keys. No per-token bills.</p>

  <form class="maker" id="make" aria-labelledby="make-title">
    <h2 id="make-title">Make your own AI app or game. No code needed.</h2>
    <p>Answer up to three questions and we turn them into a prompt. Take it to ChatGPT, Google&rsquo;s AI or any AI you like, and it writes the app for you. The AI <em>inside</em> your app then runs on each person&rsquo;s own device.</p>

    <label for="m-idea">1. What do you want to make?</label>
    <textarea id="m-idea" maxlength="400" placeholder="A riddle game where I have to get past a grumpy troll"></textarea>

    <label for="m-ai">2. What should the AI do in it?</label>
    <p class="fine" style="margin:0 0 .6rem">For now, the AI in these apps reads and writes text. It doesn&rsquo;t make pictures, voices or music.</p>
    <div class="chips" role="group" aria-label="Ideas for what the AI could do">
      <button type="button">Play a character</button><button type="button">Give hints</button><button type="button">React to what I do</button><button type="button">Explain things simply</button>
    </div>
    <textarea id="m-ai" maxlength="300" placeholder="Leave it empty and the AI will suggest something"></textarea>

    <fieldset>
      <legend>3. Does it need anything from the internet?</legend>
      <label class="opt"><input type="radio" name="net" value="no" checked>No</label>
      <label class="opt"><input type="radio" name="net" value="yes" id="m-netyes">Yes</label>
      <input type="text" id="m-net" maxlength="200" placeholder="For example: Wikipedia articles" aria-label="What it needs from the internet" hidden style="margin-top:.6rem">
    </fieldset>

    <div class="btns">
      <button class="btn primary" type="button" id="m-copy">Copy the prompt</button>
      <a class="btn" id="m-chatgpt" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Open in ChatGPT</a>
      <a class="btn" id="m-google" href="https://www.google.com/search?udm=50" target="_blank" rel="noopener noreferrer">Open in Google AI</a>
    </div>
    <p class="say" id="m-say" role="status"></p>
    <noscript><p class="fine">This form needs JavaScript. You can copy the same prompt from the <a href="documentation.html#with-ai">documentation</a>.</p></noscript>
    <p class="fine"><strong>We never see what you type here.</strong> It goes to ChatGPT or Google only if you open them. We add a few building rules. They tell the AI to keep data inside the app and never to fake its AI.</p>
    <p class="fine">You get a starter, not a finished product. AI makes mistakes, so try your app before you share it.</p>
    <details>
      <summary>See the whole prompt</summary>
      <pre id="m-prompt" tabindex="0"></pre>
    </details>
    <details>
      <summary>I have my app. How do I play and share it?</summary>
      <ol>
        <li><strong>Get the file.</strong> Download the <code>.html</code> file. If the AI only shows code, copy all of it into a text file and save it with a name that ends in <code>.html</code>.</li>
        <li><strong>Try it.</strong> Open the file on a computer. On an Android phone the app opens, but its AI can&rsquo;t connect until the app is on a website.</li>
        <li><strong>Put it on itch.io.</strong> Make a free account, choose <strong>Create new project</strong>, and set <strong>Kind of project</strong> to <strong>HTML</strong>.</li>
        <li><strong>Upload the file</strong> and tick <strong>This file will be played in the browser</strong>. Tick <strong>Mobile friendly</strong> if it works on a phone.</li>
        <li><strong>Answer the question about AI honestly,</strong> and save it as a draft.</li>
        <li><strong>Test your draft.</strong> Open its page, run it, and press the connect button. The first time, the AI model has to download.</li>
        <li><strong>Make it public</strong> when you are happy with it.</li>
      </ol>
      <p class="fine" style="margin-top:.7rem">Something not working? Tell the AI what happened, in your own words, and ask it to fix the file. itch.io isn&rsquo;t part of this project and can change its steps.</p>
    </details>
  </form>

  <div class="play">
    <p><strong>Rather play than build?</strong> Come and try free games, apps and tools.</p>
    <div class="btns">
      <a class="btn" href="https://freeartificialintelligence.org/marketplace"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10a5 5 0 0 1 4.9 6l-.7 3.4a2.6 2.6 0 0 1-4.6 1.1L14.8 15H9.2l-1.8 2.5a2.6 2.6 0 0 1-4.6-1.1L2.1 13A5 5 0 0 1 7 7zm0 2.5v1.5H5.5v1.5H7V14h1.5v-1.5H10V11H8.500V9.5zM15.5 10a1.1 1.1 0 1 0 0 2.200 1.1 1.1 0 0 0 0-2.200zm2.5 2a1.1 1.1 0 1 0 0 2.200 1.1 1.1 0 0 0 0-2.200z" fill-rule="evenodd"/></svg>Games</a>
      <a class="btn" href="https://freeartificialintelligence.org/marketplace"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>Apps</a>
      <a class="btn" href="https://freeartificialintelligence.org/marketplace"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 6.5a5.5 5.5 0 0 1-7.3 5.200L6.400 19a2.300 2.300 0 0 1-3.3-3.3l7.3-7.3A5.5 5.5 0 0 1 17.5 3l-3.200 3.200.5 3 3 .5L21 6.5z"/></svg>Tools</a>
    </div>
    <small>All three open the Free AI marketplace. New here? Start at <a href="https://freeartificialintelligence.org/">freeartificialintelligence.org</a>.</small>
  </div>

  <div class="btns" aria-label="For developers">
    <a class="btn" href="#start">Add it to a page</a>
    <a class="btn" href="documentation.html">Read the documentation</a>
    <a class="btn" href="llms.txt">llms.txt for coding AIs</a>
  </div>
  <nav class="jump" aria-label="On this page">
    <a href="#why">Why</a><a href="#data-centers">Data centers</a><a href="#how">How it works</a><a href="#features">Features</a><a href="#protocol">Protocol</a><a href="#apps">Apps</a><a href="#anti-patterns">Anti-patterns</a><a href="#status">What&rsquo;s tested</a>
  </nav>
</header>

<main>
<section id="why">
  <h2>Why this needs to exist</h2>
  <p class="sub">Today, adding AI to a web page usually means sending what people type to someone else&rsquo;s computers. That creates five problems. This project is built to answer each one.</p>
  <table class="rows" role="table">
    <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col"></th><th role="columnheader" scope="col">The problem</th><th role="columnheader" scope="col">Our solution</th></tr></thead>
    <tbody role="rowgroup">
      <tr role="row"><td role="cell">Even small requests go to a data center</td><td role="cell" data-l="The problem">A one-line request uses a distant server, and the power and cooling behind it</td><td role="cell" data-l="Our solution">The model runs on the visitor&rsquo;s own device, so the request never needs a data center</td></tr>
      <tr role="row"><td role="cell">Somebody gets the bill</td><td role="cell" data-l="The problem">Cloud AI is usually charged by use. A free app that becomes popular can leave its developer with a bill they never planned for</td><td role="cell" data-l="Our solution">No per-token bills for anyone. More users don&rsquo;t mean higher AI costs for the developer</td></tr>
      <tr role="row"><td role="cell">Keys leak and words travel</td><td role="cell" data-l="The problem">Anyone who opens a web page can copy an API key inside it, and what people type goes to another company</td><td role="cell" data-l="Our solution">There is no key to steal. Prompts go to the model on the device, and the user decides which sites may connect</td></tr>
      <tr role="row"><td role="cell">Every device is different</td><td role="cell" data-l="The problem">A phone and a gaming PC can&rsquo;t run the same model equally well. Picking one that fits takes knowledge most people don&rsquo;t have, and a complex app may need several</td><td role="cell" data-l="Our solution">The website hub offers three ready-picked models, from small and quick to larger. The extension can choose one that fits the device in one tap. Turn on automatic model management and it also installs what an approved app needs, such as speech or vision, with no technical skill required. Replies stream in and can be cancelled, so slower devices stay usable too</td></tr>
      <tr role="row"><td role="cell">Everyone rebuilds the same plumbing</td><td role="cell" data-l="The problem">Browsers keep each site&rsquo;s storage separate. Ten sites with local AI can mean ten downloads of the same model, and ten different ways to talk to it</td><td role="cell" data-l="Our solution">We didn&rsquo;t invent new plumbing. We joined up open web standards that browsers already have, behind one protocol. With the user&rsquo;s permission, the website hub uses the Storage Access API (<code>sharedHandle</code> in our code) to reach one shared storage area, so many sites can use one download. This works in browsers that support it, such as Chrome and Edge. The extension uses the <code>unlimitedStorage</code> permission to hold more and larger models, and the Native Companion runs the largest ones. The model files are stored on the user&rsquo;s device</td></tr>
    </tbody>
  </table>
</section>

<section id="data-centers">
  <h2>Cloud AI is here to stay. It shouldn&rsquo;t be the only choice.</h2>
  <p class="sub">Data centers will probably always be needed for the largest models and the hardest problems. But when every small request goes to one too, it adds to the demand for more of them. The communities that host them can carry costs that the people sending the requests never see.</p>

  <h3 class="mid">The people using it can be anywhere. The impact is local.</h3>
  <p class="sub">A data center can serve users across the country or overseas. Its power lines, water use, noise and land stay in one community. The examples below come from individual studies and news reports. They show why people are asking questions, not the whole picture: every project and every community is different.</p>
  <div class="grid four">
    <div class="card"><h3>Electricity</h3><p>A <a href="https://www.energy.gov/documents/united-states-data-center-energy-usage-report-2025-update">Berkeley Lab report</a>, titled &ldquo;2025 Update&rdquo; and published in June 2026, estimates that data centers used 4.7% of US electricity in 2024 and could reach 11.8% by 2030. Who pays for the grid they need is disputed. One study from November 2026 found that, under regulated rates, homes are assigned <a href="https://www.nature.com/articles/s41560-026-02163-x">a median of 47% of those costs</a>. Another from June 2026, by the Electric Power Research Institute, found that data centers <a href="https://arxiv.org/pdf/2606.19777">lowered average rates slightly</a> from 2015 to 2024.</p></div>
    <div class="card"><h3>Water</h3><p>An earlier <a href="https://climate.mit.edu/sites/default/files/2025-02/lbnl-2024-united-states-data-center-energy-usage-report.pdf">Berkeley Lab report</a>, from December 2024, estimates that US data centers used about 17 billion gallons of water directly in 2023. Generating their electricity took roughly 12 times that amount. How much one site uses depends on its cooling and its location.</p></div>
    <div class="card"><h3>Jobs</h3><p>New jobs are often part of the pitch. One example: in November 2026, <a href="https://www.texastribune.org/2026/11/17/texas-data-centers-local-property-tax-breaks/">The Texas Tribune</a> looked at local tax agreements in Texas. The 53 it found guaranteed 465 jobs in total. That is one newsroom&rsquo;s review in one state. It counts jobs promised in those agreements, not all the jobs data centers create, and companies say they create more.</p></div>
    <div class="card"><h3>Openness</h3><p>Residents don&rsquo;t always hear about a project early. Another local example, from February 2026: four west Michigan communities, Lowell Township among them, <a href="https://www.michigannewssource.com/?p=71694">confirmed signing nondisclosure agreements</a> tied to data center proposals. Microsoft, connected to several of them, says confidentiality can help in early talks.</p></div>
  </div>

  <h3 class="mid">Who is using it, and for what?</h3>
  <p class="sub">Microsoft is a well-known American company, and its rules ban harmful uses of its AI. But cloud computing is rented. The company that runs a data center has customers, and those customers can have customers of their own, anywhere in the world. The people living next to it have no easy way to see who is using it, or for what.</p>
  <p class="sub">Rules don&rsquo;t catch everything, either. In a lawsuit filed in December 2024, <a href="https://blogs.microsoft.com/on-the-issues/2025/02/27/disrupting-cybercrime-abusing-gen-ai/">Microsoft said</a> a group had used exposed customer logins to get into AI services, including its own, get around their safety limits, and make harmful images. Microsoft found it and took them to court, to its credit. That case isn&rsquo;t about Lowell Township, where the data center is still only a proposal. It shows how far the use of a data center can be from the people who live beside one.</p>
  <p class="sub">Lowell is like many communities: a mix of faiths, values and ideas about right and wrong. We think many people, in many places, care more about morality than money, about preservation than profit, and about the future than futurism. When the costs of a data center are shared, someone could end up helping to pay for uses they would never choose to support, and never know it. That is why openness matters at every step: who builds it, who rents it, what it is used for, and who pays.</p>
  <p class="sub"><strong>Local AI keeps the choice and the cost with the same person.</strong> Whoever decides how to use it also supplies the device and pays for the electricity. We don&rsquo;t monitor conversations, and nobody&rsquo;s neighbors are asked to carry the cost. What adults build on their own hardware is their choice, and their responsibility.</p>

  <h3 class="mid">Where local AI helps</h3>
  <p class="sub"><strong>Small tasks.</strong> A lot of what people ask of AI is small: a title, a summary, a line of game dialogue. Plenty of features in finished products are small too. When someone&rsquo;s own device can do the job, a data center doesn&rsquo;t have to. One request saves very little. Across many apps and many people, it is demand that no town has to host.</p>
  <p class="sub"><strong>Complex work.</strong> Local AI isn&rsquo;t only for small things. On a capable computer, the Native Companion is built to run much larger models, and a long job doesn&rsquo;t run up a bill for every word. That matters most to people without a big budget. PathMap, another project by this project&rsquo;s author, looks for connections across published research. Work like that takes a lot of computing, and renting it can cost more than an independent project can afford.</p>
  <p class="sub">Good intentions don&rsquo;t settle the question of place, either. If the rented data center were in a small town on the other side of the world, the people there could fairly ask why they should live with the noise and the load of someone else&rsquo;s experiment. Running it at home means the person doing the work carries its cost.</p>
  <p class="sub">The device still uses electricity, so what we claim is fewer data center requests, not less energy overall.</p>

  <h3 class="mid">The everyday difference</h3>
  <table class="rows" role="table">
    <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col"></th><th role="columnheader" scope="col">AI in a data center</th><th role="columnheader" scope="col">AI on your own device</th></tr></thead>
    <tbody role="rowgroup">
      <tr role="row"><td role="cell">Who pays</td><td role="cell" data-l="AI in a data center">The developer or the subscriber, at the provider&rsquo;s price</td><td role="cell" data-l="AI on your own device">The person using it, with a device they already own. No per-token bill</td></tr>
      <tr role="row"><td role="cell">Who decides</td><td role="cell" data-l="AI in a data center">The provider sets the prices, limits and rules, and can change them</td><td role="cell" data-l="AI on your own device">The user picks the model and chooses which sites may use it</td></tr>
      <tr role="row"><td role="cell">Where prompts go</td><td role="cell" data-l="AI in a data center">To the provider&rsquo;s servers</td><td role="cell" data-l="AI on your own device">To the model on the device. The SDK sends them nowhere else</td></tr>
      <tr role="row"><td role="cell">Without internet</td><td role="cell" data-l="AI in a data center">Stops</td><td role="cell" data-l="AI on your own device">Keeps working with the extension, once a model is downloaded</td></tr>
      <tr role="row"><td role="cell">Best at</td><td role="cell" data-l="AI in a data center">The largest models and the hardest problems</td><td role="cell" data-l="AI on your own device">Everyday tasks, and production features a smaller model does well</td></tr>
    </tbody>
  </table>
  <p class="note" style="font-size:.9rem">Sources checked December 29, 2026.</p>
</section>

<section id="how">
  <h2>How it works</h2>
  <p class="big">Your page doesn&rsquo;t run the model itself. The SDK adds a small frame called the <strong>hub</strong>.</p>
  <p class="sub">The hub passes messages between your page and the model. The user decides whether your site may connect.</p>
  <div class="flow" role="img" aria-label="Your page talks to the SDK, the SDK talks to the hub, and the hub talks to the model on the user's device">
    <div class="node"><b>Your page</b><small>any website or app</small></div><div class="arrow">&rarr;</div>
    <div class="node"><b>SDK</b><small>two script tags</small></div><div class="arrow">&rarr;</div>
    <div class="node hub"><b>Hub</b><small>from the extension or this website</small></div><div class="arrow">&rarr;</div>
    <div class="node"><b>Model</b><small>on the user&rsquo;s device</small></div>
  </div>
  <p class="sub"><strong>There are three ways to run the model, and your chat code stays the same for all of them.</strong> If the user has the extension and the Native Companion, the extension uses the companion for models too big for a browser. If they have only the extension, it runs the model in the browser. If they have neither, the SDK falls back to the website hub.</p>
  <table class="rows" role="table">
    <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col"></th><th role="columnheader" scope="col">When it is used</th><th role="columnheader" scope="col">What it adds</th></tr></thead>
    <tbody role="rowgroup">
      <tr role="row"><td role="cell">1. Native Companion (<a href="native-setup.html">setup guide</a>)</td><td role="cell" data-l="When it is used">Installed alongside the extension</td><td role="cell" data-l="What it adds">Bigger models through llama.cpp, image generation, and a local API server for other programs and agents</td></tr>
      <tr role="row"><td role="cell">2. Free Artificial Intelligence&trade; extension</td><td role="cell" data-l="When it is used">Installed in Chrome, Edge or Brave on a computer</td><td role="cell" data-l="What it adds">One model download shared by every app, offline use, and more than text: vision, embeddings, speech and music</td></tr>
      <tr role="row"><td role="cell">3. Website hub</td><td role="cell" data-l="When it is used">No extension</td><td role="cell" data-l="What it adds">Text chat with nothing to install, on the GPU (WebGPU) or the CPU. Needs the internet to load</td></tr>
    </tbody>
  </table>
  <p class="note">All three are in open alpha. Version 3.5 of the extension is being tested before it goes to the Chrome Web Store.</p>
  <h3 class="mid">Why there are two script tags, in that order</h3>
  <p class="sub">The first tag loads the SDK from the extension, which is already on the user&rsquo;s device, so it works with no internet. The second loads it from this website, which can&rsquo;t be reached offline. With the extension&rsquo;s copy first, a page never waits on the network for something the user already has. Without the extension, the first tag fails harmlessly and the second takes over.</p>
</section>

<section id="start">
  <h2>Add it to a page</h2>
  <p class="sub">Load the script, mount the connect button, ask for a reply. The text streams in as it is written.</p>
<pre>&lt;!-- the extension's copy: works offline --&gt;
&lt;script src="chrome-extension://nnphjkbancpfcdoiljpagdjpcmjkgbgg/web/byob-web-sdk-v3.5.js"&gt;&lt;/script&gt;
&lt;!-- the official URL: used when the one above did not load --&gt;
&lt;script src="https://bringyourownbrain.org/byob-web-sdk-v3.5.js"&gt;&lt;/script&gt;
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
  <p class="note">For a real app, copy the <a href="documentation.html#setup">Starter Block</a> from the documentation. It also handles the cases where local AI is missing, refused or unreachable.</p>
</section>

<section id="features">
  <h2>What the SDK gives you</h2>
  <p class="sub">On its own, the SDK gives any page private, local chat with nothing to install. When the user has the extension, the same SDK also reaches vision, embeddings, speech and music, and the Native Companion adds images and bigger models. If your app asks for something this user doesn&rsquo;t have, the SDK tells your app, so you can suggest the extension.</p>
  <div class="grid">
    <div class="card fix"><h3>Bring existing AI code</h3><p><code>patchFetch</code>&trade; answers calls made for OpenAI, Anthropic, Gemini, Ollama and similar APIs with the user&rsquo;s own model. It reads no API key and, by default, never falls back to the cloud.</p></div>
    <div class="card fix"><h3>Ask by role, not by model</h3><p>With the extension, ask for text, vision, speech, images or music. <code>getCapabilities()</code> tells your app what this user has, so it can adapt.</p></div>
    <div class="card fix"><h3>Made for slow hardware</h3><p>Three priorities, streaming, and cancel at any time. Every request ends with one clear result: done, error or cancelled.</p></div>
    <div class="card fix"><h3>Tools and JSON</h3><p>Through <code>patchFetch</code>: tool calling and JSON output, both best effort. Small models miss sometimes, so check the answer and keep a fallback.</p></div>
    <div class="card fix"><h3>Programs and agents too</h3><p>The Native Companion can serve the user&rsquo;s model on <code>127.0.0.1</code>, behind a token, in OpenAI, Anthropic and Ollama formats.</p></div>
    <div class="card fix"><h3>Private by design</h3><p>Conversations are not stored by the hub. The app you are using still sees what you type into it, so use apps you trust.</p></div>
  </div>
</section>

<section id="protocol">
  <h2>The core protocol at a glance</h2>
  <p class="sub">Seven message types cover connecting and chatting. The <a href="documentation.html#protocol">specification</a> has every field and rule, and is enough to build your own client.</p>
  <div class="two">
    <table class="msgs"><tr><th>Page &rarr; hub</th><th></th></tr>
      <tr><td>BYOB_HELLO</td><td>Are you there? Repeated until the hub answers.</td></tr>
      <tr><td>BYOB_OPEN</td><td>Start the connect flow.</td></tr>
      <tr><td>BYOB_CHAT</td><td>Generate a reply (messages and options).</td></tr>
      <tr><td>BYOB_CANCEL</td><td>Stop that request.</td></tr></table>
    <table class="msgs"><tr><th>Hub &rarr; page</th><th></th></tr>
      <tr><td>BYOB_STATE</td><td>idle, ready, error or denied.</td></tr>
      <tr><td>BYOB_UI</td><td>Expand or collapse the connect box, or show it as a small banner.</td></tr>
      <tr><td>BYOB_STREAM_EVENT</td><td>CHUNK, then exactly one of DONE, ERROR or CANCELLED.</td></tr></table>
  </div>
</section>

<section id="apps">
  <h2>Find an app you like. Give it private AI.</h2>
  <p class="sub">GitHub is full of good open-source tools, with and without AI. Look for one you already use, or wish you did, and ask what it could do if AI were private and had no per-use cost.</p>
  <div class="grid">
    <div class="card fix"><h3>It has no AI yet</h3><p>Fork it, add the SDK, and give it one useful feature: a summary, a plain-language search, a helper that explains things.</p></div>
    <div class="card fix"><h3>It already uses cloud AI</h3><p>Fork it, add the SDK and <code>patchFetch</code>, and its AI calls can go to the user&rsquo;s own model instead.</p></div>
    <div class="card fix"><h3>You built it</h3><p>Add the SDK to your own project and let people run its AI features on their own device.</p></div>
  </div>
  <p class="note"><strong>Get it listed:</strong> keep the original license and credit, and add the topic <code>byob-ai</code> to your public GitHub repository. Our scanner looks for open-source apps with that topic and adds them to the <a href="https://freeartificialintelligence.org/marketplace">Free AI marketplace</a>. A fork appears under the original app, with credit to both. Nobody has to approve it: new apps start as untested, and the people who try them do the rating.</p>
</section>

<section id="anti-patterns">
  <h2>Anti-patterns to avoid</h2>
  <p class="sub">Several of these look fine on a fast computer and only break on someone else&rsquo;s.</p>
  <table class="rows" role="table">
    <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">Don&rsquo;t</th><th role="columnheader" scope="col">What happens</th><th role="columnheader" scope="col">Do this instead</th></tr></thead>
    <tbody role="rowgroup">
      <tr role="row"><td role="cell">Make people wait for the AI</td><td role="cell" data-l="What happens">Buttons lock and the app freezes on slower devices</td><td role="cell" data-l="Do this instead">Respond right away and let the AI&rsquo;s text arrive after. Always have a version without AI</td></tr>
      <tr role="row"><td role="cell">Put an API key in the page</td><td role="cell" data-l="What happens">Anyone can copy it and spend your money</td><td role="cell" data-l="Do this instead">Use local AI. It needs no key</td></tr>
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
  <p class="sub">This is an open alpha. Details on where it stands are in the <a href="documentation.html#verified">documentation</a> and <a href="known-issues.html">known issues</a>.</p>
  <p class="sub"><strong>Found a bug?</strong> Tell us on the <a href="https://freeartificialintelligence.org/contact/">contact page</a> or <a href="https://github.com/joshuadd79/bringyourownbrain-site-PUBLIC/issues">on GitHub</a>. Say what device and browser you used, what you did, and what happened. Please leave out passwords, keys and private chats.</p>
</section>

<section id="ai-assistants">
  <div class="callout">
    <h2>Building with a coding assistant?</h2>
    <p class="sub" style="margin-bottom:1rem">Give it <a href="llms.txt">llms.txt</a> first. It has the complete v3.5 API, the exact shape of every result, and the mistakes assistants make most. Then ask: <em>&ldquo;Build me a BYOB app (https://bringyourownbrain.org/documentation.html) that &hellip;&rdquo;</em></p>
    <div class="btns" style="justify-content:flex-start">
      <a class="btn primary" href="llms.txt">Open llms.txt</a>
      <a class="btn" href="documentation.html#with-ai">Guide for AI-built apps</a>
    </div>
  </div>
</section>

<section class="share" aria-label="Share this page">
  <p>Know someone who should see this?</p>
    <div class="sharebar">
      <a class="btn small star" href="https://github.com/joshuadd79/bringyourownbrain-site-PUBLIC" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.1-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>Star on GitHub</a>
      <button class="btn small js-share" type="button" hidden>Share&hellip;</button>
      <button class="btn small js-copylink" type="button">Copy link</button>
      <a class="btn small" href="https://x.com/intent/tweet?text=Local%20AI%20for%20the%20entire%20web&amp;url=https%3A%2F%2Fbringyourownbrain.org%2F" target="_blank" rel="noopener">X</a>
      <a class="btn small" href="https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fbringyourownbrain.org%2F" target="_blank" rel="noopener">Facebook</a>
      <a class="btn small" href="https://www.reddit.com/submit?url=https%3A%2F%2Fbringyourownbrain.org%2F&amp;title=Local%20AI%20for%20the%20entire%20web" target="_blank" rel="noopener">Reddit</a>
      <a class="btn small" href="https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fbringyourownbrain.org%2F" target="_blank" rel="noopener">LinkedIn</a>
      <a class="btn small" href="https://bsky.app/intent/compose?text=Local%20AI%20for%20the%20entire%20web%20https%3A%2F%2Fbringyourownbrain.org%2F" target="_blank" rel="noopener">Bluesky</a>
    </div>
</section>
</main>

<script>
// Runs in the visitor's browser only. Nothing here is sent to this website.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  // The prompt. Keep it the same as the one in documentation.html, section 22.
  var PROMPT = [
  "Build me a free AI bringyourownbrain.org app: {IDEA}",
  "What the AI does in it: {AI}",
  "From the internet, the app needs: {NET}",
  "",
  "Rules:",
  "1. First read https://bringyourownbrain.org/llms.txt and https://bringyourownbrain.org/documentation.html. Use only what they document. If you can't open them, tell me instead of guessing.",
  "2. Give me one complete .html file with everything inside it: plain CSS and JavaScript, system fonts. No Tailwind, no CDN, no API keys, no accounts. If a library is really needed, put its code in the file with its license notice.",
  "3. Copy this safety line exactly, right after the charset line in <head>. If I listed something from the internet, add only that address, and tell me which one:",
  "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline' https://bringyourownbrain.org chrome-extension://nnphjkbancpfcdoiljpagdjpcmjkgbgg; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src chrome-extension://nnphjkbancpfcdoiljpagdjpcmjkgbgg; frame-src https://bringyourownbrain.org chrome-extension://nnphjkbancpfcdoiljpagdjpcmjkgbgg; form-action 'none'; base-uri 'none'\">",
  "4. Load the SDK with exactly these two lines, in this order:",
  "<script src=\"chrome-extension://nnphjkbancpfcdoiljpagdjpcmjkgbgg/web/byob-web-sdk-v3.5.js\"><\/script>",
  "<script src=\"https://bringyourownbrain.org/byob-web-sdk-v3.5.js\"><\/script>",
  "5. The app must work without the AI and never wait for it. Use the AI as soon as it connects, even in the middle of a game. Ask it for one or two short sentences, with enough max_tokens to finish them. Use text AI only, through brain.chat(): no AI pictures, voice, music or other features, even if the documentation describes them. If my idea needs one, tell me.",
  "6. Always show which one is talking: \"Local AI\" or \"Scripted\". Never quietly replace something I asked for with a fake or simulated version. If you can't build it as asked, stop, tell me why, and ask me what to do.",
  "7. Make it work well on phones and computers, with controls that are easy to use on a touch screen.",
  "8. Include the app facts block described in llms.txt, filled in truthfully.",
  "9. I may not know how to code, so use plain words and keep your replies short.",
  "",
  "After each version, tell me what you tested and what you didn't. Then suggest up to three features, or tell me if you think it's ready to publish on itch.io. Let me choose. When I say it's ready, offer a simple step-by-step guide: create an HTML project, upload the file, tick \"This file will be played in the browser\", answer the AI question honestly, test it as a draft, then make it public. If I'm on a phone, tell me the AI may only connect after the file is on itch.io, not when I open the download."
  ];
  var ONE_LINE = function (s) { return s.replace(/\s+/g, ' ').trim(); };

  function buildPrompt() {
    var idea = ONE_LINE($('m-idea').value) || $('m-idea').placeholder;
    var ai = ONE_LINE($('m-ai').value) || 'Suggest something fun or useful it could do, and build your best suggestion.';
    var net = $('m-netyes').checked ? (ONE_LINE($('m-net').value) || 'Ask me what it needs before you build.') : 'nothing';
    // One pass, with a function: whatever people type, such as "$1" or "{AI}", stays exactly as they typed it.
    var fill = { '{IDEA}': idea, '{AI}': ai, '{NET}': net };
    return PROMPT.join('\n').replace(/\{(IDEA|AI|NET)\}/g, function (m) { return fill[m]; });
  }
  function refresh() {
    var p = buildPrompt(), q = encodeURIComponent(p);
    $('m-prompt').textContent = p;
    $('m-chatgpt').href = 'https://chatgpt.com/?q=' + q;
    $('m-google').href = 'https://www.google.com/search?udm=50&q=' + q;
  }
  function say(t) { $('m-say').textContent = t; }
  function needIdea() {
    if (ONE_LINE($('m-idea').value)) return false;
    say('First tell us what you want to make.'); $('m-idea').focus(); return true;
  }
  function copy(text, ok, no) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, no); else no();
  }

  $('make').addEventListener('input', refresh);
  $('make').addEventListener('submit', function (e) { e.preventDefault(); });
  document.querySelectorAll('input[name=net]').forEach(function (r) {
    r.addEventListener('change', function () { $('m-net').hidden = !$('m-netyes').checked; refresh(); });
  });
  document.querySelectorAll('.chips button').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = $('m-ai'), now = ONE_LINE(t.value), add = b.textContent;
      if (now.toLowerCase().indexOf(add.toLowerCase()) >= 0) return;
      t.value = (now ? now + ', ' + add.charAt(0).toLowerCase() + add.slice(1) : add).slice(0, 300); refresh();
    });
  });
  $('m-copy').addEventListener('click', function () {
    if (needIdea()) return;
    copy(buildPrompt(), function () { say('Copied. Paste it into any AI.'); }, function () {
      var d = $('m-prompt').parentNode; d.open = true;
      var r = document.createRange(); r.selectNodeContents($('m-prompt')); var s = getSelection(); s.removeAllRanges(); s.addRange(r);
      say('Your browser blocked copying. The prompt is selected below: copy it from there.');
    });
  });
  ['m-chatgpt', 'm-google'].forEach(function (id) {
    $(id).addEventListener('click', function (e) {
      if (needIdea()) { e.preventDefault(); return; }
      refresh();
      copy(buildPrompt(), function () { say('We copied the prompt too. If the box opens empty, paste it in.'); },
        function () { say('If the box opens empty, come back and copy the prompt.'); });
    });
  });
  refresh();

  var LINK = 'https://bringyourownbrain.org/';
  document.querySelectorAll('.js-copylink').forEach(function (b) {
    b.addEventListener('click', function () { copy(LINK, function () { b.textContent = 'Copied'; }, function () { b.textContent = 'bringyourownbrain.org'; }); });
  });
  if (navigator.share) document.querySelectorAll('.js-share').forEach(function (b) {
    b.hidden = false;
    b.addEventListener('click', function () { navigator.share({ title: document.title, url: LINK }).catch(function () {}); });
  });
})();
</script>

<footer>
  <a href="documentation.html">Documentation</a>
  <a href="llms.txt">llms.txt</a>
  <a href="native-setup.html">Native Companion guide</a>
  <a href="known-issues.html">Known issues</a>
  <p style="margin-top:.8rem">bringYourOwnBrain SDK v3.5: the SDK and extension are Apache-2.0.</p>
  <p style="margin-top:1.2rem">Vibe-coded with AI. Deployment managed by Claude (AI) and Joshua (Responsible Human): every change is reviewed and approved by a human before it goes live.</p>
  <p style="margin-top:.8rem"><a href="#status">Report a bug</a> <a href="changelog.html">Changelog</a> <a href="privacy.html">Privacy and cookies</a> <a href="terms.html">Terms</a></p>
  <p style="margin-top:.8rem;font-size:.85rem"><!--stamp-->Last updated: see the changelog<!--/stamp--></p>
</footer>

</div>
</body>
</html>
