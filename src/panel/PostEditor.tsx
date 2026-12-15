import { ACCEPT, addSlides } from '../lib/media'
import { carouselLayout, GRID_RATIO, insertPosts, isReel, MAX_PINNED, MAX_SLIDES, moveItem, newPost, togglePin, type Layout, type Post } from '../lib/model'
import { editPost, editPosts, useStore } from '../lib/store'
import { openPost } from '../phone/Profile'
import { Picture } from '../phone/Picture'
import { CoverEditor } from './CoverEditor'
import { CropEditor } from './CropEditor'
import { Field, FileButton, NumberField } from './ui'

const LAYOUTS: [Layout, string, string][] = [
  ['portrait', 'Portrait', 'All items are cropped to 3:4.'],
  ['landscape', 'Landscape', 'All items are cropped to 1.91:1.'],
  ['mixed', 'Mixed', 'Each item keeps its own ratio, centered in a 3:4 frame.'],
]

function LayoutPicker({ post }: { post: Post }) {
  const current = carouselLayout(post)
  return (
    <section className="stack">
      <h2>Carousel format</h2>
      <div className="segmented" role="group" aria-label="Carousel format">
        {LAYOUTS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={id === current} onClick={() => editPost(post.id, { layout: id })}>{label}</button>
        ))}
      </div>
      <p className="hint">{LAYOUTS.find(([id]) => id === current)![2]}</p>
    </section>
  )
}

function Slides({ post }: { post: Post }) {
  const { media } = post
  const move = (from: number, to: number) => editPost(post.id, { media: moveItem(media, from, to) })
  const split = () =>
    editPosts((all) => {
      const i = all.findIndex((p) => p.id === post.id)
      const rest = media.slice(1).map((m) => newPost([m], { date: post.date }))
      const next = all.map((p) => (p.id === post.id ? { ...p, media: media.slice(0, 1), layout: undefined } : p))
      return post.pinned ? insertPosts(next, rest) : next.toSpliced(i + 1, 0, ...rest)
    })
  return (
    <section className="stack">
      <h2>Media<small>{media.length} / {MAX_SLIDES}</small></h2>
      {media.length > 1 && (
        <ol className="slides-edit">
          {media.map((m, i) => (
            <li key={m.id}>
              <div className="thumb"><Picture pic={m.poster} ratio={GRID_RATIO} /></div>
              <div className="thumb-actions">
                <button type="button" aria-label={`Move item ${i + 1} earlier`} disabled={i === 0} onClick={() => move(i, i - 1)}>←</button>
                <button type="button" aria-label={`Remove item ${i + 1}`} onClick={() => editPost(post.id, { media: media.filter((x) => x.id !== m.id) })}>×</button>
                <button type="button" aria-label={`Move item ${i + 1} later`} disabled={i === media.length - 1} onClick={() => move(i, i + 1)}>→</button>
              </div>
            </li>
          ))}
        </ol>
      )}
      <div className="row">
        <FileButton accept={ACCEPT} multiple disabled={media.length >= MAX_SLIDES} onFiles={(f) => void addSlides(post.id, f)}>
          {media.length ? 'Add to carousel' : 'Replace with media'}
        </FileButton>
        {media.length > 1 && <button type="button" className="btn" onClick={split}>Split into posts</button>}
      </div>
    </section>
  )
}

export function PostEditor({ post }: { post: Post }) {
  const pinned = useStore((s) => s.doc.posts.filter((p) => p.pinned).length)
  const first = post.media[0]
  const full = !post.pinned && pinned >= MAX_PINNED
  const set = (patch: Partial<Post>, key: string) => editPost(post.id, patch, key)
  return (
    <div className="stack editor">
      <div className="row">
        <button type="button" className="btn primary" onClick={() => openPost(post)}>Open</button>
        <button type="button" className="btn" disabled={full} onClick={() => editPosts((all) => togglePin(all, post.id))}>
          {post.pinned ? 'Unpin' : `Pin (${pinned}/${MAX_PINNED})`}
        </button>
        <button type="button" className="btn danger" onClick={() => editPosts((all) => all.filter((p) => p.id !== post.id))}>Delete</button>
      </div>

      {first ? (
        <section className="stack">
          <h2>Grid thumbnail</h2>
          <CropEditor pic={first.poster} ratio={GRID_RATIO} crop={post.crop} onChange={(crop) => set({ crop }, 'crop')} />
        </section>
      ) : (
        <section className="stack">
          <h2>Reserved slot</h2>
          <div className="cols slot-cols">
            <Field label="Color"><input type="color" value={post.color} onChange={(e) => set({ color: e.target.value }, 'color')} /></Field>
            <Field label="Text"><input value={post.label} maxLength={60} placeholder="Team portrait" onChange={(e) => set({ label: e.target.value }, 'label')} /></Field>
          </div>
        </section>
      )}

      {first?.kind === 'video' && <CoverEditor key={first.id} postId={post.id} media={first} />}
      {post.media.length > 1 && <LayoutPicker post={post} />}
      <Slides post={post} />

      <section className="stack">
        <h2>Post details</h2>
        <Field label="Caption" hint={`${post.caption.length} / 2200`}>
          <textarea rows={4} maxLength={2200} value={post.caption} onChange={(e) => set({ caption: e.target.value }, 'caption')} />
        </Field>
        <div className="cols two">
          <Field label="Location"><input value={post.location} onChange={(e) => set({ location: e.target.value }, 'location')} /></Field>
          <Field label="Date"><input type="date" value={post.date} onChange={(e) => set({ date: e.target.value }, 'date')} /></Field>
        </div>
        <div className="cols">
          <NumberField label="Likes" value={post.likes} onChange={(n) => set({ likes: n ?? 0 }, 'likes')} />
          <NumberField label="Comments" value={post.comments} onChange={(n) => set({ comments: n ?? 0 }, 'comments')} />
          {isReel(post) && <NumberField label="Views" value={post.views} onChange={(n) => set({ views: n ?? 0 }, 'views')} />}
        </div>
      </section>
    </div>
  )
}
