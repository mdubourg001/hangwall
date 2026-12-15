import { ACCEPT, addPosts } from '../lib/media'
import { insertPosts, newPost } from '../lib/model'
import { editPosts, useStore } from '../lib/store'
import { TileContent } from '../phone/Profile'
import { PostEditor } from './PostEditor'
import { FileButton } from './ui'

function addSlot() {
  const post = newPost([])
  editPosts((all) => insertPosts(all, [post]))
  useStore.setState({ selectedId: post.id })
}

export function PostsPanel() {
  const posts = useStore((s) => s.doc.posts)
  const selected = useStore((s) => s.doc.posts.find((p) => p.id === s.selectedId))
  return (
    <div className="stack">
      <FileButton className="dropzone" accept={ACCEPT} multiple onFiles={(f) => void addPosts(f)}>
        <strong>Add photos and videos</strong>
        <span>or drop them anywhere on the page</span>
      </FileButton>
      <div className="row">
        <FileButton accept={ACCEPT} multiple onFiles={(f) => void addPosts(f, true)}>New carousel</FileButton>
        <button type="button" className="btn" onClick={addSlot}>Reserved slot</button>
      </div>
      {posts.length > 0 && (
        <div className="picker" role="group" aria-label="Choose the post to edit">
          {posts.map((p, i) => (
            <button type="button" key={p.id} className="tile mini" aria-pressed={p.id === selected?.id} aria-label={`Edit post ${i + 1}`} onClick={() => useStore.setState({ selectedId: p.id })}>
              <TileContent post={p} />
            </button>
          ))}
        </div>
      )}
      {selected ? <PostEditor key={selected.id} post={selected} /> : posts.length > 0 && <p className="hint">Choose a post to edit it.</p>}
    </div>
  )
}
