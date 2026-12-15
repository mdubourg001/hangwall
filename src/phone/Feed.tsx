import { useLayoutEffect, useRef, useState } from 'react'
import { count, postDate } from '../lib/format'
import { feedRatio, isReel, slideRatio, type Post } from '../lib/model'
import { useStore } from '../lib/store'
import * as I from './icons'
import { Avatar, Picture } from './Picture'
import { Text } from './Text'
import { Video } from './Video'

function Slides({ post }: { post: Post }) {
  const ref = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const ratio = feedRatio(post)
  const n = post.media.length
  const current = Math.min(index, n - 1)
  const go = (d: number) => ref.current!.scrollBy({ left: d * ref.current!.clientWidth, behavior: 'smooth' })
  return (
    <>
      <div className="slides-wrap">
        <div
          className="slides"
          ref={ref}
          onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        >
          {post.media.map((m) => {
            const own = slideRatio(post, m)
            return (
              <div key={m.id} className="slide framed" style={{ aspectRatio: ratio }}>
                <div className="slide-media" style={{ aspectRatio: own }}>
                  {m.kind === 'video' ? <Video media={m} /> : <Picture pic={m.poster} ratio={own} />}
                </div>
              </div>
            )
          })}
        </div>
        {n > 1 && <span className="counter">{current + 1}/{n}</span>}
        {current > 0 && <button className="arrow prev" aria-label="Previous item" onClick={() => go(-1)}><I.Back size={14} strokeWidth={3} /></button>}
        {current < n - 1 && <button className="arrow next" aria-label="Next item" onClick={() => go(1)}><I.Back size={14} strokeWidth={3} /></button>}
      </div>
      {n > 1 && (
        <div className="dots" aria-hidden>
          {post.media.map((m, i) => {
            const d = Math.abs(i - current)
            return d > 4 ? null : <i key={m.id} className={i === current ? 'on' : d > 2 ? 'small' : ''} />
          })}
        </div>
      )}
    </>
  )
}

function Caption({ username, text }: { username: string; text: string }) {
  const [open, setOpen] = useState(false)
  const short = text.split('\n').slice(0, 2).join('\n').slice(0, 110)
  const cut = !open && short.length < text.length
  return (
    <div className="caption">
      <b>{username}</b> <Text>{cut ? short.trimEnd() : text}</Text>
      {cut && <>… <button className="muted" onClick={() => setOpen(true)}>more</button></>}
    </div>
  )
}

function FeedPost({ post }: { post: Post }) {
  const { username, verified } = useStore((s) => s.doc.profile)
  return (
    <article data-post={post.id}>
      <header className="post-head">
        <Avatar size={32} />
        <div>
          <div className="post-user">{username}{verified && <I.Verified size={12} />}</div>
          {post.location && <div className="post-place">{post.location}</div>}
        </div>
        <I.More size={20} />
      </header>
      {post.media.length === 0 ? (
        <div className="slide" style={{ aspectRatio: feedRatio(post) }}>
          <div className="slot big" style={{ background: post.color }}>{post.label}</div>
        </div>
      ) : isReel(post) ? (
        <div className="slide" style={{ aspectRatio: feedRatio(post), cursor: 'pointer' }} onClick={() => useStore.setState({ reelId: post.id })}>
          <Video media={post.media[0]} />
        </div>
      ) : (
        <Slides post={post} />
      )}
      <div className="post-actions" aria-hidden>
        <span><I.Heart />{post.likes > 0 && count(post.likes)}</span>
        <span><I.Comment />{post.comments > 0 && count(post.comments)}</span>
        <span><I.Repost /></span>
        <span><I.Send /></span>
        <I.Save />
      </div>
      {post.caption && <Caption username={username} text={post.caption} />}
      <div className="post-date muted">{postDate(post.date)}</div>
    </article>
  )
}

export function Feed({ id }: { id: string }) {
  const { posts, profile } = useStore((s) => s.doc)
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const box = ref.current!
    const target = box.querySelector(`[data-post="${id}"]`)
    if (target) box.scrollTop += target.getBoundingClientRect().top - box.getBoundingClientRect().top
  }, [id])
  return (
    <section className="screen over" aria-label="Posts">
      <header className="topbar">
        <button aria-label="Back to profile" onClick={() => useStore.setState({ feedId: null })}><I.Back /></button>
        <div className="feed-title"><b>Posts</b><span className="muted">{profile.username}</span></div>
        <span style={{ width: 24 }} />
      </header>
      <div className="scroll" ref={ref}>{posts.map((p) => <FeedPost key={p.id} post={p} />)}</div>
    </section>
  )
}

export function Reel({ post }: { post: Post }) {
  const { username, verified } = useStore((s) => s.doc.profile)
  const media = post.media[0]
  return (
    <section className="reel over" aria-label="Reel">
      {/* Vertical videos fill the screen, the others keep their black bars. */}
      <Video media={media} fit={media.width / media.height < 0.6 ? 'cover' : 'contain'} />
      <button className="reel-back" aria-label="Back" onClick={() => useStore.setState({ reelId: null })}><I.Back /></button>
      <div className="reel-side" aria-hidden>
        <span><I.Heart size={27} />{count(post.likes)}</span>
        <span><I.Comment size={27} />{count(post.comments)}</span>
        <span><I.Repost size={27} /></span>
        <span><I.Send size={27} /></span>
        <span><I.More size={22} /></span>
      </div>
      <div className="reel-info">
        <div className="post-user"><Avatar size={32} />{username}{verified && <I.Verified size={12} />}</div>
        {post.caption && <div className="reel-caption">{post.caption}</div>}
        {post.location && <div className="reel-place">{post.location}</div>}
      </div>
    </section>
  )
}
