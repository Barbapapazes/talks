import { Buffer } from 'node:buffer'
import { execFile } from 'node:child_process'
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

// Run from the repository root with agent-browser 0.45.0 on PATH:
// npx --yes --package agent-browser@0.45.0 -c 'node 2026-12-08/demo/record.mjs'
// Requires Google Chrome with Prompt API support, ffmpeg, ffprobe, and cwebp.
// A real desktop/GPU is used: headless SwiftShader did not run this model reliably.
const exec = promisify(execFile)
const log = message => process.stdout.write(`${message}\n`)
const directory = dirname(fileURLToPath(import.meta.url))
const assets = resolve(directory, '../src/assets')
const session = process.env.CODE_DEMO_SESSION || 'code-demo-record'
const profile = process.env.CODE_DEMO_PROFILE || join(homedir(), '.cache/talks/prompt-api-demo-chrome')
const take = process.env.CODE_DEMO_TAKE || join(tmpdir(), `prompt-api-demo-${Date.now()}`)
const browser = process.env.AGENT_BROWSER_BIN || 'agent-browser'
const chrome = process.env.CODE_DEMO_CHROME || '/usr/bin/google-chrome'
const rehearse = process.argv.includes('--rehearse')
const demoCode = 'const withVAT = (price: number) => price * 1.2'
const demoTitle = 'Price with VAT'
const events = []
let recording = false
let start

async function run(command, args) {
  const { stdout, stderr } = await exec(command, args, { timeout: 660_000, maxBuffer: 8 * 1024 * 1024 })
  if (stderr.trim())
    console.error(stderr.trim())
  return stdout.trim()
}

function ab(...args) {
  return run(browser, ['--session', session, ...args])
}

async function evaluate(source) {
  const output = JSON.parse(await ab('eval', '-b', Buffer.from(source).toString('base64'), '--json'))
  if (!output.success)
    throw new Error(output.error?.message || JSON.stringify(output.error))
  return output.data.result
}

