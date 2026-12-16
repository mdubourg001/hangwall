import { useEffect, useRef, useState } from 'react'
import { domToBlob } from 'modern-screenshot'
import { Credit } from './Credit'
import { addPosts } from './lib/media'
import { emptyDoc } from './lib/model'
import { download, packProject, unpackProject } from './lib/project'
import { edit, notify, redo, start, undo, useStore } from './lib/store'
import { PostsPanel } from './panel/PostsPanel'
import { ProfileForm } from './panel/ProfileForm'
import { FileButton } from './panel/ui'
import { Phone } from './phone/Phone'
import { Profile } from './phone/Profile'

const MAX_CANVAS = 16_000

/** Full-height copy of the profile, mounted off screen for the time of the capture. */
function ExportSheet({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const { theme, profile } = useStore((s) => s.doc)
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    void (async () => {
      const el = ref.current!
      try {
        await Promise.all([...el.querySelectorAll('img')].map((i) => i.decode()))
        const blob = await domToBlob(el, { scale: Math.min(3, MAX_CANVAS / el.offsetHeight) })
        download(blob, `${profile.username || 'profile'}.png`)
      } catch {
        notify('PNG export failed. Try again in Chrome or with fewer posts.')
      }
      onDone()
    })()
  }, [onDone, profile.username])
  return (
    <div className="export-sheet" inert>
      <div className="ig" data-theme={theme} ref={ref}><Profile still /></div>
    </div>
  )
}

async function openProject([file]: File[]) {
  if (!file) return
  useStore.setState({ busy: 'Opening project' })
  try {
    const doc = await unpackProject(file)
    edit(() => doc)
    useStore.setState({ selectedId: null, feedId: null, reelId: null })
  } catch (err) {
    notify(
      err instanceof DOMException && err.name === 'QuotaExceededError'
        ? 'Browser storage is full: the project was not opened.'
        : 'This file is not a valid Hangwall project.',
    )
  }
  useStore.setState({ busy: null })
}

const closePanel = () => useStore.setState({ panelOpen: false })

/** Moves the focus in and out of the drawer, and closes it when the layout gets wide enough for both columns. */
function useDrawer(open: boolean) {
  const openRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const trigger = openRef.current
    closeRef.current?.focus()
    const wide = window.matchMedia('(min-width: 901px)')
    wide.addEventListener('change', closePanel)
    return () => {
      wide.removeEventListener('change', closePanel)
      trigger?.focus()
    }
  }, [open])
  return { openRef, closeRef }
}

const isFileDrag = (e: DragEvent) => !!e.dataTransfer?.types.includes('Files')

function useGlobalEvents() {
  const [dropping, setDropping] = useState(false)
  useEffect(() => {
    const ctrl = new AbortController()
    const on = <K extends keyof WindowEventMap>(type: K, fn: (e: WindowEventMap[K]) => void) =>
      window.addEventListener(type, fn, { signal: ctrl.signal })
    on('keydown', (e) => {
      if (e.key === 'Escape' && !e.defaultPrevented) {
        const { reelId, panelOpen } = useStore.getState()
        if (panelOpen) closePanel()
        else useStore.setState(reelId ? { reelId: null } : { feedId: null })
      }
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return
      const k = e.key.toLowerCase()
      if (k !== 'z' && k !== 'y') return
      e.preventDefault()
      if (k === 'y' || e.shiftKey) redo()
      else undo()
    })
    on('dragover', (e) => {
      if (!isFileDrag(e)) return
      e.preventDefault()
      setDropping(true)
    })
    on('dragleave', (e) => { if (!e.relatedTarget) setDropping(false) })
    on('drop', (e) => {
      if (!isFileDrag(e)) return
      e.preventDefault()
      setDropping(false)
      const files = [...e.dataTransfer!.files]
      const project = files.find((f) => /\.(hangwall|instagrid)$/i.test(f.name))
      if (project) void openProject([project])
      else if (!useStore.getState().busy) void addPosts(files)
    })
    return () => ctrl.abort()
  }, [])
  return dropping
}

/** Keeps the system bar around the installed app in line with the page, which follows the previewed theme on mobile. */
function useThemeColor() {
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (meta) meta.content = getComputedStyle(document.body).backgroundColor
  })
}

export function App() {
  const { ready, doc, past, future, tab, panelOpen, busy, notice } = useStore()
  const [exporting, setExporting] = useState(false)
  const dropping = useGlobalEvents()
  const { openRef, closeRef } = useDrawer(panelOpen)
  useEffect(() => void start(), [])
  useThemeColor()
  if (!ready) return null

  return (
    <div className="app">
      <main className="stage" inert={panelOpen}>
        <div className="stage-bar">
          <div className="segmented" role="group" aria-label="Preview theme">
            {(['light', 'dark'] as const).map((t) => (
              <button key={t} type="button" aria-pressed={doc.theme === t} onClick={() => edit((d) => (d.theme === t ? d : { ...d, theme: t }))}>
                {t === 'light' ? 'Light' : 'Dark'}
              </button>
            ))}
          </div>
          <img className="stage-logo" src="./favicon.svg" alt="Hangwall" width={32} height={32} />
          <p className="hint">Drag a post to move it, click to open it.</p>
          <button ref={openRef} type="button" className="btn primary drawer-only" aria-expanded={panelOpen} aria-controls="panel" onClick={() => useStore.setState({ panelOpen: true })}>Edit</button>
        </div>
        <Phone />
        <Credit />
      </main>

      {panelOpen && <div className="backdrop drawer-only" onClick={closePanel} />}
      <aside id="panel" className="panel" data-open={panelOpen}>
        <header className="panel-head">
          <h1 className="wordmark">hangwall</h1>
          <button type="button" className="btn icon" aria-label="Undo" title="Undo (Cmd+Z)" disabled={!past.length} onClick={undo}>↩</button>
          <button type="button" className="btn icon" aria-label="Redo" title="Redo (Cmd+Shift+Z)" disabled={!future.length} onClick={redo}>↪</button>
          <button type="button" className="btn primary" disabled={exporting} onClick={() => setExporting(true)}>{exporting ? 'Exporting…' : 'Export PNG'}</button>
        </header>
        <div className="panel-tabs">
          <div className="segmented" role="group" aria-label="Section to edit">
            <button type="button" aria-pressed={tab === 'profile'} onClick={() => useStore.setState({ tab: 'profile' })}>Profile</button>
            <button type="button" aria-pressed={tab === 'posts'} onClick={() => useStore.setState({ tab: 'posts' })}>Posts</button>
          </div>
          <button ref={closeRef} type="button" className="btn icon drawer-only" aria-label="Close panel" onClick={closePanel}>×</button>
        </div>
        <div className="panel-body">{tab === 'profile' ? <ProfileForm /> : <PostsPanel />}</div>
        <footer className="panel-foot">
          <button type="button" className="btn" onClick={() => download(packProject(doc), `${doc.profile.username || 'profile'}.hangwall`)}>Save project</button>
          <FileButton accept=".hangwall,.instagrid" onFiles={(f) => void openProject(f)}>Open project</FileButton>
          <button type="button" className="btn danger" onClick={() => { edit(emptyDoc); notify('Everything was cleared. Press Cmd+Z to undo.') }}>Clear all</button>
        </footer>
      </aside>

      {exporting && <ExportSheet onDone={() => setExporting(false)} />}
      {dropping && <div className="drop-overlay">Drop your files to add them to the grid</div>}
      <div className="toast" role="status">{busy ?? notice}</div>
    </div>
  )
}
