import { addBlob } from './blobs'
import { insertPosts, MAX_SLIDES, newPost, uid, type Media, type Picture } from './model'
import { editPosts, notify, useStore } from './store'

/** Instagram serves photos at 1080 px wide: keeping more would only slow the preview down. */
const MAX_WIDTH = 1080

const isVideo = (f: File) => f.type.startsWith('video/') || /\.(mov|mp4|m4v|webm)$/i.test(f.name)

export const ACCEPT = 'image/*,video/*,.heic,.heif,.mov'

async function toJpeg(source: CanvasImageSource, width: number, height: number): Promise<Picture> {
  const scale = Math.min(1, MAX_WIDTH / width)
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width * scale))
  canvas.height = Math.max(1, Math.round(height * scale))
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.92))
  if (!blob) throw new Error('encode')
  return { blobId: await addBlob(blob), width: canvas.width, height: canvas.height }
}

export async function importPicture(file: Blob): Promise<Picture> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    // SVGs may have no intrinsic size.
    return await toJpeg(img, img.naturalWidth || 1080, img.naturalHeight || 1080)
  } finally {
    URL.revokeObjectURL(url)
  }
}

function once(v: HTMLVideoElement, event: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const done = (err?: Error) => {
      clearTimeout(timer)
      v.removeEventListener(event, ok)
      v.removeEventListener('error', ko)
      if (err) reject(err)
      else resolve()
    }
    const ok = () => done()
    const ko = () => done(new Error('decode'))
    const timer = setTimeout(() => done(new Error('timeout')), 20_000)
    v.addEventListener(event, ok)
    v.addEventListener('error', ko)
  })
}

export async function openVideo(url: string): Promise<HTMLVideoElement> {
  const v = document.createElement('video')
  v.muted = true
  v.playsInline = true
  v.preload = 'auto'
  const loaded = once(v, 'loadeddata')
  v.src = url
  await loaded
  if (!v.videoWidth) throw new Error('no video track')
  return v
}

export async function captureFrame(v: HTMLVideoElement, time: number): Promise<Picture> {
  if (Math.abs(v.currentTime - time) > 0.01) {
    const seeked = once(v, 'seeked')
    v.currentTime = time
    await seeked
  }
  return toJpeg(v, v.videoWidth, v.videoHeight)
}

async function importMedia(file: File): Promise<Media> {
  if (!isVideo(file)) {
    const poster = await importPicture(file)
    return { id: uid(), kind: 'image', poster, width: poster.width, height: poster.height }
  }
  const url = URL.createObjectURL(file)
  try {
    const v = await openVideo(url)
    const poster = await captureFrame(v, 0)
    const fileId = await addBlob(file)
    return {
      id: uid(),
      kind: 'video',
      poster,
      width: v.videoWidth,
      height: v.videoHeight,
      fileId,
      duration: Number.isFinite(v.duration) ? v.duration : 0,
      coverTime: 0,
    }
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function importError(err: unknown, name: string): string {
  if (err instanceof DOMException && err.name === 'QuotaExceededError')
    return `Browser storage is full: “${name}” was not imported.`
  if (/\.hei[cf]$/i.test(name))
    return `This browser can’t read HEIC files. Convert “${name}” to JPEG, or use Safari.`
  return `Can’t read “${name}”. Try JPEG, PNG or MP4 (H.264).`
}

async function importAll(files: File[]): Promise<Media[]> {
  const out: Media[] = []
  const errors: string[] = []
  for (const [i, file] of files.entries()) {
    useStore.setState({ busy: `Importing ${i + 1} / ${files.length}` })
    try {
      out.push(await importMedia(file))
    } catch (err) {
      errors.push(importError(err, file.name))
    }
  }
  useStore.setState({ busy: null })
  if (errors.length) notify(errors.length > 1 ? `${errors[0]} (+ ${errors.length - 1} more failed)` : errors[0])
  void navigator.storage?.persist?.()
  return out
}

export async function addPosts(files: File[], asCarousel = false) {
  if (!files.length) return
  const media = await importAll(asCarousel ? files.slice(0, MAX_SLIDES) : files)
  if (!media.length) return
  const posts = asCarousel ? [newPost(media)] : media.map((m) => newPost([m]))
  editPosts((all) => insertPosts(all, posts))
  useStore.setState({ selectedId: posts[0].id, tab: 'posts' })
  if (asCarousel && files.length > MAX_SLIDES) notify(`A carousel can hold up to ${MAX_SLIDES} items.`)
}

export async function addSlides(postId: string, files: File[]) {
  const media = await importAll(files)
  if (!media.length) return
  editPosts((all) =>
    all.map((p) => (p.id === postId ? { ...p, media: [...p.media, ...media].slice(0, MAX_SLIDES) } : p)),
  )
}
