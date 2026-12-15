import { isReel } from '../lib/model'
import { useStore } from '../lib/store'
import { Feed, Reel } from './Feed'
import * as I from './icons'
import { Avatar } from './Picture'
import { Profile } from './Profile'

export function Phone() {
  const { doc, feedId, reelId } = useStore()
  // Looked up every time: the open post may vanish (deletion, undo).
  const feedPost = doc.posts.find((p) => p.id === feedId)
  const reel = doc.posts.find((p) => p.id === reelId && isReel(p))
  return (
    <div className="phone">
      <div className="ig" data-theme={reel ? 'dark' : doc.theme}>
        <div className="statusbar"><span>9:41</span><div className="island" /><I.Status /></div>
        <div className="viewport">
          <section className="screen" inert={!!(feedPost || reel)}><div className="scroll"><Profile /></div></section>
          {feedPost && <Feed id={feedPost.id} />}
          {reel && <Reel key={reel.id} post={reel} />}
        </div>
        <nav className="navbar" aria-hidden>
          <I.Home /><I.ReelTab /><I.Send /><I.Search /><div className="me"><Avatar size={24} /></div>
          <div className="home-indicator" />
        </nav>
      </div>
    </div>
  )
}
