import { mkdir, readdir, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.resolve(__dirname, '..')
const mediaDir = path.join(rootDir, 'MEDIA')
const outputDir = path.join(rootDir, 'src')
const outputFile = path.join(outputDir, 'mediaManifest.json')

const imageExt = new Set(['.jpg', '.jpeg', '.png', '.webp'])
const videoExt = new Set(['.mov', '.mp4', '.webm'])

async function buildManifest() {
  const items = await readdir(mediaDir)
  const fileEntries = await Promise.all(
    items.map(async (name) => {
      const absolutePath = path.join(mediaDir, name)
      const fileStat = await stat(absolutePath)
      return { name, fileStat }
    }),
  )

  const files = fileEntries
    .filter((entry) => entry.fileStat.isFile())
    .sort((a, b) => b.fileStat.mtimeMs - a.fileStat.mtimeMs)
    .map((entry) => entry.name)

  const images = files
    .filter((name) => imageExt.has(path.extname(name).toLowerCase()))
    .map((name) => `/MEDIA/${name}`)

  const videos = files
    .filter((name) => videoExt.has(path.extname(name).toLowerCase()))
    .map((name) => `/MEDIA/${name}`)

  const manifest = {
    generatedAt: new Date().toISOString(),
    totalFiles: images.length + videos.length,
    images,
    videos,
  }

  await mkdir(outputDir, { recursive: true })
  await writeFile(outputFile, `${JSON.stringify(manifest, null, 2)}\n`)
  console.log(
    `Manifest generado: ${images.length} imágenes y ${videos.length} vídeos.`,
  )
}

buildManifest().catch((error) => {
  console.error('No se pudo generar el manifest de medios:', error)
  process.exitCode = 1
})
