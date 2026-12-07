import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export interface OfferData {
  title: string
  subtitle: string
  discountText: string
  code: string | null
  ctaLabel: string
  ctaHref: string
  endsAt: string | null
  imageUrl: string | null
  isActive: boolean
}

// Clearly marked local fallback: used until a public banners table/row is configured.
const LOCAL_OFFER_CONFIG: OfferData = {
  title: 'UP TO',
  subtitle: 'ON SELECT DIE-CAST & RC CARS',
  discountText: '20%',
  code: 'PITLANE20',
  ctaLabel: 'SHOP THE COLLECTION',
  ctaHref: '/shop',
  endsAt: null,
  imageUrl: null,
  isActive: true,
}

function withExpiry(offer: OfferData): OfferData {
  const end = offer.endsAt ? new Date(offer.endsAt).getTime() : null
  return { ...offer, isActive: offer.isActive && (end === null || (Number.isFinite(end) && end > Date.now())) }
}

export function useOffer() {
  const [offer, setOffer] = useState<OfferData>(() => withExpiry(LOCAL_OFFER_CONFIG))
  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase) return
      // This table is optional. A missing table intentionally falls back without breaking the homepage.
      const { data, error } = await supabase.from('banners')
        .select('title,subtitle,discount_text,promo_code,cta_label,cta_href,ends_at,image_url,is_active')
        .eq('key', 'home_offer').eq('is_active', true).maybeSingle()
      if (error || !data || !active) return
      setOffer(withExpiry({
        title: data.title ?? LOCAL_OFFER_CONFIG.title,
        subtitle: data.subtitle ?? LOCAL_OFFER_CONFIG.subtitle,
        discountText: data.discount_text ?? LOCAL_OFFER_CONFIG.discountText,
        code: data.promo_code ?? null,
        ctaLabel: data.cta_label ?? LOCAL_OFFER_CONFIG.ctaLabel,
        ctaHref: data.cta_href ?? LOCAL_OFFER_CONFIG.ctaHref,
        endsAt: data.ends_at ?? null,
        imageUrl: data.image_url ?? null,
        isActive: Boolean(data.is_active),
      }))
    }
    void load()
    return () => { active = false }
  }, [])
  return offer
}
