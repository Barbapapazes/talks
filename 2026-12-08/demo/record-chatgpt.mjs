import { Buffer } from 'node:buffer'
import { execFile } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

// Run from the repository root with agent-browser 0.45.0 on PATH:
// npx --yes --package agent-browser@0.45.0 -c 'node 2026-12-08/demo/record-chatgpt.mjs'
// In your usual Chrome, sign in to ChatGPT and enable remote debugging at
// chrome://inspect/#remote-debugging. Approve Chrome's connection prompt.
// Optionally set CHATGPT_DEMO_CDP to the browser's full ws:// debugger URL.
// --attached uses an existing CHATGPT_DEMO_SESSION and its task tab instead.
// Never copy cookies, export auth state, solve challenges, or close the user's browser.
// Requires ffmpeg on PATH. Raw footage and public conversation diagnostics go to /tmp.
const exec = promisify(execFile)
const log = message => process.stdout.write(`${message}\n`)
const directory = dirname(fileURLToPath(import.meta.url))
const assets = resolve(directory, '../src/assets')
const browser = process.env.AGENT_BROWSER_BIN || 'agent-browser'
const session = process.env.CHATGPT_DEMO_SESSION || 'chatgpt-demo-record'
const take = process.env.CHATGPT_DEMO_TAKE || join(tmpdir(), `chatgpt-mcp-demo-${Date.now()}`)
const pluginId = 'plugin_asdk_app_6acb5dda1bec8191ab59fab2f03220c3'
const pluginPath = `/plugins/${pluginId}?search=soubiran`
const prompts = [
  'Find two English articles by Estéban Soubiran about AI agents changing how we use the web. Give each title, link, and a one-line takeaway.',
  'Now find the English page for Estéban\'s "Website as a search bar" talk. Give its title, date, link, and one sentence connecting it to these articles.',
]
const events = []
let start
let recording = false

async function run(command, args) {
  const { stdout, stderr } = await exec(command, args, { timeout: 180_000, maxBuffer: 8 * 1024 * 1024 })
  if (stderr.trim())
    console.error(stderr.trim())
  return stdout.trim()
}

function ab(...args) {
  return run(browser, ['--session', session, ...args])
}

async function evaluate(source) {
  const result = JSON.parse(await ab('eval', '-b', Buffer.from(source).toString('base64'), '--json'))
  if (!result.success)
    throw new Error(result.error?.message || JSON.stringify(result.error))
  return result.data.result
}

