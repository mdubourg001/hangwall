import { useRef } from 'react'
import { CENTER, type Crop, type Picture as Pic } from '../lib/model'
import { Picture, placement } from '../phone/Picture'

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

export function CropEditor({ pic, ratio, crop, onChange, round }: {
  pic: Pic
  ratio: number
  crop: Crop
  onChange: (crop: Crop) => void
  round?: boolean
}) {
  const box = useRef<HTMLDivElement>(null)
  const moved = crop.x !== 0.5 || crop.y !== 0.5 || crop.zoom !== 1

  function pan(dx: number, dy: number) {
    const { width, height } = box.current!.getBoundingClientRect()
    const p = placement(pic, ratio, crop)
    const shift = (pos: number, delta: number, overflow: number) =>
      overflow > 0.001 ? clamp01(pos - delta / overflow) : pos
    onChange({
      ...crop,
      x: shift(crop.x, dx / width, p.width - 1),
      y: shift(crop.y, dy / height, p.height - 1),
    })
  }

  return (
    <div className="crop">
      <div
        ref={box}
        className={`crop-box${round ? ' round' : ''}`}
        style={{ aspectRatio: ratio }}
        tabIndex={0}
        role="group"
        aria-label="Crop: drag the image or use the arrow keys"
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && pan(e.movementX, e.movementY)}
        onKeyDown={(e) => {
          const d = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key]
          if (!d) return
          e.preventDefault()
          pan(d[0], d[1])
        }}
      >
        <Picture pic={pic} ratio={ratio} crop={crop} />
      </div>
      <div className="crop-side">
        <label className="field">
          <span className="field-label">Zoom<small>{Math.round(crop.zoom * 100)}%</small></span>
          <input type="range" min={1} max={3} step={0.01} value={crop.zoom} onChange={(e) => onChange({ ...crop, zoom: Number(e.target.value) })} />
        </label>
        <p className="hint">Drag the image to move it.</p>
        <button type="button" className="btn" disabled={!moved} onClick={() => onChange(CENTER)}>Re-center</button>
      </div>
    </div>
  )
}
