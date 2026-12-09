import { readFile } from 'node:fs/promises'
import process from 'node:process'
import { execa } from 'execa'
import { talkDirectory } from './_paths.ts'
import { audioFileName } from './_recordings.ts'
import { LOCALES } from './_types.ts'
import { getPackagesJson } from './_utils.ts'

async function main() {
  const bucket = process.argv[2] || 'perso:talks-soubiran-dev'
  const { stdout } = await execa('rclone', [
    'lsjson',
    bucket,
    '--recursive',
    '--files-only',
  ])
  const objects = new Map<string, number>(JSON.parse(stdout).map((file: { Path: string, Size: number }) => [file.Path, file.Size]))
  let expected = 0
  let missing = 0
  for (const path of getPackagesJson()) {
    const pkg = JSON.parse(await readFile(path, 'utf8'))
    const directory = talkDirectory(path).replace(/^\.\//, '')
    const base = `${pkg.date}-${pkg.name}`
    const files = [`${base}.pdf`]
    if (pkg.recording)
      files.push(`${base}.mp3`)
    for (const locale of LOCALES) {
      if (pkg.locales[locale].recording)
        files.push(audioFileName(pkg, locale))
    }
    for (const file of new Set(files)) {
      expected++
      const key = `${directory}/${file}`
      if (!(objects.get(key)! > 0)) {
        console.error(`Missing or empty: ${key}`)
        missing++
      }
    }
  }
  console.warn(`${expected - missing}/${expected} expected PDF/audio assets present in ${bucket}.`)
  if (missing)
    process.exitCode = 1
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
