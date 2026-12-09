import { execFile } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

// Assemble the reviewed installation and query takes from the first recording:
// node 2026-12-08/demo/assemble-chatgpt.mjs <installation-take-dir> <queries-take-dir>
// These cut points are specific to those takes. Review and change them for new footage.
// Only idle time and unsuccessful setup attempts are removed. Prompts and responses
// are genuine, played at normal speed, and never rewritten, cropped, or overlaid.
const exec = promisify(execFile)
const directory = dirname(fileURLToPath(import.meta.url))
const assets = resolve(directory, '../src/assets')
const [installationDirectory, queriesDirectory] = process.argv.slice(2)
const cuts = [
  {
    source: 0,
    start: 0,
    end: 2,
    description: 'ChatGPT Plugins directory',
  },
  {
    source: 0,
    start: 81.7,
    end: 88.7,
    description: 'Install plugin and review connection consent',
  },
  {
    source: 0,
    start: 95.7,
    end: 103.7,
    description: 'Connect Soubiran.dev and show installed confirmation',
  },
  {
    source: 1,
    start: 0,
    end: 16,
    description: 'Open the installed plugin and submit the first query',
  },
  {
    source: 1,
    start: 25.5,
    end: 52.13,
    description: 'Real article results, second query, and real talk result',
  },
]

async function run(command, args) {
  const { stdout, stderr } = await exec(command, args, { timeout: 180_000, maxBuffer: 8 * 1024 * 1024 })
  if (stderr.trim())
    console.error(stderr.trim())
  return stdout.trim()
}

async function main() {
  if (!installationDirectory || !queriesDirectory)
    throw new Error('Provide the reviewed installation and query take directories.')
  await mkdir(assets, { recursive: true })
  const sources = [installationDirectory, queriesDirectory].map(path => join(resolve(path), 'raw.mp4'))
  for (const source of sources) {
    const probe = JSON.parse(await run('ffprobe', [
      '-v',
      'error',
      '-show_streams',
      '-show_format',
      '-of',
      'json',
      source,
    ]))
    const video = probe.streams.find(stream => stream.codec_type === 'video')
    if (video?.width !== 1920 || video?.height !== 1080)
      throw new Error(`Expected a 1920×1080 source: ${source}`)
  }
  const filter = cuts.map((cut, index) =>
    `[${cut.source}:v]trim=start=${cut.start}:end=${cut.end},setpts=PTS-STARTPTS,setsar=1[v${index}]`,
  )
  filter.push(`${cuts.map((_, index) => `[v${index}]`).join('')}concat=n=${cuts.length}:v=1:a=0[video]`)
  await run('ffmpeg', [
    '-y',
    '-hide_banner',
    '-loglevel',
    'error',
    ...sources.flatMap(source => ['-i', source]),
    '-filter_complex',
    filter.join(';'),
    '-map',
    '[video]',
    '-c:v',
    'libx264',
    '-preset',
    'medium',
    '-crf',
    '19',
    '-pix_fmt',
    'yuv420p',
    '-r',
    '30',
    '-an',
    '-movflags',
    '+faststart',
    join(assets, 'chatgpt-mcp-demo.mp4'),
  ])
  await run('cwebp', [
    '-quiet',
    '-q',
    '90',
    join(resolve(queriesDirectory), 'turn-1.png'),
    '-o',
    join(assets, 'chatgpt-mcp-demo-poster.webp'),
  ])
  await writeFile(join(resolve(queriesDirectory), 'edit.json'), `${JSON.stringify({ sources, cuts }, null, 2)}\n`)
  console.warn(`Saved ${(cuts.reduce((seconds, cut) => seconds + cut.end - cut.start, 0)).toFixed(2)}s demo and poster to ${assets}`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
