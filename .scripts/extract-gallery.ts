import type { Locale } from './_types.ts'
import { existsSync } from 'node:fs'
import { mkdir, readFile, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import process from 'node:process'
import { parseArgs } from 'node:util'
import { execa } from 'execa'
import { getRecording } from './_recordings.ts'
import { LOCALES } from './_types.ts'
import { validateTalkPackage } from './_validation.ts'

const DEFAULT_CANDIDATE_COUNT = 30

interface CliOptions {
  talkDir: string
  explicitLocale?: Locale
  count: number
  timestamps?: number[]
  clean: boolean
}

function parseCli(): CliOptions {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      locale: { type: 'string' },
      count: { type: 'string' },
      timestamps: { type: 'string' },
      clean: { type: 'boolean', default: false },
    },
  })

  const talkArg = positionals[0]
  if (!talkArg) {
    console.error('Usage: node .scripts/extract-gallery.ts <talk-folder> [--locale en|fr] [--count 30] [--timestamps 120,340,560] [--clean]')
    process.exit(1)
  }

  let explicitLocale: Locale | undefined
  if (values.locale !== undefined) {
    if (!LOCALES.includes(values.locale as Locale)) {
      throw new Error(`Invalid --locale "${values.locale}". Expected "en" or "fr".`)
    }
    explicitLocale = values.locale as Locale
  }

  const count = values.count
    ? Number.parseInt(values.count, 10)
    : DEFAULT_CANDIDATE_COUNT
  if (!Number.isInteger(count) || count < 1 || count > 100) {
    throw new Error(`Invalid --count "${values.count}". Expected an integer between 1 and 100.`)
  }

  let timestamps: number[] | undefined
  if (values.timestamps !== undefined) {
    timestamps = values.timestamps
      .split(',')
      .map(part => part.trim())
      .filter(Boolean)
      .map(parseTimestamp)
    if (timestamps.length === 0) {
      throw new Error('Expected at least one timestamp in --timestamps.')
    }
  }

  return {
    talkDir: resolve(talkArg),
    explicitLocale,
    count,
    timestamps,
    clean: Boolean(values.clean),
  }
}

function parseTimestamp(value: string): number {
  if (/^\d+$/.test(value)) {
    return Number.parseInt(value, 10)
  }

  const parts = value.split(':').map(part => Number.parseInt(part, 10))
  if (parts.some(part => !Number.isInteger(part) || part < 0)) {
    throw new Error(`Invalid timestamp "${value}". Use seconds (e.g. 142) or mm:ss / hh:mm:ss.`)
  }

  if (parts.length === 2) {
    return parts[0] * 60 + parts[1]
  }

  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2]
  }

  throw new Error(`Invalid timestamp "${value}". Use seconds (e.g. 142) or mm:ss / hh:mm:ss.`)
}

function formatTimestamp(seconds: number): string {
  const hrs = Math.floor(seconds / 3600)
  const mins = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return hrs > 0
    ? `${hrs}:${pad(mins)}:${pad(secs)}`
    : `${pad(mins)}:${pad(secs)}`
}

async function ensureVideo(recordingUrl: string, cacheDir: string): Promise<string> {
  const videoPath = join(cacheDir, 'video.mp4')
  if (existsSync(videoPath)) {
    console.warn(`Using cached video: ${videoPath}`)
    return videoPath
  }

  await mkdir(cacheDir, { recursive: true })
  console.warn(`Downloading video from ${recordingUrl}...`)
  await execa('yt-dlp', [
    '-f',
    'bestvideo[height<=1080][ext=mp4]/best[height<=1080][ext=mp4]/best[ext=mp4]/best',
    '--merge-output-format',
    'mp4',
    '-o',
    videoPath,
    '--',
    recordingUrl,
  ], { stdio: 'inherit' })

  if (!existsSync(videoPath)) {
    throw new Error(`Expected downloaded video at ${videoPath}`)
  }

  return videoPath
}

async function getVideoDuration(videoPath: string): Promise<number> {
  const { stdout } = await execa('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'default=noprint_wrappers=1:nokey=1',
    videoPath,
  ])

  const duration = Number.parseFloat(stdout.trim())
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error(`Could not determine video duration for ${videoPath}`)
  }

  return Math.floor(duration)
}

