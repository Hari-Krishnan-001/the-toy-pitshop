import { useMemo } from 'react'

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

// Local configuration is used until a public banners table is created.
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

export function useOffer() {
  return useMemo(() => {
    const end = LOCAL_OFFER_CONFIG.endsAt ? new Date(LOCAL_OFFER_CONFIG.endsAt).getTime() : null
    return {
      ...LOCAL_OFFER_CONFIG,
      isActive: LOCAL_OFFER_CONFIG.isActive && (end === null || (Number.isFinite(end) && end > Date.now())),
    }
  }, [])
}
