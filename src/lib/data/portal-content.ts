export type PortalContentCategory =
  | "natureza"
  | "patrimonio"
  | "historia"
  | "manifestacoes"
  | "grupos"
  | "tradicoes";

export interface PortalGalleryImage {
  src: string;
  alt: string;
  caption?: string;
  credit?: string;
}

export interface PortalContent {
  id: string;
  title: string;
  slug: string;
  category: PortalContentCategory;
  categoryLabel: string;
  excerpt: string;
  description: string;
  coverImage: string;
  gallery: PortalGalleryImage[];
  location?: string;
  address?: string;
  visitingInformation?: string;
  howToGetThere?: string;
  featured?: boolean;
  published: boolean;
  relatedSlugs?: string[];
}

export const TOURISM_CONTENT: PortalContent[] = [
  {
    id: "ilha-cajaiba",
    title: "Ilha de Cajaíba",
    slug: "ilha-de-cajaiba",
    category: "natureza",
    categoryLabel: "Natureza e patrimônio",
    excerpt:
      "Uma paisagem insular que integra a riqueza natural e a memória histórica da Baía de Todos-os-Santos.",
    description:
      "A Ilha de Cajaíba faz parte do conjunto de paisagens insulares associadas ao território de São Francisco do Conde. Sua presença ajuda a compreender a relação entre o município, a Baía de Todos-os-Santos e a história da região.",
    coverImage: "/images/attractions/ilha-cajaiba.jpg",
    gallery: [
      {
        src: "/images/attractions/ilha-cajaiba.jpg",
        alt: "Paisagem da Ilha de Cajaíba",
      },
    ],
    location: "São Francisco do Conde, Bahia",
    visitingInformation:
      "As condições de visitação, acesso e eventuais restrições devem ser confirmadas com fontes locais antes do planejamento da visita.",
    howToGetThere:
      "Consulte previamente as opções locais de acesso e transporte náutico. Não presuma disponibilidade de embarcações ou autorização de visita.",
    featured: true,
    published: true,
    relatedSlugs: ["ilha-das-fontes", "monte-reconcavo"],
  },
  {
    id: "ilha-das-fontes",
    title: "Ilha das Fontes",
    slug: "ilha-das-fontes",
    category: "natureza",
    categoryLabel: "Natureza e paisagem",
    excerpt:
      "Um território insular que convida a conhecer as paisagens e os modos de vida da região.",
    description:
      "A Ilha das Fontes integra o conjunto de ilhas e paisagens que compõem o território de São Francisco do Conde. É uma referência importante para apresentar a dimensão insular e ambiental do município.",
    coverImage: "/images/attractions/ilha-das-fontes.jpg",
    gallery: [
      {
        src: "/images/attractions/ilha-das-fontes.jpg",
        alt: "Paisagem da Ilha das Fontes",
      },
    ],
    location: "São Francisco do Conde, Bahia",
    visitingInformation:
      "Consulte informações locais atualizadas sobre acesso, condições de visitação e eventuais restrições.",
    howToGetThere:
      "As opções de deslocamento devem ser verificadas com operadores e moradores locais.",
    published: true,
    relatedSlugs: ["ilha-cajaiba", "monte-reconcavo"],
  },
  {
    id: "monte-reconcavo",
    title: "Monte Recôncavo",
    slug: "monte-reconcavo",
    category: "historia",
    categoryLabel: "História e identidade",
    excerpt:
      "Um lugar de importância histórica e cultural na formação do território franciscano.",
    description:
      "Monte Recôncavo é uma referência territorial e histórica de São Francisco do Conde. Conhecer sua trajetória permite ampliar a compreensão sobre a formação social e cultural do município.",
    coverImage: "/images/attractions/monte-reconcavo.jpg",
    gallery: [
      {
        src: "/images/attractions/monte-reconcavo.jpg",
        alt: "Paisagem de Monte Recôncavo",
      },
    ],
    location: "São Francisco do Conde, Bahia",
    visitingInformation:
      "Consulte previamente as condições de acesso e os locais que podem ser visitados.",
    howToGetThere:
      "Verifique as condições de deslocamento e orientações locais antes da visita.",
    published: true,
    relatedSlugs: ["ilha-cajaiba", "ilha-das-fontes"],
  },
];

export const CULTURE_CONTENT: PortalContent[] = [
  {
    id: "capoeira",
    title: "Capoeira",
    slug: "capoeira",
    category: "manifestacoes",
    categoryLabel: "Manifestação cultural",
    excerpt:
      "Uma expressão afro-brasileira que reúne movimento, musicalidade, memória e transmissão de saberes.",
    description:
      "A capoeira articula corpo, música, ancestralidade e convivência. Sua presença no Recôncavo Baiano integra um patrimônio cultural vivo, construído e transmitido por mestres, praticantes e comunidades.",
    coverImage: "/images/culture/capoeira.jpg",
    gallery: [
      {
        src: "/images/culture/capoeira.jpg",
        alt: "Manifestação de capoeira",
      },
    ],
    location: "São Francisco do Conde, Bahia",
    visitingInformation:
      "Para conhecer rodas, grupos e atividades locais, consulte a programação cultural e as informações das organizações responsáveis.",
    published: true,
  },
  {
    id: "samba-de-roda",
    title: "Samba de roda",
    slug: "samba-de-roda",
    category: "tradicoes",
    categoryLabel: "Tradição popular",
    excerpt:
      "Música, dança e participação coletiva em uma expressão profundamente ligada à cultura do Recôncavo.",
    description:
      "O samba de roda é uma manifestação cultural de grande importância para a identidade do Recôncavo Baiano. Sua expressão reúne canto, instrumentos, dança e transmissão de conhecimentos entre gerações.",
    coverImage: "/images/culture/samba-de-roda.jpg",
    gallery: [
      {
        src: "/images/culture/samba-de-roda.jpg",
        alt: "Apresentação de samba de roda",
      },
    ],
    location: "São Francisco do Conde, Bahia",
    visitingInformation:
      "Consulte a agenda cultural para identificar apresentações e atividades locais confirmadas.",
    published: true,
  },
  {
    id: "charangas",
    title: "Charangas",
    slug: "charangas",
    category: "manifestacoes",
    categoryLabel: "Manifestação popular",
    excerpt:
      "A música e a ocupação dos espaços públicos como parte das expressões coletivas do território.",
    description:
      "As charangas fazem parte do universo das manifestações musicais populares da região. Este espaço será dedicado à documentação de sua história, de seus participantes e de suas expressões em São Francisco do Conde.",
    coverImage: "/images/culture/charangas.jpg",
    gallery: [
      {
        src: "/images/culture/charangas.jpg",
        alt: "Manifestação musical de charanga",
      },
    ],
    location: "São Francisco do Conde, Bahia",
    visitingInformation:
      "A programação e a presença de grupos locais devem ser confirmadas antes da divulgação de apresentações.",
    published: true,
  },
];

export function getTourismContent(slug: string) {
  return TOURISM_CONTENT.find(
    (item) => item.slug === slug && item.published
  );
}

export function getCultureContent(slug: string) {
  return CULTURE_CONTENT.find(
    (item) => item.slug === slug && item.published
  );
}