export const SITE_CONFIG = {
  name: 'SFC — Minha Joia',
  shortName: 'SFC',
  description:
    'Turismo, cultura, história e experiências em São Francisco do Conde.',
  location: 'São Francisco do Conde, Bahia, Brasil',
  language: 'pt-BR'
}

export const PUBLIC_NAVIGATION = [
  {
    label: 'Início',
    href: '/'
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
  },
  {
    label: 'Guia do Morador',
    href: '/guia-do-morador'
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
    label: 'Guia do Morador',
    href: '/admin/guia-do-morador',
    icon: 'compass'
  },
  {
    label: 'Configurações',
    href: '/admin/configuracoes',
    icon: 'settings'
  }
] as const
