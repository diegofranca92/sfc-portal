
export const SITE_CONFIG = {
  name: 'SFC — Minha Joia',
  shortName: 'SFC',
  description:
    'Turismo, cultura, história, informação e serviços úteis em São Francisco do Conde.',
  location: 'São Francisco do Conde, Bahia, Brasil',
  language: 'pt-BR'
}

export const PUBLIC_NAVIGATION = [
  {
    label: 'Início',
    href: '/'
  },
  {
    label: 'Guia do Morador',
    href: '/guia-do-morador',
    featured: true
  },
  {
    label: 'Blog',
    href: '/blog',
    featured: true
  },
  {
    label: 'Turismo',
    href: '/turismo'
  },
  {
    label: 'Cultura',
    href: '/cultura'
  },
  {
    label: 'Eventos',
    href: '/eventos'
  },
  {
    label: 'História',
    href: '/historia'
  },
  {
    label: 'Sobre',
    href: '/sobre'
  }
]

export const ADMIN_NAVIGATION = [
  {
    label: 'Dashboard',
    href: '/admin',
    icon: 'layout-dashboard'
  },
  {
    label: 'Banners',
    href: '/admin/banners',
    icon: 'images'
  },
  {
    label: 'Pontos turísticos',
    href: '/admin/atrativos',
    icon: 'map-pin'
  },
  {
    label: 'Grupos culturais',
    href: '/admin/cultura',
    icon: 'users'
  },
  {
    label: 'Eventos',
    href: '/admin/eventos',
    icon: 'calendar-days'
  },
  {
    label: 'Artigos',
    href: '/admin/blog',
    icon: 'newspaper'
  },
  {
    label: 'Guia do Morador',
    href: '/admin/guia-do-morador',
    icon: 'compass'
  },
  {
    label: 'História e patrimônio',
    href: '/admin/historia',
    icon: 'landmark'
  },
  {
    label: 'Galeria',
    href: '/admin/galeria',
    icon: 'image'
  },
  {
    label: 'Configurações',
    href: '/admin/configuracoes',
    icon: 'settings'
  }
] as const
