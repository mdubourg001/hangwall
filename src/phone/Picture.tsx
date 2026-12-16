import { useReducer, useRef } from 'react'
import { blobUrl, renewUrl } from '../lib/blobs'
import { useStore } from '../lib/store'
import { CENTER, type Crop, type Picture as Pic } from '../lib/model'

/** Size and offsets (in % of the frame) of a picture covering a frame of the given ratio. */
export function placement(pic: Pic, ratio: number, crop: Crop) {
  const r = pic.width / pic.height
  const width = Math.max(1, r / ratio) * crop.zoom
  const height = Math.max(1, ratio / r) * crop.zoom
  return { width, height, left: (1 - width) * crop.x, top: (1 - height) * crop.y }
}

const MAX_RETRIES = 2

/** URL of a stored media, with the handlers that renew it when it stops working. */
export function useBlobUrl(id: string) {
  const [, refresh] = useReducer((n: number) => n + 1, 0)
  const retries = useRef(0)
  const url = blobUrl(id)
  return {
    url,
    onLoad: () => { retries.current = 0 },
    onError: () => {
      if (!url || retries.current++ >= MAX_RETRIES) return
      renewUrl(id, url).then(refresh, () => {})
    },
  }
}

const pct = (n: number) => `${n * 100}%`

/** The parent must be positioned, clip its overflow, and have the given ratio. */
export function Picture({ pic, ratio, crop = CENTER }: { pic: Pic; ratio: number; crop?: Crop }) {
  const p = placement(pic, ratio, crop)
  const { url, onLoad, onError } = useBlobUrl(pic.blobId)
  return (
    <img
      src={url}
      onLoad={onLoad}
      onError={onError}
      alt=""
      draggable={false}
      style={{ position: 'absolute', maxWidth: 'none', width: pct(p.width), height: pct(p.height), left: pct(p.left), top: pct(p.top) }}
    />
  )
}

export function Avatar({ size }: { size: number }) {
  const avatar = useStore((s) => s.doc.profile.avatar)
  return (
    <div className="avatar" style={{ width: size, height: size }}>
      {avatar ? (
        <Picture pic={avatar} ratio={1} crop={avatar.crop} />
      ) : (
        <svg viewBox="0 0 40 40" aria-hidden><circle cx="20" cy="15.500" r="7" /><path d="M6 37c0-8 6-12 14-12s14 4 14 12v3H6Z" /></svg>
      )}
    </div>
  )
}
