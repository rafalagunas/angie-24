import { useEffect, useRef, useState } from 'react'
import mediaManifest from './mediaManifest.json'

const START_DATE = new Date('2021-09-15T00:00:00')
const BIRTHDAY_AUDIO = '/audio/artisgg_blink-182-first-date.mp3'
const IMAGES = mediaManifest.images ?? []
const VIDEOS = mediaManifest.videos ?? []
const LOVE_MESSAGES = [
  'Te amo',
  'Me encantas',
  'Contigo todo se ve mejor',
  'Eres mi lugar favorito',
  'Qué bonito es estar contigo',
  'Siempre tú',
  'Eres mi paz',
  'Me haces feliz',
]

function filenameFromPath(path) {
  return path.split('/').pop()?.replace(/\.[^.]+$/, '') ?? 'recuerdo'
}

function hashRotation(value) {
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index)
    hash |= 0
  }
  return (hash % 11) - 5
}

function getTimeTogether() {
  const now = new Date()
  const totalDays = Math.max(
    0,
    Math.floor((now.getTime() - START_DATE.getTime()) / 86400000),
  )
  const years = now.getFullYear() - START_DATE.getFullYear()
  const hasNotReachedAnniversary =
    now.getMonth() < START_DATE.getMonth() ||
    (now.getMonth() === START_DATE.getMonth() &&
      now.getDate() < START_DATE.getDate())

  const safeYears = hasNotReachedAnniversary ? years - 1 : years
  const anchorYear = START_DATE.getFullYear() + Math.max(0, safeYears)
  const anchorDate = new Date(
    anchorYear,
    START_DATE.getMonth(),
    START_DATE.getDate(),
  )
  let months = (now.getMonth() - anchorDate.getMonth() + 12) % 12
  if (now.getDate() < START_DATE.getDate()) {
    months = (months + 11) % 12
  }

  return {
    years: Math.max(0, safeYears),
    months,
    days: totalDays,
  }
}

