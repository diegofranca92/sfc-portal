import { connection } from 'next/server'

import { adminDb } from '@/lib/firebase/firebase-admin'
import { getActiveBanners } from './banners'

import type { BannerPlacement } from '@/types/banner'
import type { PortalBannerSource } from '@/types/banner-view'

interface FirestoreBanner extends PortalBannerSource {
  placement?: BannerPlacement
}

function isBannerActive(
  banner: FirestoreBanner,
  placement: BannerPlacement,
  now: number
): boolean {
  if (!banner.enabled) {
    return false
  }

  // Documentos antigos sem placement continuam sendo considerados
  // banners da Home.
  const bannerPlacement = banner.placement ?? 'home'

  if (bannerPlacement !== placement) {
    return false
  }

  const startsAt = banner.startsAt ? new Date(banner.startsAt).getTime() : null

  const endsAt = banner.endsAt ? new Date(banner.endsAt).getTime() : null

  if (startsAt !== null && !Number.isNaN(startsAt) && startsAt > now) {
    return false
  }

  if (endsAt !== null && !Number.isNaN(endsAt) && endsAt <= now) {
    return false
  }

  return true
}

export async function getBannersByPlacement(
  placement: BannerPlacement
): Promise<PortalBannerSource[]> {
  await connection()

  const snapshot = await adminDb.collection('banners').get()

  // Mantém o conteúdo estático anterior da Home caso ainda não exista
  // nenhum documento cadastrado no Firestore.
  if (snapshot.empty) {
    if (placement === 'home') {
      return getActiveBanners()
    }

    return []
  }

  const now = Date.now()

  return snapshot.docs
    .map(document => {
      const data = document.data() as FirestoreBanner

      return {
        ...data,
        id: document.id,
        placement: data.placement ?? 'home'
      }
    })
    .filter(banner => isBannerActive(banner, placement, now))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
}

export async function getHomepageBanners(): Promise<PortalBannerSource[]> {
  return getBannersByPlacement('home')
}

export async function getHomepageAutoplay(): Promise<boolean> {
  await connection()

  const snapshot = await adminDb.collection('settings').doc('homepage').get()

  const data = snapshot.data()

  return typeof data?.autoplay === 'boolean' ? data.autoplay : true
}
