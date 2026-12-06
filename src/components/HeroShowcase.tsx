import { useRef } from 'react'
import { ArrowRight } from 'lucide-react'

const fuelYour = 'FUEL YOUR'
const collection = 'COLLECTION'

function LetterReveal({ text, className = '' }: { text: string; className?: string }) {
  return <span className={className} aria-hidden="true">
    {Array.from(text).map((letter, index) => (
      <span className="hero-letter-mask" key={index} style={{ '--letter-index': index } as React.CSSProperties}>
        <span className="hero-letter">{letter === ' ' ? '\u00a0' : letter}</span>
      </span>
    ))}
  </span>
}

function MagneticButton({ href, children, variant }: { href: string; children: string; variant: 'primary' | 'ghost' }) {
  const buttonRef = useRef<HTMLAnchorElement>(null)

  function handlePointerMove(event: React.PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== 'mouse' || !window.matchMedia('(min-width: 761px) and (hover: hover)').matches) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left - rect.width / 2) / rect.width
    const y = (event.clientY - rect.top - rect.height / 2) / rect.height
    event.currentTarget.style.setProperty('--magnet-x', `${x * 14}px`)
    event.currentTarget.style.setProperty('--magnet-y', `${y * 14}px`)
  }

  function resetPointer() {
    buttonRef.current?.style.setProperty('--magnet-x', '0px')
    buttonRef.current?.style.setProperty('--magnet-y', '0px')
  }

  return <a
    ref={buttonRef}
    className={`button button-${variant} hero-launch-button`}
    href={href}
    onPointerMove={handlePointerMove}
    onPointerLeave={resetPointer}
  >
    <span>{children}</span>
    <ArrowRight size={16} aria-hidden="true" />
  </a>
}

export function HeroShowcase() {
  const heroRef = useRef<HTMLElement>(null)

  function handleHeroPointerMove(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse' || !window.matchMedia('(min-width: 761px) and (hover: hover)').matches) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    event.currentTarget.style.setProperty('--car-parallax-x', `${-x * 8}px`)
    event.currentTarget.style.setProperty('--car-parallax-y', `${-y * 5}px`)
    event.currentTarget.style.setProperty('--copy-parallax-x', `${x * 4}px`)
    event.currentTarget.style.setProperty('--copy-parallax-y', `${y * 3}px`)
  }

  function resetHeroPointer() {
    const hero = heroRef.current
    if (!hero) return
    hero.style.setProperty('--car-parallax-x', '0px')
    hero.style.setProperty('--car-parallax-y', '0px')
    hero.style.setProperty('--copy-parallax-x', '0px')
    hero.style.setProperty('--copy-parallax-y', '0px')
  }

  return <section
    ref={heroRef}
    className="hero hero-showcase hero-launch"
    onPointerMove={handleHeroPointerMove}
    onPointerLeave={resetHeroPointer}
  >
    <video className="hero-video hero-launch-video" autoPlay muted loop playsInline preload="metadata" aria-label="The Toy Pitshop homepage automotive showcase">
      <source src="/assets/Homepage%20video.mp4" type="video/mp4" />
    </video>
    <div className="hero-video-shade hero-launch-shade" />
    <div className="hero-showcase-copy hero-launch-copy">
      <span className="hero-launch-speed-lines" aria-hidden="true" />
      <span className="hero-kicker hero-launch-eyebrow" aria-label="DIE-CAST · RC CARS · COLLECTIBLES">
        <span>DIE-CAST</span><i aria-hidden="true">·</i><span>RC CARS</span><i aria-hidden="true">·</i><span>COLLECTIBLES</span>
      </span>
      <h1 className="hero-launch-title" aria-label="FUEL YOUR COLLECTION">
        <span className="hero-launch-fuel"><LetterReveal text={fuelYour} /></span>
        <span className="hero-launch-collection" data-text={collection} aria-hidden="true">{collection}</span>
      </h1>
      <p className="hero-launch-description" aria-label="Premium die-cast models and high-performance RC cars for collectors, enthusiasts and racers.">
        {['Premium', 'die-cast', 'models', 'and', 'high-performance', 'RC', 'cars', 'for', 'collectors,', 'enthusiasts', 'and', 'racers.'].map((word, index) => (
          <span className="hero-launch-word" key={index} style={{ '--word-index': index } as React.CSSProperties}>{word}</span>
        ))}
      </p>
      <div className="hero-actions hero-launch-actions">
        <MagneticButton href="/category/die-cast" variant="primary">SHOP DIE-CAST</MagneticButton>
        <MagneticButton href="/category/rc-cars" variant="ghost">SHOP RC CARS</MagneticButton>
      </div>
    </div>
    <div className="hero-video-caption"><span>THE TOY PITSHOP</span><span>BUILT FOR THE LOVE OF MACHINES</span></div>
  </section>
}