function pause(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function mark(event, extra = {}) {
  const entry = {
    seconds: start
      ? Number(((performance.now() - start) / 1000).toFixed(2))
      : 0,
    event,
    ...extra,
  }
  events.push(entry)
  log(JSON.stringify(entry))
}

async function prompt(text, turn, expected, requiredTool, pasteCode = false) {
  mark('typing', { text })
  await ab('type', 'textarea[placeholder="Type your message here…"]', '--delay', '38', '--', text)
  if (pasteCode) {
    await pause(500)
    // Paste source code like a real user, rather than sending Enter keystrokes.
    await ab('keyboard', 'inserttext', `\n\n\`\`\`\n${demoCode}\n\`\`\`\n\nStop after set_code.`)
    mark('paste', { code: demoCode })
  }
  await pause(pasteCode ? 1800 : 900)
  mark('submit', { turn })
  await ab('press', 'Enter')
  await ab('wait', '--fn', `
    document.querySelectorAll('aside article').length >= ${turn * 2}
    && !document.querySelector('aside button[aria-label="Stop response"]')
    && !document.querySelector('aside').textContent.includes('Loading...')
  `, '--timeout', '45000')
  await ab('wait', '--fn', `(() => {
    const body = document.querySelector('aside [data-slot="body"]');
    const last = document.querySelector('aside article:last-of-type');
    return body && last && last.getBoundingClientRect().bottom <= body.getBoundingClientRect().bottom + 2;
  })()`)
  const state = await evaluate(`({
    title: new URLSearchParams(location.search).get('title'),
    gradient: new URLSearchParams(location.search).get('gradient'),
    language: new URLSearchParams(location.search).get('language'),
    code: document.querySelector('main textarea').value,
    tools: [...document.querySelectorAll('aside article:last-of-type button')].map(e => e.textContent.trim()).filter(name => ['set_code', 'set_code_options', 'capture_code'].includes(name)),
    online: navigator.onLine,
    errors: [...document.querySelectorAll('aside .text-error')].map(e => e.textContent),
    messages: [...document.querySelectorAll('aside article')].map(e => e.innerText),
  })`)
  const validState = Object.entries(expected).every(([key, value]) => state[key] === value)
  const unexpectedDownload = requiredTool !== 'capture_code' && state.tools.includes('capture_code')
  if (state.errors.length || state.online || !validState || !state.tools.includes(requiredTool) || unexpectedDownload) {
    throw new Error(`Unexpected assistant result: ${JSON.stringify(state)}`)
  }
  mark('complete', { turn, state })
}

async function main() {
  await mkdir(take, { recursive: true })
  await mkdir(assets, { recursive: true })
  const downloads = join(take, 'downloads')
  await mkdir(downloads, { recursive: true })
  const raw = join(take, 'raw.mp4')
  const frame = join(take, 'poster.png')
  const initialCode = ''
  const url = new URL(process.env.CODE_DEMO_URL || 'https://code.soubiran.dev/')
  url.searchParams.set('code', Buffer.from(initialCode).toString('base64'))
  url.searchParams.set('language', 'markdown')
  url.searchParams.set('gradient', 'purple')

  try {
    await ab('close') // Only this named task session, never the user's browser.
    await ab('--headed', '--executable-path', chrome, '--profile', profile, '--download-path', downloads, '--args', '--enable-features=PromptAPIForGeminiNano,OptimizationGuideOnDeviceModel,WebMCP\n--window-size=1920,1080', 'open', url.href)
    await ab('set', 'viewport', '1920', '1080')
    await ab('wait', '--fn', `Array.from(document.querySelectorAll('main button')).some(b => /^(Initialize Assistant|Assistant)$/.test(b.textContent.trim()))`)
    if (await evaluate(`Array.from(document.querySelectorAll('main button')).some(b => b.textContent.trim() === 'Initialize Assistant')`)) {
      log('Preparing the local model; first run may download several GB.')
      await ab('find', 'role', 'button', 'click', '--name', 'Initialize Assistant', '--exact')
    }
    await ab('wait', '--fn', `Array.from(document.querySelectorAll('main button')).some(b => b.textContent.trim() === 'Assistant' && !b.disabled)`, '--timeout', '600000')
    await ab('find', 'role', 'button', 'click', '--name', 'Assistant', '--exact')

    const css = await readFile(join(directory, 'presentation.css'), 'utf8')
    await evaluate(`(() => {
    const style = document.createElement('style');
    style.id = 'demo-presentation';
    style.textContent = ${JSON.stringify(css)};
    document.head.append(style);
    return true;
  })()`)
    await evaluate('document.fonts.ready.then(() => true)')
    // Warm the actual assistant and its lazily loaded Markdown renderer online.
    // Clear this preparation exchange before recording, without replacing responses.
    await ab('find', 'placeholder', 'Type your message here…', 'fill', 'Use set_code only. Set the code to const total = 42. Stop after that.')
    await ab('press', 'Enter')
    await ab('wait', '--fn', `
    document.querySelectorAll('aside article').length >= 2
    && !document.querySelector('aside button[aria-label="Stop response"]')
    && !document.querySelector('aside').textContent.includes('Loading...')
  `, '--timeout', '90000')
    // Clear the preparation exchange and restore a clean editor before filming.
    // Setup uses the page's tools; recorded actions come only from the assistant.
    await evaluate(`Array.from(document.querySelectorAll('aside button')).find(b => b.textContent.trim() === 'Clear').click()`)
    const catalog = JSON.parse(await ab('webmcp', 'list', '--json'))
    if (!catalog.success)
      throw new Error('Could not inspect the editor setup tools.')
    for (const [name, input] of [
      [
        'set_code',
        { code: initialCode },
      ],
      [
        'set_code_options',
        {
          language: 'markdown',
          gradient: 'purple',
          title: '',
          watermark: '',
        },
      ],
    ]) {
      const tool = catalog.data.tools.find(tool => tool.name === name && tool.origin === url.origin)
      if (!tool)
        throw new Error(`Missing same-origin editor setup tool: ${name}`)
      await ab('webmcp', 'invoke', name, '--frame', tool.frameId, JSON.stringify(input))
    }
    await ab('wait', '--fn', `document.querySelectorAll('aside article').length === 0 && document.querySelector('main textarea')?.value === '' && document.querySelector('aside')?.dataset.state === 'expanded'`)
    const initialState = await evaluate(`({code: document.querySelector('main textarea').value, title: new URLSearchParams(location.search).get('title'), gradient: new URLSearchParams(location.search).get('gradient'), language: new URLSearchParams(location.search).get('language')})`)
    if (initialState.code !== initialCode || initialState.title || initialState.gradient !== 'purple' || initialState.language !== 'markdown')
      throw new Error(`Unexpected initial editor state: ${JSON.stringify(initialState)}`)
    // Rely on the app's own chat auto-scroll, not a recording-only scroll override.
    await ab('set', 'offline', 'on') // Inference and tool calls must work without the network.

    if (!rehearse) {
      await ab('record', 'start', raw, '--fps', '30')
      recording = true
    }
    start = performance.now()
    mark('start')
    await pause(1700)
    await prompt('Use set_code only. Set this code:', 1, { code: demoCode }, 'set_code', true)
    await pause(2000)
    await prompt('Use set_code_options only: language typescript, gradient blue, title Price with VAT. Stop after that.', 2, {
      code: demoCode,
      language: 'typescript',
      gradient: 'blue',
      title: demoTitle,
    }, 'set_code_options')
    await pause(2500)
    await prompt('Use capture_code to download the image.', 3, {
      code: demoCode,
      language: 'typescript',
      gradient: 'blue',
      title: demoTitle,
    }, 'capture_code')
    await pause(4000)
    mark('finish')
    await ab('screenshot', frame)
    if (recording) {
      log(await ab('record', 'stop', '--json'))
      recording = false
    }

    const files = await readdir(downloads)
    const images = []
    for (const file of files.filter(file => file.endsWith('.png'))) {
      images.push({ file, bytes: (await stat(join(downloads, file))).size })
    }
    if (!images.some(file => file.bytes > 0))
      throw new Error('No downloaded code image found.')
    const metadata = {
      url: url.origin,
      offline: true,
      nativeAutoScroll: true,
      events,
      downloads: images,
    }
    await writeFile(join(take, 'take.json'), `${JSON.stringify(metadata, null, 2)}\n`)

    if (!rehearse) {
      const probe = JSON.parse(await run('ffprobe', [
        '-v',
        'error',
        '-show_streams',
        '-show_format',
        '-of',
        'json',
        raw,
      ]))
      const video = probe.streams.find(stream => stream.codec_type === 'video')
      const duration = Number(probe.format.duration)
      if (duration > 60 || video.width !== 1920 || video.height !== 1080) {
        throw new Error(`Take needs review: ${duration}s, ${video.width}×${video.height}. Raw recording retained at ${raw}`)
      }
      await run('ffmpeg', [
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-i',
        raw,
        '-map',
        '0:v:0',
        '-c:v',
        'copy',
        '-an',
        '-movflags',
        '+faststart',
        join(assets, 'prompt-api-demo.mp4'),
      ])
      await run('cwebp', [
        '-quiet',
        '-q',
        '90',
        frame,
        '-o',
        join(assets, 'prompt-api-demo-poster.webp'),
      ])
      log(`Saved ${duration.toFixed(2)}s recording and poster to ${assets}`)
    }
    log(`Take details and downloaded images: ${take}`)
  }
  catch (error) {
    await ab('screenshot', join(take, 'failure.png')).catch(() => {})
    await ab('snapshot').then(output => writeFile(join(take, 'failure.txt'), output)).catch(() => {})
    throw error
  }
  finally {
    if (recording)
      await ab('record', 'stop').catch(console.error)
    await ab('set', 'offline', 'off').catch(console.error)
    await ab('close').catch(console.error)
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
