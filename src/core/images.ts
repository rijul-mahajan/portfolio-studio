import type { FileAsset, Image } from './model'

const MAX_EDGE = 1600
const MAX_PDF_MB = 10

const readDataUrl = (file: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })

/** Scales an uploaded picture to a web-friendly size and re-encodes it. This also strips location metadata. */
export async function readImage(file: File): Promise<Image> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode().catch(() => {
      throw new Error('That file could not be read as an image. Try a JPG, PNG or WebP.')
    })
    const naturalWidth = img.naturalWidth || MAX_EDGE
    const naturalHeight = img.naturalHeight || MAX_EDGE
    const ratio = Math.min(1, MAX_EDGE / Math.max(naturalWidth, naturalHeight))
    const width = Math.max(1, Math.round(naturalWidth * ratio))
    const height = Math.max(1, Math.round(naturalHeight * ratio))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    canvas.getContext('2d')!.drawImage(img, 0, 0, width, height)
    // Browsers without a WebP encoder return PNG here, which also works.
    return { src: canvas.toDataURL('image/webp', 0.84), width, height, alt: '' }
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function readPdf(file: File): Promise<FileAsset> {
  if (file.type !== 'application/pdf') throw new Error('Please choose a PDF file.')
  if (file.size > MAX_PDF_MB * 1024 * 1024) throw new Error(`Please choose a PDF under ${MAX_PDF_MB} MB.`)
  return { name: file.name, data: await readDataUrl(file) }
}
