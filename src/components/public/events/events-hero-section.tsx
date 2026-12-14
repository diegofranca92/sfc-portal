import { getBannersByPlacement } from '@/lib/data/homepage-banners'

import { HeroCarousel } from '@/components/public/home/hero-carousel'

export async function EventsHeroSection() {
  const banners = await getBannersByPlacement('events')

  return <HeroCarousel banners={banners} autoplay={true} />
}
