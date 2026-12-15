export const GRID_RATIO = 3 / 4
export const REEL_RATIO = 9 / 16
export const LANDSCAPE_RATIO = 1.91
export const MAX_PINNED = 3
export const MAX_SLIDES = 20
export const BIO_MAX = 150

/** x / y: which part of the overflow is visible (0 = left/top, 1 = right/bottom). */
export interface Crop { x: number; y: number; zoom: number }
export const CENTER: Crop = { x: 0.5, y: 0.5, zoom: 1 }

export interface Picture { blobId: string; width: number; height: number }

export interface Media {
  id: string
  kind: 'image' | 'video'
  /** What the grid shows: the image itself, or the video cover. */
  poster: Picture
  width: number
  height: number
  /** Video only. */
  fileId?: string
  duration?: number
  coverTime?: number
  customCover?: boolean
}

/** Display mode of a carousel, as offered by Instagram when composing it. */
export type Layout = 'portrait' | 'landscape' | 'mixed'

/** A post without media is a reserved slot (coloured tile). */
export interface Post {
  id: string
  media: Media[]
  pinned: boolean
  /** Carousel only. Unset = deduced from the slides. */
  layout?: Layout
  crop: Crop
  color: string
  label: string
  caption: string
  location: string
  likes: number
  comments: number
  views: number
  date: string
}

export interface Profile {
  username: string
  name: string
  bio: string
  category: string
  link: string
  verified: boolean
  followers: number
  following: number
  /** null = number of posts in the grid. */
  postCount: number | null
  avatar: (Picture & { crop: Crop }) | null
}

export interface Doc {
  version: 1
  theme: 'light' | 'dark'
  profile: Profile
  /** Display order. Pinned posts always come first. */
  posts: Post[]
}

export const uid = () => crypto.randomUUID()

export const emptyDoc = (): Doc => ({
  version: 1,
  theme: 'light',
  profile: {
    username: 'username',
    name: 'Your name',
    bio: '',
    category: '',
    link: '',
    verified: false,
    followers: 0,
    following: 0,
    postCount: null,
    avatar: null,
  },
  posts: [],
})

export const newPost = (media: Media[], extra: Partial<Post> = {}): Post => ({
  id: uid(),
  media,
  pinned: false,
  crop: CENTER,
  color: '#c9b8a8',
  label: '',
  caption: '',
  location: '',
  likes: 0,
  comments: 0,
  views: 0,
  date: localDate(new Date()),
  ...extra,
})

function localDate(d: Date) {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** On Instagram, any single video is a reel. */
export const isReel = (p: Post) => p.media.length === 1 && p.media[0].kind === 'video'

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/** Instagram displays a media between 3:4 and 1.91:1, and crops what goes beyond. */
const mediaRatio = (m: Media) => clamp(m.width / m.height, GRID_RATIO, LANDSCAPE_RATIO)

export function carouselLayout(p: Post): Layout {
  if (p.layout) return p.layout
  const wide = p.media.filter((m) => m.width > m.height).length
  return wide === 0 ? 'portrait' : wide === p.media.length ? 'landscape' : 'mixed'
}

/** Ratio of the frame holding the post in the feed. */
export function feedRatio(p: Post): number {
  if (p.media.length > 1) return carouselLayout(p) === 'landscape' ? LANDSCAPE_RATIO : GRID_RATIO
  return p.media.length ? mediaRatio(p.media[0]) : GRID_RATIO
}

/** Ratio of a slide inside that frame: only the mixed mode keeps each media's own ratio. */
export const slideRatio = (p: Post, m: Media) =>
  p.media.length > 1 && carouselLayout(p) === 'mixed' ? mediaRatio(m) : feedRatio(p)

/** Insert new posts where Instagram puts them: right after the pinned ones. */
export function insertPosts(posts: Post[], added: Post[]): Post[] {
  const pinned = posts.filter((p) => p.pinned)
  return [...pinned, ...added, ...posts.filter((p) => !p.pinned)]
}

/** Pinned and regular posts are reordered within their own group only. */
export function movePost(posts: Post[], id: string, overId: string): Post[] {
  const from = posts.findIndex((p) => p.id === id)
  const to = posts.findIndex((p) => p.id === overId)
  if (from < 0 || to < 0 || from === to || posts[from].pinned !== posts[to].pinned) return posts
  return moveItem(posts, from, to)
}

export function moveItem<T>(list: T[], from: number, to: number): T[] {
  const next = [...list]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

/** The latest pinned post goes first; unpinning sends it to the top of the regular posts. */
export function togglePin(posts: Post[], id: string): Post[] {
  const post = posts.find((p) => p.id === id)
  if (!post) return posts
  if (!post.pinned && posts.filter((p) => p.pinned).length >= MAX_PINNED) return posts
  const rest = posts.filter((p) => p.id !== id)
  return post.pinned
    ? insertPosts(rest, [{ ...post, pinned: false }])
    : [{ ...post, pinned: true }, ...rest]
}

export function blobIds(doc: Doc): Set<string> {
  const ids = new Set<string>()
  if (doc.profile.avatar) ids.add(doc.profile.avatar.blobId)
  for (const p of doc.posts)
    for (const m of p.media) {
      ids.add(m.poster.blobId)
      if (m.fileId) ids.add(m.fileId)
    }
  return ids
}
