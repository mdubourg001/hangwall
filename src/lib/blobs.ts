import { createStore, delMany, get, keys, set } from 'idb-keyval'
import { blobIds, uid, type Doc } from './model'

// Former app name, kept on purpose: renaming it would lose the projects already saved in browsers.
const db = createStore('instagrid', 'kv')
const blobs = new Map<string, Blob>()
const urls = new Map<string, string>()
const key = (id: string) => `blob:${id}`

/**
 * Pictures are stored as raw bytes: on iOS, blobs read back from IndexedDB can point to a file that is gone.
 * Videos stay blobs, so that they are not all loaded in memory at startup.
 */
interface Bytes {
  type: string
  bytes: ArrayBuffer
}

const isPicture = (blob: Blob) => blob.type.startsWith('image/')
const toBytes = async (blob: Blob): Promise<Bytes> => ({ type: blob.type, bytes: await blob.arrayBuffer() })

async function readBlob(id: string): Promise<Blob | undefined> {
  const stored = await get<Blob | Bytes>(key(id), db)
  return stored && !(stored instanceof Blob) ? new Blob([stored.bytes], { type: stored.type }) : stored
}

export async function addBlob(blob: Blob): Promise<string> {
  const id = uid()
  // Persist first: a full disk must surface as an import error, not as a lost media later.
  await set(key(id), isPicture(blob) ? await toBytes(blob) : blob, db)
  // Use the stored copy: the picked file may be deleted by the system during the session.
  blobs.set(id, (await readBlob(id)) ?? blob)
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

/** iOS may drop blob URLs while the app is in the background: reads the media again and gives it a new URL. */
export async function renewUrl(id: string, failed: string) {
  // Another picture showing the same media may have renewed it already.
  if (urls.get(id) !== failed) return
  const blob = await readBlob(id)
  if (!blob || urls.get(id) !== failed) return
  blobs.set(id, blob)
  urls.delete(id)
  URL.revokeObjectURL(failed)
}

export const saveDoc = (doc: Doc) => set('doc', doc, db)

export async function loadDoc(): Promise<Doc | undefined> {
  const doc = await get<Doc>('doc', db)
  const used = doc ? blobIds(doc) : new Set<string>()
  await Promise.all(
    [...used].map(async (id) => {
      const blob = await readBlob(id)
      if (blob) blobs.set(id, blob)
    }),
  )
  // Blobs are kept during a session so undo works; unused ones are dropped at startup.
  const stale = (await keys<string>(db)).filter((k) => k.startsWith('blob:') && !used.has(k.slice(5)))
  await delMany(stale, db)
  return doc
}