function App() {
  const images = IMAGES
  const videos = VIDEOS
  const heroMedia = videos[0] ?? images[0]
  const [entered, setEntered] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(0.35)
  const [timeTogether, setTimeTogether] = useState(() => getTimeTogether())
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [activeVideo, setActiveVideo] = useState(videos[0] ?? null)
  const audioRef = useRef(null)
  const videoRefs = useRef({})

  useEffect(() => {
    const timerId = setInterval(() => setTimeTogether(getTimeTogether()), 60000)
    return () => clearInterval(timerId)
  }, [])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume
    }
  }, [volume])

  useEffect(() => {
    if (!entered || videos.length === 0) {
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const element = entry.target
          const path = element.dataset.path
          if (!path) {
            return
          }

          if (entry.isIntersecting && entry.intersectionRatio > 0.65) {
            setActiveVideo(path)
            Object.entries(videoRefs.current).forEach(([key, video]) => {
              if (!video) {
                return
              }
              if (key === path) {
                video.muted = true
                video.play().catch(() => {})
              } else {
                video.pause()
              }
            })
          }
        })
      },
      { threshold: [0.45, 0.65, 0.85] },
    )

    Object.values(videoRefs.current).forEach((videoElement) => {
      if (videoElement) {
        observer.observe(videoElement)
      }
    })

    return () => observer.disconnect()
  }, [entered, videos])

  useEffect(() => {
    const onEscape = (event) => {
      if (event.key === 'Escape') {
        setLightboxIndex(null)
      }
    }
    window.addEventListener('keydown', onEscape)
    return () => window.removeEventListener('keydown', onEscape)
  }, [])

  const filmstrip = images.slice(0, 14)
  const polaroids = images.slice(8, 26)
  const featuredVideo = activeVideo ?? videos[0]

  const openExperience = async () => {
    if (!audioRef.current) {
      setEntered(true)
      return
    }

    audioRef.current.volume = volume
    try {
      await audioRef.current.play()
      setIsPlaying(true)
    } catch {
      setIsPlaying(false)
    }
    setEntered(true)
  }

  const toggleMusic = async () => {
    if (!audioRef.current) {
      return
    }
    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
      return
    }
    try {
      await audioRef.current.play()
      setIsPlaying(true)
    } catch {
      setIsPlaying(false)
    }
  }

  const showPrevious = () => {
    setLightboxIndex((current) => {
      if (current === null) {
        return null
      }
      return current === 0 ? images.length - 1 : current - 1
    })
  }

  const showNext = () => {
    setLightboxIndex((current) => {
      if (current === null) {
        return null
      }
      return current === images.length - 1 ? 0 : current + 1
    })
  }

  return (
    <main className="page-shell">
      <audio ref={audioRef} src={BIRTHDAY_AUDIO} loop preload="none" />

      {!entered ? (
        <section className="intro-gate">
          {heroMedia?.toLowerCase().endsWith('.mov') ? (
            <video
              className="intro-media"
              src={heroMedia}
              autoPlay
              muted
              loop
              playsInline
            />
          ) : (
            <img
              className="intro-media"
              src={heroMedia}
              alt="Recuerdo especial de Angie"
            />
          )}
          <div className="intro-overlay">
            <p className="eyebrow">15 de septiembre de 2021</p>
            <h1>Felices 24, Angie</h1>
            <p className="intro-copy">
              Casi 5 años juntos y cada recuerdo se siente nuevo contigo.
            </p>
            <button type="button" className="enter-button" onClick={openExperience}>
              Entrar a nuestra historia
            </button>
          </div>
        </section>
      ) : null}

      <section className="hero-section" aria-hidden={!entered}>
        <div className="hero-copy">
          <p className="eyebrow">Cumple #24</p>
          <h2>Mi amor, hoy celebramos tu vida</h2>
          <p>
            Esta página guarda nuestros momentos favoritos: fotos, videos y una
            canción para acompañar el día.
          </p>
        </div>
        <div className="together-card">
          <p>Desde el 15/09/2021</p>
          <strong>{timeTogether.days} días</strong>
          <span>
            {timeTogether.years} años y {timeTogether.months} meses compartiendo
            amor
          </span>
        </div>
      </section>

      <section className="filmstrip-section">
        <header>
          <p className="eyebrow">Carrete de recuerdos</p>
          <h3>Nuestro viaje en una tira de película</h3>
        </header>
        <div className="filmstrip-track">
          {filmstrip.map((image, index) => (
            <button
              type="button"
              key={image}
              className="film-frame"
              onClick={() => setLightboxIndex(index)}
            >
              <img
                src={image}
                loading="lazy"
                alt={`Recuerdo ${index + 1} con Angie`}
              />
            </button>
          ))}
        </div>
      </section>

      <section className="polaroid-section">
        <header>
          <p className="eyebrow">Momentos espontáneos</p>
          <h3>Un montón de memorias bonitas</h3>
        </header>
        <div className="polaroid-grid">
          {polaroids.map((image, index) => (
            <button
              type="button"
              key={image}
              className="polaroid-card"
              style={{ '--rotation': `${hashRotation(image)}deg` }}
              onClick={() => setLightboxIndex(index + 8)}
            >
              <img
                src={image}
                loading="lazy"
                alt={`Foto espontánea ${index + 1}`}
              />
              <span>{LOVE_MESSAGES[index % LOVE_MESSAGES.length]}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="videos-section">
        <header>
          <p className="eyebrow">Videos que dan vida</p>
          <h3>Un mural en movimiento</h3>
        </header>
        <div className="video-bento">
          {featuredVideo ? (
            <article className="featured-video">
              <video src={featuredVideo} controls playsInline preload="metadata" />
              <p>
                Video destacado: {filenameFromPath(featuredVideo).replaceAll('-', ' ')}
              </p>
            </article>
          ) : null}
          <div className="video-grid">
            {videos.map((video) => (
              <article key={video} className="video-tile">
                <video
                  ref={(node) => {
                    videoRefs.current[video] = node
                  }}
                  data-path={video}
                  src={video}
                  loop
                  muted
                  playsInline
                  controls
                  preload="metadata"
                  onMouseEnter={() => setActiveVideo(video)}
                />
              </article>
            ))}
          </div>
        </div>
      </section>

      {entered ? (
        <div className="music-player" role="group" aria-label="Controles de audio">
          <button type="button" onClick={toggleMusic}>
            {isPlaying ? 'Pausar música' : 'Reproducir música'}
          </button>
          <label htmlFor="volume-control">Volumen</label>
          <input
            id="volume-control"
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
          />
        </div>
      ) : null}

      {lightboxIndex !== null ? (
        <div className="lightbox" role="dialog" aria-modal="true">
          <button
            type="button"
            className="lightbox-close"
            onClick={() => setLightboxIndex(null)}
          >
            Cerrar
          </button>
          <button type="button" className="lightbox-nav prev" onClick={showPrevious}>
            ‹
          </button>
          <img src={images[lightboxIndex]} alt="Recuerdo ampliado de Angie" />
          <button type="button" className="lightbox-nav next" onClick={showNext}>
            ›
          </button>
        </div>
      ) : null}
    </main>
  )
}

export default App
