import { useState, type ReactNode } from 'react'
import {
  closestCenter, DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors,
  type CollisionDetection,
} from '@dnd-kit/core'
import { rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { count } from '../lib/format'
import { CENTER, GRID_RATIO, isReel, movePost, REEL_RATIO, type Post } from '../lib/model'
import { editPosts, useStore } from '../lib/store'
import * as I from './icons'
import { Avatar, Picture } from './Picture'
import { Text } from './Text'

export function openPost(post: Post) {
  useStore.setState({
    selectedId: post.id,
    tab: 'posts',
    panelOpen: false,
    ...(isReel(post) ? { reelId: post.id } : { feedId: post.id }),
  })
}

export function TileContent({ post }: { post: Post }) {
  const media = post.media[0]
  return (
    <>
      {media ? (
        <Picture pic={media.poster} ratio={GRID_RATIO} crop={post.crop} />
      ) : (
        <div className="slot" style={{ background: post.color }}>{post.label}</div>
      )}
      <div className="badges">
        {post.pinned ? <I.PinBadge size={18} /> : post.media.length > 1 ? <I.CarouselBadge size={18} /> : isReel(post) ? <I.ReelBadge size={18} /> : null}
      </div>
    </>
  )
}

function SortableTile({ post }: { post: Post }) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: post.id,
    data: { pinned: post.pinned },
  })
  return (
    <button
      ref={setNodeRef}
      className="tile"
      style={{ transform: CSS.Translate.toString(transform), transition, opacity: isDragging ? 0.25 : undefined }}
      {...attributes}
      {...listeners}
      onClick={() => openPost(post)}
      aria-label={`Open ${post.pinned ? 'pinned ' : ''}post${post.caption ? `: ${post.caption.slice(0, 40)}` : ''}`}
    >
      <TileContent post={post} />
    </button>
  )
}

/** Pinned and regular posts never mix, so only tiles of the same group react to the drag. */
const sameGroup: CollisionDetection = (args) =>
  closestCenter({
    ...args,
    droppableContainers: args.droppableContainers.filter(
      (c) => c.data.current?.pinned === args.active.data.current?.pinned,
    ),
  })

function SortableGrid({ posts }: { posts: Post[] }) {
  const [dragId, setDragId] = useState<string | null>(null)
  const dragged = posts.find((p) => p.id === dragId)
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    // Enter opens the post, Space picks it up.
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space'] },
    }),
  )
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={sameGroup}
      onDragStart={({ active }) => setDragId(String(active.id))}
      onDragCancel={() => setDragId(null)}
      onDragEnd={({ active, over }) => {
        setDragId(null)
        if (over) editPosts((all) => movePost(all, String(active.id), String(over.id)))
      }}
    >
      <SortableContext items={posts.map((p) => p.id)} strategy={rectSortingStrategy}>
        <div className="grid">{posts.map((p) => <SortableTile key={p.id} post={p} />)}</div>
      </SortableContext>
      <DragOverlay>{dragged && <div className="tile lifted"><TileContent post={dragged} /></div>}</DragOverlay>
    </DndContext>
  )
}

const Empty = ({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) => (
  <div className="empty"><div className="empty-icon">{icon}</div><strong>{title}</strong>{children && <p>{children}</p>}</div>
)

const TABS = [
  ['grid', 'Posts', I.GridTab],
  ['reels', 'Reels', I.ReelTab],
  ['reposts', 'Reposts', I.Repost],
  ['tagged', 'Tagged', I.TagTab],
] as const

/** `still`: plain version used for the PNG export (no interaction, grid tab only). */
export function Profile({ still = false }: { still?: boolean }) {
  const { profile, posts } = useStore((s) => s.doc)
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('grid')
  const reels = posts.filter(isReel)
  const postCount = profile.postCount ?? posts.length
  const url = profile.link.replace(/^https?:\/\//, '').replace(/\/$/, '')

  return (
    <>
      <header className="topbar">
        <I.Plus />
        <div className="topbar-title">
          <span>{profile.username}</span>
          {profile.verified && <I.Verified />}
          <I.ChevronDown size={13} strokeWidth={2.600} />
        </div>
        <I.Menu />
      </header>

      <div className="identity">
        <Avatar size={86} />
        <div className="identity-text">
          <div className="display-name">{profile.name}</div>
          <div className="stats">
            <div><b>{count(postCount)}</b>{postCount === 1 ? 'post' : 'posts'}</div>
            <div><b>{count(profile.followers)}</b>{profile.followers === 1 ? 'follower' : 'followers'}</div>
            <div><b>{count(profile.following)}</b>following</div>
          </div>
        </div>
      </div>

      <div className="about">
        {profile.category && <div className="muted">{profile.category}</div>}
        {profile.bio && <div className="bio"><Text>{profile.bio}</Text></div>}
        {url && <div className="link"><I.Link size={14} /><span>{url}</span></div>}
      </div>

      <div className="actions" aria-hidden>
        <div>Edit profile</div><div>Share profile</div><div className="square"><I.AddUser size={17} /></div>
      </div>

      <div className="tabs" role={still ? undefined : 'tablist'}>
        {TABS.map(([id, label, Icon]) => (
          <button key={id} role="tab" aria-label={label} aria-selected={tab === id} onClick={() => setTab(id)}><Icon /></button>
        ))}
      </div>

      {tab === 'grid' &&
        (still ? (
          <div className="grid">{posts.map((p) => <div key={p.id} className="tile"><TileContent post={p} /></div>)}</div>
        ) : posts.length ? (
          <SortableGrid posts={posts} />
        ) : (
          <Empty icon={<I.GridTab size={30} />} title="Your grid is empty">Drop photos or videos anywhere on the page.</Empty>
        ))}
      {tab === 'reels' &&
        (reels.length ? (
          <div className="grid">
            {reels.map((p) => (
              <button key={p.id} className="tile tall" onClick={() => openPost(p)} aria-label="Open reel">
                <Picture pic={p.media[0].poster} ratio={REEL_RATIO} crop={CENTER} />
                <span className="views"><I.Play size={14} />{count(p.views)}</span>
              </button>
            ))}
          </div>
        ) : (
          <Empty icon={<I.ReelTab size={30} />} title="No reels yet">A video posted on its own appears here.</Empty>
        ))}
      {tab === 'reposts' && <Empty icon={<I.Repost size={30} />} title="No reposts yet" />}
      {tab === 'tagged' && <Empty icon={<I.TagTab size={30} />} title="Photos and videos of you" />}
    </>
  )
}