async function extractCandidates(videoPath: string, cacheDir: string, count: number): Promise<void> {
  const duration = await getVideoDuration(videoPath)
  const candidatesDir = join(cacheDir, 'candidates')
  await rm(candidatesDir, { recursive: true, force: true })
  await mkdir(candidatesDir, { recursive: true })

  const margin = Math.min(30, Math.floor(duration * 0.03))
  const start = Math.min(margin, Math.max(0, duration - 1))
  const end = Math.max(start + 1, duration - margin)
  const span = Math.max(1, end - start)

  const timestamps: number[] = []
  for (let i = 0; i < count; i++) {
    const ratio = count === 1
      ? 0.5
      : i / (count - 1)
    timestamps.push(Math.round(start + ratio * span))
  }

  console.warn(`Video duration: ${formatTimestamp(duration)} (${duration}s). Extracting ${timestamps.length} candidate frames...`)

  const extracted: Array<{ index: number, seconds: number, file: string }> = []
  for (const [i, seconds] of timestamps.entries()) {
    const index = i + 1
    const file = join(candidatesDir, `cand-${String(index).padStart(2, '0')}-${seconds}s.jpg`)
    await execa('ffmpeg', [
      '-y',
      '-ss',
      String(seconds),
      '-i',
      videoPath,
      '-frames:v',
      '1',
      '-vf',
      'scale=\'min(1280,iw)\':-2',
      '-q:v',
      '3',
      file,
    ])
    extracted.push({ index, seconds, file })
  }

  const columns = 5
  const rows = Math.ceil(extracted.length / columns)
  const contactSheetPath = join(cacheDir, 'contact-sheet.jpg')
  const labeledDir = join(cacheDir, 'labeled')
  await rm(labeledDir, { recursive: true, force: true })
  await mkdir(labeledDir, { recursive: true })

  let usedDrawtext = true
  for (const item of extracted) {
    const label = `#${String(item.index).padStart(2, '0')} ${formatTimestamp(item.seconds)} (${item.seconds}s)`
    const labeledFile = join(labeledDir, `frame-${String(item.index).padStart(3, '0')}.jpg`)
    try {
      await execa('ffmpeg', [
        '-y',
        '-i',
        item.file,
        '-vf',
        `scale=384:-2,drawbox=x=0:y=0:w=iw:h=28:color=black@0.7:t=fill,drawtext=text='${label.replaceAll(':', '\\:')}':fontcolor=white:fontsize=18:x=8:y=6`,
        '-q:v',
        '3',
        labeledFile,
      ])
    }
    catch {
      usedDrawtext = false
      break
    }
  }

  if (usedDrawtext) {
    await execa('ffmpeg', [
      '-y',
      '-framerate',
      '1',
      '-i',
      join(labeledDir, 'frame-%03d.jpg'),
      '-vf',
      `tile=${columns}x${rows}`,
      '-frames:v',
      '1',
      '-q:v',
      '3',
      contactSheetPath,
    ])
  }
  else {
    await execa('ffmpeg', [
      '-y',
      '-pattern_type',
      'glob',
      '-i',
      join(candidatesDir, 'cand-*.jpg'),
      '-vf',
      `scale=384:-2,tile=${columns}x${rows}`,
      '-frames:v',
      '1',
      '-q:v',
      '3',
      contactSheetPath,
    ])
  }

  console.warn(`\nContact sheet: ${contactSheetPath}`)
  console.warn('\nCandidates:')
  for (const item of extracted) {
    console.warn(`  #${String(item.index).padStart(2, '0')}  ${formatTimestamp(item.seconds).padStart(7)} (${String(item.seconds).padStart(4)}s)  ${item.file}`)
  }
}

async function saveGalleryFrames(
  videoPath: string,
  talkDir: string,
  timestamps: number[],
  localizedSubdir?: Locale,
): Promise<void> {
  const relativeDir = localizedSubdir
    ? `gallery/${localizedSubdir}`
    : 'gallery'
  const outputDir = join(talkDir, 'src', 'public', relativeDir)
  await mkdir(outputDir, { recursive: true })

  const items: Array<{ file: string, timestamp: number, sizeKb: string }> = []
  for (const [i, seconds] of timestamps.entries()) {
    const fileName = `${String(i + 1).padStart(2, '0')}.webp`
    const outputPath = join(outputDir, fileName)
    const tempPngPath = join(outputDir, `.${String(i + 1).padStart(2, '0')}.tmp.png`)
    try {
      await execa('ffmpeg', [
        '-y',
        '-ss',
        String(seconds),
        '-i',
        videoPath,
        '-frames:v',
        '1',
        '-vf',
        'scale=\'min(1280,iw)\':-2',
        tempPngPath,
      ])
      await execa('cwebp', [
        '-q',
        '82',
        '-quiet',
        tempPngPath,
        '-o',
        outputPath,
      ])
    }
    finally {
      await rm(tempPngPath, { force: true })
    }

    const info = await stat(outputPath)
    items.push({
      file: `${relativeDir}/${fileName}`,
      timestamp: seconds,
      sizeKb: (info.size / 1024).toFixed(1),
    })
  }

  console.warn(`\nSaved ${items.length} gallery image(s) to ${outputDir}:`)
  for (const item of items) {
    console.warn(`  ✓ ${item.file} (${item.sizeKb} KB, t=${formatTimestamp(item.timestamp)})`)
  }

  const snippet = localizedSubdir
    ? items.map(item => ({
        file: item.file,
        timestamp: item.timestamp,
        alt: '',
        caption: '',
      }))
    : items.map(item => ({
        file: item.file,
        timestamp: item.timestamp,
        alt: { en: '', fr: '' },
        caption: { en: '', fr: '' },
      }))

  console.warn('\nSuggested package.json gallery snippet:')
  console.warn(JSON.stringify(snippet, null, 2))
}

async function main() {
  const options = parseCli()
  const pkgPath = join(options.talkDir, 'src', 'package.json')
  const rawPkg = JSON.parse(await readFile(pkgPath, 'utf-8'))
  const pkg = validateTalkPackage(options.talkDir, rawPkg)

  const targetLocale = options.explicitLocale ?? pkg.sourceLanguage
  const recordingUrl = getRecording(pkg, targetLocale)
  if (!recordingUrl) {
    throw new Error(`No recording configured for talk "${basename(options.talkDir)}" (locale: ${targetLocale}).`)
  }

  const isLocalizedRecording = Boolean(options.explicitLocale && pkg.locales[options.explicitLocale].recording)
  const cacheKey = isLocalizedRecording
    ? `${basename(options.talkDir)}-${options.explicitLocale}`
    : basename(options.talkDir)
  const cacheDir = join(tmpdir(), 'talks-gallery', cacheKey)

  if (options.clean) {
    await rm(cacheDir, { recursive: true, force: true })
    console.warn(`Cleaned cache directory: ${cacheDir}`)
    return
  }

  const videoPath = await ensureVideo(recordingUrl, cacheDir)

  if (options.timestamps) {
    await saveGalleryFrames(videoPath, options.talkDir, options.timestamps, isLocalizedRecording ? options.explicitLocale : undefined)
  }
  else {
    await extractCandidates(videoPath, cacheDir, options.count)
  }
}

main()
