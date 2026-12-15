import { cleanUsername } from '../lib/format'
import { importError, importPicture } from '../lib/media'
import { BIO_MAX, CENTER } from '../lib/model'
import { editProfile, notify, useStore } from '../lib/store'
import { CropEditor } from './CropEditor'
import { Field, FileButton, NumberField } from './ui'

async function setAvatar([file]: File[]) {
  if (!file) return
  try {
    editProfile({ avatar: { ...(await importPicture(file)), crop: CENTER } })
  } catch (err) {
    notify(importError(err, file.name))
  }
}

export function ProfileForm() {
  const { profile: p, posts } = useStore((s) => s.doc)
  return (
    <div className="stack">
      <section className="stack">
        <h2>Profile picture</h2>
        {p.avatar && (
          <CropEditor pic={p.avatar} ratio={1} round crop={p.avatar.crop} onChange={(crop) => editProfile({ avatar: { ...p.avatar!, crop } }, 'crop')} />
        )}
        <div className="row">
          <FileButton accept="image/*,.heic,.heif" onFiles={setAvatar}>{p.avatar ? 'Change photo' : 'Choose a photo'}</FileButton>
          {p.avatar && <button type="button" className="btn" onClick={() => editProfile({ avatar: null })}>Remove</button>}
        </div>
      </section>

      <section className="stack">
        <h2>Identity</h2>
        <Field label="Name">
          <input value={p.name} maxLength={64} onChange={(e) => editProfile({ name: e.target.value }, 'name')} />
        </Field>
        <Field label="Username">
          <input value={p.username} autoCapitalize="none" spellCheck={false} onChange={(e) => editProfile({ username: cleanUsername(e.target.value) }, 'username')} />
        </Field>
        <Field label="Bio" hint={`${p.bio.length} / ${BIO_MAX}`}>
          <textarea rows={4} value={p.bio} maxLength={BIO_MAX} onChange={(e) => editProfile({ bio: e.target.value }, 'bio')} />
        </Field>
        <Field label="Category">
          <input value={p.category} placeholder="Photographer, Restaurant…" onChange={(e) => editProfile({ category: e.target.value }, 'category')} />
        </Field>
        <Field label="Link">
          <input value={p.link} placeholder="example.com" spellCheck={false} autoCapitalize="none" onChange={(e) => editProfile({ link: e.target.value.trim() }, 'link')} />
        </Field>
        <label className="check">
          <input type="checkbox" checked={p.verified} onChange={(e) => editProfile({ verified: e.target.checked })} />
          Verified badge
        </label>
      </section>

      <section className="stack">
        <h2>Numbers</h2>
        <div className="cols">
          <NumberField label="Posts" value={p.postCount} placeholder={`${posts.length} (auto)`} onChange={(n) => editProfile({ postCount: n }, 'postCount')} />
          <NumberField label="Followers" value={p.followers} onChange={(n) => editProfile({ followers: n ?? 0 }, 'followers')} />
          <NumberField label="Following" value={p.following} onChange={(n) => editProfile({ following: n ?? 0 }, 'following')} />
        </div>
      </section>
    </div>
  )
}
