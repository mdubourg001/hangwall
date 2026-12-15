import { addBlob, getBlob } from './blobs'
import { blobIds, emptyDoc, type Doc } from './model'

/**
 * Project file = magic (8 bytes) + manifest length (uint32) + JSON manifest + raw media.
 * Media are referenced by slice, so large videos never have to fit in memory.
 */
const MAGIC = 'IGRID\0\0\x01'

interface Manifest {
  doc: Doc
  files: { id: string; type: string; size: number }[]
}

export function packProject(doc: Doc): Blob {
  const entries = [...blobIds(doc)].flatMap((id) => {
    const blob = getBlob(id)
    return blob ? [{ id, blob }] : []
  })
  const manifest: Manifest = {
    doc,
    files: entries.map(({ id, blob }) => ({ id, type: blob.type, size: blob.size })),
  }
  const json = new TextEncoder().encode(JSON.stringify(manifest))
  const length = new DataView(new ArrayBuffer(4))
  length.setUint32(0, json.length)
  return new Blob([MAGIC, length, json, ...entries.map((e) => e.blob)], { type: 'application/octet-stream' })
}

export async function unpackProject(file: Blob): Promise<Doc> {
  if ((await file.slice(0, 8).text()) !== MAGIC) throw new Error('format')
  const length = new DataView(await file.slice(8, 12).arrayBuffer()).getUint32(0)
  const { doc, files } = JSON.parse(await file.slice(12, 12 + length).text()) as Manifest
  if (doc?.version !== 1 || !Array.isArray(doc.posts) || !Array.isArray(files)) throw new Error('format')
  if (file.size !== files.reduce((n, f) => n + f.size, 12 + length)) throw new Error('truncated')

  // New ids: importing must never overwrite media still referenced by the undo history.
  const ids = new Map<string, string>()
  let offset = 12 + length
  for (const f of files) {
    ids.set(f.id, await addBlob(file.slice(offset, offset + f.size, f.type)))
    offset += f.size
  }
  const id = (old: string) => ids.get(old) ?? old
  const base = emptyDoc()
  const avatar = doc.profile.avatar
  return {
    ...base,
    ...doc,
    profile: { ...base.profile, ...doc.profile, avatar: avatar && { ...avatar, blobId: id(avatar.blobId) } },
    posts: doc.posts.map((p) => ({
      ...p,
      media: p.media.map((m) => ({
        ...m,
        poster: { ...m.poster, blobId: id(m.poster.blobId) },
        ...(m.fileId && { fileId: id(m.fileId) }),
      })),
    })),
  }
}

export function download(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000)
}
