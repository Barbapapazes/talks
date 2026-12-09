import { mkdtemp, readdir, rename, rm, stat } from 'node:fs/promises'
import { basename, dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { execa } from 'execa'
import { talkDirectory } from './_paths.ts'
import { getPackagesJson } from './_utils.ts'

async function contentSnapshot(file: string) {
  const results = await Promise.all([
    execa('pdftotext', [file, '-']),
    execa('pdfinfo', ['-url', file]),
    execa('pdfinfo', ['-box', file], {
      env: { LC_ALL: 'C' },
    }),
  ])
  return JSON.stringify([
    results[0].stdout,
    results[1].stdout,
    results[2].stdout.split('\n').filter(line => /^(?:Pages:|Page size:|Page rot:|MediaBox:|CropBox:|BleedBox:|TrimBox:|ArtBox:)/.test(line)),
  ])
}

async function findPdfs(input: string): Promise<string[]> {
  const path = resolve(input)
  if ((await stat(path)).isFile()) {
    if (!path.endsWith('.pdf'))
      throw new Error(`Expected a PDF: ${path}`)
    return [path]
  }
  return (await readdir(path)).filter(name => name.endsWith('.pdf')).map(name => join(path, name))
}

async function main() {
  const inputs = process.argv.slice(2)
  const directories = inputs.length
    ? inputs
    : getPackagesJson().map(talkDirectory)
  const files = [
    ...new Set((await Promise.all(directories.map(findPdfs))).flat()),
  ].sort()
  if (!files.length) {
    console.warn('No PDFs found. Export the decks first.')
    return
  }

  await execa('uv', ['--version'])
  const optimizer = fileURLToPath(new URL('./optimize-pdf.py', import.meta.url))
  let originalTotal = 0
  let optimizedTotal = 0
  for (const file of files) {
    const original = await stat(file)
    const snapshot = await contentSnapshot(file)
    const temporary = await mkdtemp(join(dirname(file), '.pdf-optimize-'))
    const output = join(temporary, basename(file))
    try {
      // Rewrite images only: Ghostscript can corrupt Chromium's font Unicode maps.
      const { stdout } = await execa('uv', [
        'run',
        '--script',
        optimizer,
        file,
        output,
      ])
      const { pages } = JSON.parse(stdout)
      if (await contentSnapshot(output) !== snapshot)
        throw new Error(`Optimization changed page geometry, text, or links: ${file}`)
      const optimized = await stat(output)
      const smaller = optimized.size < original.size
      if (smaller)
        await rename(output, file)
      const finalSize = smaller ? optimized.size : original.size
      originalTotal += original.size
      optimizedTotal += finalSize
      console.warn(`${file}: ${(original.size / 1e6).toFixed(2)} MB → ${(finalSize / 1e6).toFixed(2)} MB (${pages} pages${smaller ? '' : ', original retained'})`)
    }
    finally {
      await rm(temporary, { recursive: true, force: true })
    }
  }
  console.warn(`${files.length} PDFs: ${(originalTotal / 1e6).toFixed(2)} MB → ${(optimizedTotal / 1e6).toFixed(2)} MB; saved ${((1 - optimizedTotal / originalTotal) * 100).toFixed(1)}%`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
