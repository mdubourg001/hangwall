import { createStore, delMany, get, keys, set } from 'idb-keyval'
import { blobIds, uid, type Doc } from './model'

// Former app name, kept on purpose: renaming it would lose the projects already saved in browsers.
const db = createStore('instagrid', 'kv')
const blobs = new Map<string, Blob>()
const urls = new Map<string, string>()
const key = (id: string) => `blob:${id}`

export async function addBlob(blob: Blob): Promise<string> {
  const id = uid()
  // Persist first: a full disk must surface as an import error, not as a lost media later.
  await set(key(id), blob, db)
  blobs.set(id, blob)
  return id
}

export const getBlob = (id: string) => blobs.get(id)

export function blobUrl(id: string): string | undefined {
  const known = urls.get(id)
  if (known) return known
  const blob = blobs.get(id)
  if (!blob) return undefined
  const url = URL.createObjectURL(blob)
  urls.set(id, url)
  return url
}

export const saveDoc = (doc: Doc) => set('doc', doc, db)

export async function loadDoc(): Promise<Doc | undefined> {
  const doc = await get<Doc>('doc', db)
  const used = doc ? blobIds(doc) : new Set<string>()
  await Promise.all(
    [...used].map(async (id) => {
      const blob = await get<Blob>(key(id), db)
      if (blob) blobs.set(id, blob)
    }),
  )
  // Blobs are kept during a session so undo works; unused ones are dropped at startup.
  const stale = (await keys<string>(db)).filter((k) => k.startsWith('blob:') && !used.has(k.slice(5)))
  await delMany(stale, db)
  return doc
}
