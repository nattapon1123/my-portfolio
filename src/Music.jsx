import { useEffect, useRef, useState } from 'react'
import { FaSpotify } from 'react-icons/fa'
import { FiExternalLink, FiMusic } from 'react-icons/fi'
import useProximityGlow from './useProximityGlow'

const SPOTIFY_PLAYLIST_URL = 'https://open.spotify.com/playlist/7mHJW9T8wFJAKe1Z7flPUx?si=Pbmb9WO0QPeiOHBevHTeoA'
const SPOTIFY_IFRAME_API = 'https://open.spotify.com/embed/iframe-api/v1'

const SPOTIFY_API_PROMISE_KEY = '__myPortfolioSpotifyIframeApiPromise'

function getPlaylistUri(shareUrl) {
  try {
    const url = new URL(shareUrl)
    if (url.hostname !== 'open.spotify.com') return ''
    const match = url.pathname.match(/^\/(?:embed\/)?playlist\/([A-Za-z0-9]+)\/?$/)
    return match ? `spotify:playlist:${match[1]}` : ''
  } catch {
    return ''
  }
}

function loadSpotifyIframeApi() {
  if (!window[SPOTIFY_API_PROMISE_KEY]) {
    window[SPOTIFY_API_PROMISE_KEY] = new Promise((resolve, reject) => {
      window.onSpotifyIframeApiReady = resolve
      const script = document.createElement('script')
      script.src = SPOTIFY_IFRAME_API
      script.async = true
      script.onerror = () => reject(new Error('Spotify Embed API failed to load'))
      document.body.appendChild(script)
    })
  }
  return window[SPOTIFY_API_PROMISE_KEY]
}

function AlbumArt() {
  return (
    <div className="album-art" role="img" aria-label="Four black ace cards">
      <span className="playing-card card-one"><b>A</b><i>♣</i></span>
      <span className="playing-card card-two"><b>A</b><i>♦</i></span>
      <span className="playing-card card-three"><b>A</b><i>♥</i></span>
      <span className="playing-card card-four"><b>A</b><i>♠</i></span>
    </div>
  )
}

export default function Music() {
  const [playing, setPlaying] = useState(false)
  const [embedError, setEmbedError] = useState('')
  const spotifyMount = useRef(null)
  const spotifyWrapper = useRef(null)
  const glowEvents = useProximityGlow('.music-glow-card')
  const playlistUri = getPlaylistUri(SPOTIFY_PLAYLIST_URL)
  const playlistLinkInvalid = Boolean(SPOTIFY_PLAYLIST_URL.trim()) && !playlistUri

  useEffect(() => {
    if (!playlistUri || !spotifyMount.current) return undefined

    let active = true
    let controller
    const mount = spotifyMount.current

    loadSpotifyIframeApi()
      .then((iframeApi) => {
        if (!active) return

        iframeApi.createController(
          mount,
          { uri: playlistUri, width: '100%', height: 420 },
          (embedController) => {
            if (!active) {
              embedController.destroy()
              return
            }

            controller = embedController
            embedController.addListener('ready', () => {
              const iframe = spotifyWrapper.current?.querySelector('iframe')
              if (iframe) {
                const url = new URL(iframe.src)
                if (url.searchParams.get('theme') !== '0') {
                  url.searchParams.set('theme', '0')
                  iframe.src = url.toString()
                }
              }
              setEmbedError('')
            })
            embedController.addListener('playback_update', (event) => {
              setPlaying(!event.data.isPaused)
            })
          },
        )
      })
      .catch(() => {
        if (active) setEmbedError('โหลด Spotify ไม่สำเร็จ ลองรีเฟรชหน้าเว็บอีกครั้ง')
      })

    return () => {
      active = false
      controller?.destroy()
    }
  }, [playlistUri])

  const playlistHref = playlistUri ? SPOTIFY_PLAYLIST_URL : 'https://open.spotify.com/'

  return (
    <section className="music-section" aria-labelledby="music-title">
      <div
        className="music music-glow-card"
        ref={glowEvents.ref}
        onPointerMove={glowEvents.onPointerMove}
        onPointerLeave={glowEvents.onPointerLeave}
      >
        <div className="music-text">
          <h2 id="music-title">
            <span className="music-title-white">A little music.</span>
            <span>A lot of ideas.</span>
          </h2>
          <p>
            เพลงที่เปิดคลอระหว่างสร้างสรรค์ไอเดียให้เป็นจริง
            <br className="music-copy-break" />
            แวะเข้ามาฟังเพลย์ลิสต์ที่ผมชอบได้เลย
          </p>
          <a className="spotify-link" href={playlistHref} target="_blank" rel="noreferrer">
            <FiMusic aria-hidden="true" />
            <span>Daily Rotation on Spotify</span>
            <FiExternalLink aria-hidden="true" />
          </a>
        </div>

        <div className="music-visual">
          <div className="vinyl" aria-hidden="true">
            <div className={playing ? 'vinyl-disc is-playing' : 'vinyl-disc'}>
              <div className="vinyl-label"><AlbumArt /></div>
              <span className="vinyl-hole" />
            </div>
            <div className="vinyl-sheen" />
            <div className="vinyl-rim" />
          </div>

          <div className="sp">
            <div className="spotify-embed-heading">
              <FaSpotify aria-hidden="true" />
              <span>YOUR SPOTIFY PLAYLIST</span>
            </div>
            {playlistUri ? (
              <>
                <div className="spotify-embed" ref={spotifyWrapper}>
                  <div ref={spotifyMount} />
                </div>
                {embedError && <p className="spotify-embed-error" role="status">{embedError}</p>}
              </>
            ) : (
              <div className="spotify-placeholder">
                <FaSpotify aria-hidden="true" />
                <strong>
                  {playlistLinkInvalid ? 'ลิงก์นี้ไม่ใช่ลิงก์เพลย์ลิสต์ Spotify' : 'เพลย์ลิสต์ Spotify ของคุณจะแสดงตรงนี้'}
                </strong>
                <span>
                  {playlistLinkInvalid
                    ? 'ใช้ลิงก์ Spotify ที่มีรูปแบบ open.spotify.com/playlist/...'
                    : 'นำลิงก์เพลย์ลิสต์มาใส่ที่ SPOTIFY_PLAYLIST_URL ใน Music.jsx'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
