import { useEffect, useRef, useState } from 'react'
import type { Media } from '../lib/model'
import { Muted, Sound } from './icons'
import { useBlobUrl } from './Picture'

/** Plays while on screen, muted until asked otherwise. */
export function Video({ media, fit = 'cover' }: { media: Media; fit?: 'cover' | 'contain' }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)
  const file = useBlobUrl(media.fileId ?? '')
  const poster = useBlobUrl(media.poster.blobId)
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
        src={file.url}
        onLoadedData={file.onLoad}
        onError={file.onError}
        poster={poster.url}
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
