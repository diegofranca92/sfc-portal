
import type { CulturalGroupPortalSource } from "@/types/portal-view";

export const CULTURAL_GROUPS: CulturalGroupPortalSource[] = [
  {
    id: "capoeira",
    title: "Capoeira",
    slug: "capoeira",

    category: "capoeira",

    excerpt:
      "Uma expressão afro-brasileira que reúne movimento, musicalidade, memória e transmissão de saberes.",

    description:
      "A capoeira articula corpo, música, ancestralidade e convivência. Sua presença no Recôncavo Baiano integra um patrimônio cultural vivo, construído e transmitido por mestres, praticantes e comunidades.",

    status: "published",
    featured: false,
    featuredOrder: 0,

    coverImage: {
      url: "/images/culture/capoeira.jpg",
      alt: "Manifestação de capoeira",
    },

    gallery: [
      {
        url: "/images/culture/capoeira.jpg",
        alt: "Manifestação de capoeira",
      },
    ],

    presentation: {
      categoryLabel: "Manifestação cultural",
      location: "São Francisco do Conde, Bahia",
      visitingInformation:
        "Para conhecer rodas, grupos e atividades locais, consulte a programação cultural e as informações das organizações responsáveis.",
    },
  },
  {
    id: "samba-de-roda",
    title: "Samba de roda",
    slug: "samba-de-roda",

    category: "samba",

    excerpt:
      "Música, dança e participação coletiva em uma expressão profundamente ligada à cultura do Recôncavo.",

    description:
      "O samba de roda é uma manifestação cultural de grande importância para a identidade do Recôncavo Baiano. Sua expressão reúne canto, instrumentos, dança e transmissão de conhecimentos entre gerações.",

    status: "published",
    featured: false,
    featuredOrder: 0,

    coverImage: {
      url: "/images/culture/samba-de-roda.jpg",
      alt: "Apresentação de samba de roda",
    },

    gallery: [
      {
        url: "/images/culture/samba-de-roda.jpg",
        alt: "Apresentação de samba de roda",
      },
    ],

    presentation: {
      categoryLabel: "Tradição popular",
      location: "São Francisco do Conde, Bahia",
      visitingInformation:
        "Consulte a agenda cultural para identificar apresentações e atividades locais confirmadas.",
    },
  },
  {
    id: "charangas",
    title: "Charangas",
    slug: "charangas",

    category: "charanga",

    excerpt:
      "A música e a ocupação dos espaços públicos como parte das expressões coletivas do território.",

    description:
      "As charangas fazem parte do universo das manifestações musicais populares da região. Este espaço será dedicado à documentação de sua história, de seus participantes e de suas expressões em São Francisco do Conde.",

    status: "published",
    featured: false,
    featuredOrder: 0,

    coverImage: {
      url: "/images/culture/charangas.jpg",
      alt: "Manifestação musical de charanga",
    },

    gallery: [
      {
        url: "/images/culture/charangas.jpg",
        alt: "Manifestação musical de charanga",
      },
    ],

    presentation: {
      categoryLabel: "Manifestação popular",
      location: "São Francisco do Conde, Bahia",
      visitingInformation:
        "A programação e a presença de grupos locais devem ser confirmadas antes da divulgação de apresentações.",
    },
  },
];
