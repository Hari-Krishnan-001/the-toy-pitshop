import { useEffect, useState } from 'react'

function shouldSkipVideo() {
  if (typeof window === 'undefined') return true
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  return reducedMotion || Boolean(connection?.saveData)
}

export function AuthVideoBackground() {
  const [playVideo, setPlayVideo] = useState(false)

  useEffect(() => {
    setPlayVideo(!shouldSkipVideo())
  }, [])

  return (
    <div className="auth-video-layer" aria-hidden="true">
      <div className="auth-video-poster" />
      {playVideo && (
        <video
          className="auth-video"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/og-image.svg"
        >
          <source src="/assets/Login-signup-video.mp4" type="video/mp4" />
        </video>
      )}
      <div className="auth-video-shade" />
    </div>
  )
}
