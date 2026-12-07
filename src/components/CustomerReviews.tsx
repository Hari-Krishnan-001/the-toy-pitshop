import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, Star } from 'lucide-react'
import { useReviews } from '../hooks/useReviews'

const ROWS = [5, 4, 3, 2, 1]
function dateLabel(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}
function Stars({ rating }: { rating: number }) {
  return <span className="pitlane-stars" aria-label={rating + ' out of 5 stars'}>{[1, 2, 3, 4, 5].map(value => <Star key={value} size={13} className="pitlane-star" fill={value <= rating ? 'currentColor' : 'none'} />)}</span>
}

export function CustomerReviews() {
  const data = useReviews()
  const sectionRef = useRef<HTMLElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [entered, setEntered] = useState(false)
  const [expanded, setExpanded] = useState<string[]>([])
  const [progress, setProgress] = useState(0)
  const [canScroll, setCanScroll] = useState(false)

  useEffect(() => {
    if (!sectionRef.current || entered) return
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setEntered(true)
        observer.disconnect()
      }
    }, { threshold: 0.12 })
    observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [entered])

  function updateScroll() {
    const node = scrollerRef.current
    if (!node) return
    const max = node.scrollWidth - node.clientWidth
    setCanScroll(max > 4)
    setProgress(max > 0 ? node.scrollLeft / max : 0)
  }
  function moveCarousel(direction: number) {
    const node = scrollerRef.current
    if (node) node.scrollBy({ left: direction * Math.max(280, node.clientWidth * 0.72), behavior: 'smooth' })
  }
  useEffect(() => {
    updateScroll()
    window.addEventListener('resize', updateScroll)
    return () => window.removeEventListener('resize', updateScroll)
  }, [data.reviews.length])

  return <section ref={sectionRef} className="home-reviews pitlane-reviews" aria-labelledby="customer-reviews-title">
    <div className="section-heading pitlane-reviews-heading">
      <h2 id="customer-reviews-title" className="pitlane-section-title">CUSTOMER REVIEWS</h2>
      <a className="text-link" href="/reviews">VIEW ALL <ArrowUpRight size={15} /></a>
    </div>
    {data.loading ? <div className="pitlane-review-layout"><div className="pitlane-summary-skeleton" /><div className="pitlane-review-skeletons"><span /><span /><span /><span /></div></div>
      : data.error ? <div className="empty-state pitlane-empty"><p>Reviews are temporarily unavailable.</p><small>Please check back in a little while.</small></div>
      : data.count === 0 ? <div className="empty-state pitlane-empty"><p>No reviews yet.</p><small>Be the first to share your thoughts after your order.</small><a className="button button-ghost" href="/login">SIGN IN TO WRITE A REVIEW <ArrowUpRight size={14} /></a></div>
      : <div className="pitlane-review-layout">
        <aside className={'pitlane-rating-summary ' + (entered ? 'is-visible' : '')}>
          <span className="pitlane-summary-label">COLLECTOR FEEDBACK</span>
          <strong className="pitlane-average">{data.average.toFixed(1)}</strong>
          <Stars rating={Math.round(data.average)} />
          <span className="pitlane-review-count">Based on {data.count} {data.count === 1 ? 'review' : 'reviews'}</span>
          <div className="pitlane-distribution">{ROWS.map(star => {
            const percent = data.count ? data.distribution[star] / data.count : 0
            return <div className="pitlane-distribution-row" key={star}><span>{star} <Star size={10} fill="currentColor" /></span><i><b className={entered ? 'is-filled' : ''} style={{ '--rating-fill': percent } as CSSProperties} /></i><small>{Math.round(percent * 100)}%</small></div>
          })}</div>
        </aside>
        <div className="pitlane-review-main">
          <div className="pitlane-carousel-controls"><span>REAL WORDS FROM THE GARAGE</span><div><button type="button" onClick={() => moveCarousel(-1)} aria-label="Previous reviews" disabled={!canScroll}><ChevronLeft /></button><button type="button" onClick={() => moveCarousel(1)} aria-label="Next reviews" disabled={!canScroll}><ChevronRight /></button></div></div>
          <div className="pitlane-review-scroller" ref={scrollerRef} onScroll={updateScroll}>
            {data.reviews.map((review, index) => {
              const isExpanded = expanded.includes(review.id)
              return <article className={'pitlane-review-card ' + (entered ? 'is-visible' : '')} style={{ transitionDelay: entered ? (index * 80) + 'ms' : '0ms' }} key={review.id}>
                <span className="pitlane-quote" aria-hidden="true">“</span>
                <div className="pitlane-review-person"><span className="pitlane-avatar">{review.name.charAt(0).toUpperCase()}</span><div><b>{review.name}</b>{review.verifiedBuyer && <small className="pitlane-verified">VERIFIED BUYER</small>}</div><time dateTime={review.createdAt}>{dateLabel(review.createdAt)}</time></div>
                <Stars rating={review.rating} />
                <blockquote className={isExpanded ? 'is-expanded' : ''}>{review.review}</blockquote>
                {review.review.length > 170 && <button className="pitlane-read-more" type="button" onClick={() => setExpanded(old => isExpanded ? old.filter(id => id !== review.id) : [...old, review.id])}>{isExpanded ? 'READ LESS' : 'READ MORE'}</button>}
                {review.productName && review.productSlug && <a className="pitlane-product-chip" href={'/product/' + review.productSlug}>{review.productName}<ArrowUpRight size={11} /></a>}
              </article>
            })}
          </div>
          <div className="pitlane-carousel-progress" aria-hidden="true"><span style={{ transform: 'scaleX(' + progress + ')' }} /></div>
        </div>
      </div>}
  </section>
}
