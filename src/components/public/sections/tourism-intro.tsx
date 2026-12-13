import { getBannersByPlacement } from '@/lib/data/homepage-banners'

import { PageIntro } from './page-intro'
import { PlacementBanner } from './placement-banner'

export async function TourismIntro() {
  const banners = await getBannersByPlacement('tourism')

  if (banners.length === 0) {
    return (
      <PageIntro
        eyebrow='Descubra São Francisco do Conde'
        title='Um território de experiências e descobertas.'
        description='Conheça nossas paisagens, ilhas, lugares históricos e outros atrativos que revelam a diversidade do Recôncavo Baiano.'
        image='/images/home/sfc-hero.jpg'
        breadcrumb={[
          {
            label: 'Turismo',
            href: '/turismo'
          }
        ]}
      />
    )
  }

  return (
    <PlacementBanner
      banners={banners}
      autoplay={banners.length > 1}
      sectionLabel='Turismo'
      contentId='conteudo'
    />
  )
}
