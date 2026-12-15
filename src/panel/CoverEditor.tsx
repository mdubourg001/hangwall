import { useEffect, useRef, useState } from 'react'
import { blobUrl } from '../lib/blobs'
import { captureFrame, importError, importPicture, openVideo } from '../lib/media'
import type { Media } from '../lib/model'
import { editPost, notify } from '../lib/store'
import { FileButton } from './ui'

/** Cover of a video: any frame, or an imported image. */
export function CoverEditor({ postId, media }: { postId: string; media: Media }) {
  const video = useRef<Promise<HTMLVideoElement> | null>(null)
  const wanted = useRef<number | null>(null)
  const running = useRef(false)
  const [time, setTime] = useState(media.coverTime ?? 0)
  // Follow undo / redo, without fighting the slider while frames are being captured.
  useEffect(() => { if (!running.current) setTime(media.coverTime ?? 0) }, [media.coverTime])

  const patch = (changes: Partial<Media>, key?: string) =>
    editPost(postId, (p) => ({ media: p.media.map((m) => (m.id === media.id ? { ...m, ...changes } : m)) }), key)

  async function seek(t: number) {
    setTime(t)
    wanted.current = t
    if (running.current) return
    running.current = true
    try {
      video.current ??= openVideo(blobUrl(media.fileId!)!)
      const v = await video.current
      // Skip intermediate positions: only the latest one matters.
      while (wanted.current !== null) {
        const at: number = wanted.current
        wanted.current = null
        patch({ poster: await captureFrame(v, at), coverTime: at, customCover: false }, 'cover')
      }
    } catch {
      video.current = null
      notify('Can’t extract this frame from the video.')
    } finally {
      running.current = false
    }
  }

  async function custom([file]: File[]) {
    if (!file) return
    try {
      patch({ poster: await importPicture(file), customCover: true })
    } catch (err) {
      notify(importError(err, file.name))
    }
  }

  return (
    <section className="stack">
      <h2>Video cover</h2>
      <label className="field">
        <span className="field-label">Frame shown<small>{media.customCover ? 'imported image' : `${time.toFixed(1)} s`}</small></span>
        {/* Stop just before the end: the very last instant may have no frame. */}
        <input type="range" min={0} max={Math.max(0, (media.duration ?? 0) - 0.05)} step={0.05} value={time} onChange={(e) => void seek(Number(e.target.value))} />
      </label>
      <div className="row">
        <FileButton accept="image/*,.heic,.heif" onFiles={custom}>Import a cover</FileButton>
        {media.customCover && <button type="button" className="btn" onClick={() => void seek(time)}>Back to video frame</button>}
      </div>
    </section>
  )
}
