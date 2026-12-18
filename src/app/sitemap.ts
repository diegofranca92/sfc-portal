import type { MetadataRoute } from 'next'

const SITE_URL = 'https://www.sfcminhajoia.com.br'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      changeFrequency: 'monthly',
      priority: 1
    },
    {
      url: `${SITE_URL}/turismo`,
      changeFrequency: 'monthly',
      priority: 0.9
    },
    {
      url: `${SITE_URL}/cultura`,
      changeFrequency: 'monthly',
      priority: 0.9
    },
    {
      url: `${SITE_URL}/eventos`,
      changeFrequency: 'weekly',
      priority: 0.9
    },
    {
      url: `${SITE_URL}/historia`,
      changeFrequency: 'monthly',
      priority: 0.8
    },
    {
      url: `${SITE_URL}/privacidade`,
      changeFrequency: 'yearly',
      priority: 0.3
    }
  ]
}