function pause(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function mark(event, extra = {}) {
  const entry = {
    seconds: Number(((performance.now() - start) / 1000).toFixed(2)),
    event,
    ...extra,
  }
  events.push(entry)
  log(JSON.stringify(entry))
}

function hasButton(name) {
  return evaluate(`Array.from(document.querySelectorAll('button')).some(button =>
    (button.getAttribute('aria-label') || button.textContent.trim()) === ${JSON.stringify(name)}
    && button.getClientRects().length > 0 && getComputedStyle(button).visibility !== 'hidden'
  )`)
}

async function activateButton(name) {
  // Use the real button handler without coordinate or delayed-focus races in
  // attached Chrome. This never changes responses or bypasses application logic.
  await evaluate(`(() => {
    const root = ${JSON.stringify(name)} === 'Plugins' ? document.querySelector('nav[aria-label="App navigation"]') : document;
    const buttons = [...root.querySelectorAll('button')].filter(button =>
      (button.getAttribute('aria-label') || button.textContent.trim()) === ${JSON.stringify(name)}
      && button.getClientRects().length > 0 && getComputedStyle(button).visibility !== 'hidden'
    );
    if (buttons.length !== 1) throw new Error('Expected exactly one button: ' + ${JSON.stringify(name)});
    buttons[0].click();
    return true;
  })()`)
}

async function sendPrompt(text, turn, expectedPath) {
  await evaluate(`(() => {
    const editors = [...document.querySelectorAll('[role="textbox"][contenteditable="true"]')];
    editors.forEach(editor => editor.removeAttribute('data-chatgpt-demo-editor'));
    const editor = editors.find(editor => editor.getClientRects().length > 0 && getComputedStyle(editor).visibility !== 'hidden');
    if (!editor) throw new Error('No visible composer.');
    editor.setAttribute('data-chatgpt-demo-editor', '');
    return true;
  })()`)
  mark('typing', { turn, text })
  await ab('type', '[data-chatgpt-demo-editor]', '--delay', '30', '--', text)
  await pause(900)
  mark('submit', { turn })
  await ab('press', 'Enter')
  // Wait for this turn's actual answer and the normal composer controls, not
  // just dispatch acceptance or a fixed sleep. Other ChatGPT tabs are untouched.
  await ab('wait', '--fn', `(() => {
    // ChatGPT retains hidden route/composer trees. Inspect only the visible one.
    const region = [...document.querySelectorAll('[role="region"][aria-label="Conversation"]')]
      .find(element => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden');
    const answers = region && [...region.querySelectorAll('[role="heading"], h1, h2, h3, h4, h5, h6')]
      .filter(heading => heading.textContent.trim().startsWith('ChatGPT said:'));
    const stop = [...document.querySelectorAll('button')].some(button =>
      /^(Stop|Stop response|Stop streaming)$/.test(button.getAttribute('aria-label') || '')
      && button.getClientRects().length > 0 && getComputedStyle(button).visibility !== 'hidden'
    );
    const source = region && [...region.querySelectorAll('a[href]')].some(link => link.href.includes(${JSON.stringify(expectedPath)}));
    return answers?.length >= ${turn} && source && !stop;
  })()`, '--timeout', '120000')
  mark('complete', { turn })
  if (await hasButton('Scroll to bottom'))
    await activateButton('Scroll to bottom')
  await pause(4500)
  await ab('screenshot', join(take, `turn-${turn}.png`))
}

async function main() {
  await mkdir(take, { recursive: true })
  try {
    if (!process.argv.includes('--attached')) {
      const connection = process.env.CHATGPT_DEMO_CDP
        ? ['--cdp', process.env.CHATGPT_DEMO_CDP]
        : ['--auto-connect']
      await ab(...connection, '--pin-tab', 'tab', 'new', 'https://chatgpt.com/')
      await ab('wait', '--fn', `Array.from(document.querySelectorAll('button')).some(button => (button.getAttribute('aria-label') || button.textContent.trim()) === 'Plugins')`, '--timeout', '30000')
      await activateButton('Plugins')
    }
    // Use native 1080p capture: repeated HiDPI emulation can hang screenshots
    // in an attached Chrome. Enlarge typography without changing any content.
    await ab('set', 'viewport', '1920', '1080', '1')
    const css = await readFile(join(directory, 'chatgpt-presentation.css'), 'utf8')
    await evaluate(`(() => {
      document.getElementById('chatgpt-demo-presentation')?.remove();
      const style = document.createElement('style');
      style.id = 'chatgpt-demo-presentation';
      style.textContent = ${JSON.stringify(css)};
      document.head.append(style);
      return true;
    })()`)
    await ab('wait', '--fn', `location.pathname === '/plugins' || location.pathname === '/plugins/${pluginId}'`)
    await ab('wait', '--fn', `document.querySelector('input[placeholder="Search plugins"]') || [...document.querySelectorAll('h1')].some(h => h.textContent === 'Soubiran.dev')`)
    await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))')
    await ab('record', 'start', join(take, 'raw.mp4'), '--fps', '30')
    recording = true
    start = performance.now()
    mark('start')
    await pause(1700)

    if (await evaluate(`location.pathname === '/plugins'`)) {
      mark('search-plugin')
      await ab('type', 'input[placeholder="Search plugins"]', '--delay', '90', 'soubiran')
      await ab('wait', `a[href=${JSON.stringify(pluginPath)}]`)
      await pause(1000)
      await ab('focus', `a[href=${JSON.stringify(pluginPath)}]`)
      await ab('press', 'Enter')
    }
    await ab('wait', '--fn', `Array.from(document.querySelectorAll('button')).some(b => ['Install plugin', 'Try in chat'].includes(b.textContent.trim()))`)
    if (await hasButton('Install plugin')) {
      mark('install-plugin')
      await pause(1800)
      await activateButton('Install plugin')
      await ab('wait', '--text', 'Connect Soubiran.dev')
      await pause(2000)
      await activateButton('Connect Soubiran.dev')
      await ab('wait', '--text', 'Try in chat')
      mark('installed')
    }
    else {
      mark('already-installed')
    }
    await pause(2000)
    await activateButton('Try in chat')
    const mentionReady = `Array.from(document.querySelectorAll('[role="textbox"][contenteditable="true"]')).some(editor => editor.getClientRects().length > 0 && getComputedStyle(editor).visibility !== 'hidden' && editor.querySelector('[plugin-mention-name="soubiran-dev"]'))`
    await ab('wait', '--fn', mentionReady)
    if (await hasButton('Chat'))
      await activateButton('Chat')
    await ab('wait', '--fn', mentionReady)
    // Keep the genuine plugin mention. Select only the example's text after it
    // and replace it through normal typing, rather than rewriting the editor DOM.
    await evaluate(`(() => {
      const editor = [...document.querySelectorAll('[role="textbox"][contenteditable="true"]')]
        .find(element => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden');
      const mention = editor.querySelector('[plugin-mention-name="soubiran-dev"]');
      if (!mention) throw new Error('The Soubiran.dev plugin mention is missing.');
      editor.focus();
      const range = document.createRange();
      range.setStartAfter(mention);
      range.setEndAfter(editor.lastChild);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      return true;
    })()`)
    await sendPrompt(` ${prompts[0]}`, 1, '/posts/from-browsing-to-asking-the-web-learns-to-take-action')
    await sendPrompt(prompts[1], 2, '/talks/2026-12-08/')
    await ab('snapshot').then(snapshot => writeFile(join(take, 'conversation.txt'), snapshot))
    const state = await evaluate(`(() => {
      const region = [...document.querySelectorAll('[role="region"][aria-label="Conversation"]')]
        .find(element => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden');
      return {
        text: region.innerText,
        sources: [...region.querySelectorAll('a[href]')].map(link => ({ title: link.textContent.trim(), url: link.href })),
        viewport: { width: innerWidth, height: innerHeight, density: devicePixelRatio },
      };
    })()`)
    if (/returned empty|unable to find|could(?: not|n't) find|no matching|failed to retrieve/i.test(state.text))
      throw new Error('Review the actual response: it reports an incomplete lookup.')
    await ab('screenshot', join(take, 'poster.png'))
    await pause(3000)
    mark('finish')
    const capture = JSON.parse(await ab('record', 'stop', '--json'))
    recording = false
    if (!capture.success)
      throw new Error('Recording did not stop successfully.')
    await writeFile(join(take, 'take.json'), `${JSON.stringify({
      plugin: `https://chatgpt.com${pluginPath}`,
      prompts,
      events,
      state,
      capture: capture.data,
    }, null, 2)}\n`)
    log(`Raw recording and diagnostics: ${take}`)
    log(`Review the take before publishing video and poster to ${assets}.`)
  }
  catch (error) {
    await ab('snapshot').then(snapshot => writeFile(join(take, 'failure.txt'), snapshot)).catch(() => {})
    await ab('screenshot', join(take, 'failure.png')).catch(() => {})
    throw error
  }
  finally {
    if (recording)
      await ab('record', 'stop').catch(console.error)
    // Deliberately keep the task tab and the user's Chrome open for review.
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
