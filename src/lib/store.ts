import { create } from 'zustand'
import { loadDoc, saveDoc } from './blobs'
import { emptyDoc, type Doc, type Post, type Profile } from './model'

const MAX_HISTORY = 100
const COALESCE_MS = 1000

interface State {
  ready: boolean
  doc: Doc
  past: Doc[]
  future: Doc[]
  selectedId: string | null
  tab: 'profile' | 'posts'
  /** Narrow screens only: the panel is a drawer there. */
  panelOpen: boolean
  /** Screens opened inside the phone. */
  feedId: string | null
  reelId: string | null
  busy: string | null
  notice: string | null
}

export const useStore = create<State>(() => ({
  ready: false,
  doc: emptyDoc(),
  past: [],
  future: [],
  selectedId: null,
  tab: 'profile',
  panelOpen: false,
  feedId: null,
  reelId: null,
  busy: null,
  notice: null,
}))

const { getState, setState } = useStore

let lastKey: string | undefined
let lastAt = 0

/** Every edit goes through here. Edits sharing a `key` in quick succession are undone together. */
export function edit(fn: (doc: Doc) => Doc, key?: string) {
  const { doc, past } = getState()
  const next = fn(doc)
  if (next === doc) return
  const now = Date.now()
  const merge = key !== undefined && key === lastKey && now - lastAt < COALESCE_MS
  lastKey = key
  lastAt = now
  setState({
    doc: next,
    past: merge ? past : [...past, doc].slice(-MAX_HISTORY),
    future: [],
  })
}

export const editPosts = (fn: (posts: Post[]) => Post[], key?: string) =>
  edit((d) => {
    const posts = fn(d.posts)
    return posts === d.posts ? d : { ...d, posts }
  }, key)

export const editPost = (id: string, patch: Partial<Post> | ((p: Post) => Partial<Post>), key?: string) =>
  editPosts(
    (posts) =>
      posts.map((p) => (p.id === id ? { ...p, ...(typeof patch === 'function' ? patch(p) : patch) } : p)),
    key && `${id}:${key}`,
  )

export const editProfile = (patch: Partial<Profile>, key?: string) =>
  edit((d) => ({ ...d, profile: { ...d.profile, ...patch } }), key && `profile:${key}`)

export function undo() {
  const { past, doc, future } = getState()
  if (!past.length) return
  lastKey = undefined
  setState({ doc: past[past.length - 1], past: past.slice(0, -1), future: [doc, ...future] })
}

export function redo() {
  const { past, doc, future } = getState()
  if (!future.length) return
  lastKey = undefined
  setState({ doc: future[0], past: [...past, doc], future: future.slice(1) })
}

let noticeTimer = 0
export function notify(notice: string) {
  clearTimeout(noticeTimer)
  setState({ notice })
  noticeTimer = window.setTimeout(() => setState({ notice: null }), 7000)
}

let saveTimer = 0
async function flush() {
  if (!saveTimer) return
  clearTimeout(saveTimer)
  saveTimer = 0
  try {
    await saveDoc(getState().doc)
  } catch {
    notify('Autosave failed. Save a project file so you don’t lose anything.')
  }
}

let started = false
export async function start() {
  if (started) return
  started = true
  try {
    const doc = await loadDoc()
    setState({ ready: true, ...(doc && { doc, tab: doc.posts.length ? 'posts' : 'profile' }) })
  } catch {
    setState({ ready: true })
    notify('Browser storage is unavailable: nothing will be kept after a reload.')
  }
  useStore.subscribe((s, prev) => {
    if (s.doc === prev.doc) return
    clearTimeout(saveTimer)
    saveTimer = window.setTimeout(flush, 300)
  })
  document.addEventListener('visibilitychange', () => document.hidden && void flush())
  window.addEventListener('pagehide', () => void flush())
}
