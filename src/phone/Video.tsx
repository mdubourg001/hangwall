import { useEffect, useRef, useState } from 'react'
import { blobUrl } from '../lib/blobs'
import type { Media } from '../lib/model'
import { Muted, Sound } from './icons'

/** Plays while on screen, muted until asked otherwise. */
export function Video({ media, fit = 'cover' }: { media: Media; fit?: 'cover' | 'contain' }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)
  useEffect(() => {
    const v = ref.current!
    const io = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? void v.play().catch(() => {}) : v.pause()),
      { threshold: 0.6 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return (
    <>
      <video
        ref={ref}
        src={media.fileId && blobUrl(media.fileId)}
        poster={blobUrl(media.poster.blobId)}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        style={{ objectFit: fit }}
      />
      <button
        className="sound"
        aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
        onClick={(e) => { e.stopPropagation(); setMuted(!muted) }}
      >
        {muted ? <Muted size={13} /> : <Sound size={13} />}
      </button>
    </>
  )
}
