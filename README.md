# bringYourOwnBrain™ (BYOB™)

**Private AI for any web page, running on the visitor's own device.** An open protocol and a free web SDK. No API keys and no per-token bills.

This repository holds the website [bringyourownbrain.org](https://bringyourownbrain.org/), the web SDK, and the page that runs the AI inside other people's apps.

**Status: open alpha (v3.5).** It works in our tests and on some real devices, and it still has [known issues](https://bringyourownbrain.org/known-issues.html).

## Make an app without code

Use the [app maker](https://bringyourownbrain.org/#make) on the home page. Answer up to three questions, then take the prompt to any AI.

## Add it to your own page

```html
<!-- The extension's copy. It works offline. Without the extension, it fails harmlessly. -->
<script src="chrome-extension://nnphjkbancpfcdoiljpagdjpcmjkgbgg/web/byob-web-sdk-v3.5.js"></script>
<!-- The official copy. It is used when the first one did not load. -->
<script src="https://bringyourownbrain.org/byob-web-sdk-v3.5.js"></script>

<div id="ai-connector"></div>
<script>
  const brain = new BringYourOwnBrainWeb({
    container: document.getElementById('ai-connector'),
    width: '220px', height: '44px',
    onState: (state) => console.log(state)   // 'idle' | 'ready' | 'error' | 'denied'
  });
  brain.mount();                             // call it once

  async function hello() {                   // call this after the state is 'ready'
    return brain.chat([{ role: 'user', content: 'Hello' }],
                      { onChunk: (text) => console.log(text) });
  }
</script>
```

For a real app, copy the [Starter Block](https://bringyourownbrain.org/documentation.html#setup) from the documentation. It also handles a missing, refused or unreachable AI. Please load the SDK from the addresses above and don't host your own copy, so people keep one shared model download.

## Read more

| | |
|---|---|
| [Documentation](https://bringyourownbrain.org/documentation.html) | The full developer guide and the protocol |
| [llms.txt](https://bringyourownbrain.org/llms.txt) | The same rules for AI coding assistants |
| [Safe Apps](https://bringyourownbrain.org/documentation.html#safe-apps) | How to keep data inside your app |
| [What is tested, and what isn't](https://bringyourownbrain.org/documentation.html#verified) | Where the project really stands |
| [Changelog](https://bringyourownbrain.org/changelog.html) | Every change to the website, and who approved it |
| [Privacy and cookies](https://bringyourownbrain.org/privacy.html) and [Terms](https://bringyourownbrain.org/terms.html) | |

## What is in here

| | |
|---|---|
| `site/` | Everything on the website |
| `site/byob-web-sdk-v3.5.js` | The web SDK. The `-v2` and `-v3` files are the same code under older addresses, kept so existing apps go on working |
| `site/connect-v2.html`, `site/offscreen-v2.js` | The page that runs the AI when someone doesn't have the extension |
| `deploy/`, `.github/` | How the website is published |

The source code of the browser extension and the Native Companion is not in this repository.

## How changes are made

1. Claude (AI) prepares each change as a pull request, where every changed line is public.
2. Joshua (Responsible Human) reviews it, and merges it or sends it back.
3. Joshua approves the deploy. Only then does it go live.

## Found a bug, or have an idea?

[Open an issue](https://github.com/joshuadd79/bringyourownbrain-site-PUBLIC/issues), or use the [contact page](https://freeartificialintelligence.org/contact/). Tell us your device and browser, what you did, and what happened.

Issues are public. Please leave out passwords, API keys and private chats. For security problems or anything private, use the email address on the contact page.

## License

[Apache License 2.0](LICENSE), with credits in [NOTICE](NOTICE). The project's names are not part of the license: see the [trademark notes](site/TRADEMARKS.md).
