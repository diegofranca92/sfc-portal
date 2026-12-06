
import type { AttractionPortalSource } from "@/types/portal-view";

export const ATTRACTIONS: AttractionPortalSource[] = [
  {
    id: "ilha-cajaiba",
    title: "Ilha de Cajaíba",
    slug: "ilha-de-cajaiba",

    category: "island",
    categoryLabel: "Natureza e patrimônio",

    excerpt:
      "Uma paisagem insular que integra a riqueza natural e a memória histórica da Baía de Todos-os-Santos.",

    description:
      "A Ilha de Cajaíba faz parte do conjunto de paisagens insulares associadas ao território de São Francisco do Conde. Sua presença ajuda a compreender a relação entre o município, a Baía de Todos-os-Santos e a história da região.",

    status: "published",
    featured: true,
    featuredOrder: 1,

    coverImage: {
      url: "/images/attractions/ilha-cajaiba.jpg",
      alt: "Paisagem da Ilha de Cajaíba",
    },

    gallery: [
      {
        url: "/images/attractions/ilha-cajaiba.jpg",
        alt: "Paisagem da Ilha de Cajaíba",
      },
    ],

    location: {
      address: "São Francisco do Conde, Bahia",
    },

    visitingStatus: "unconfirmed",

    visitingInformation:
      "As condições de visitação, acesso e eventuais restrições devem ser confirmadas com fontes locais antes do planejamento da visita.",

    howToGetThere:
      "Consulte previamente as opções locais de acesso e transporte náutico. Não presuma disponibilidade de embarcações ou autorização de visita.",

    relatedSlugs: ["ilha-das-fontes", "monte-reconcavo"],
  },
  {
    id: "ilha-das-fontes",
    title: "Ilha das Fontes",
    slug: "ilha-das-fontes",

    category: "island",
    categoryLabel: "Natureza e paisagem",

    excerpt:
      "Um território insular que convida a conhecer as paisagens e os modos de vida da região.",

    description:
      "A Ilha das Fontes integra o conjunto de ilhas e paisagens que compõem o território de São Francisco do Conde. É uma referência importante para apresentar a dimensão insular e ambiental do município.",

    status: "published",
    featured: false,
    featuredOrder: 0,

    coverImage: {
      url: "/images/attractions/ilha-das-fontes.jpg",
      alt: "Paisagem da Ilha das Fontes",
    },

    gallery: [
      {
        url: "/images/attractions/ilha-das-fontes.jpg",
        alt: "Paisagem da Ilha das Fontes",
      },
    ],

    location: {
      address: "São Francisco do Conde, Bahia",
    },

    visitingStatus: "unconfirmed",

    visitingInformation:
      "Consulte informações locais atualizadas sobre acesso, condições de visitação e eventuais restrições.",

    howToGetThere:
      "As opções de deslocamento devem ser verificadas com operadores e moradores locais.",

    relatedSlugs: ["ilha-cajaiba", "monte-reconcavo"],
  },
  {
    id: "monte-reconcavo",
    title: "Monte Recôncavo",
    slug: "monte-reconcavo",

    category: "historical",
    categoryLabel: "História e identidade",

    excerpt:
      "Um lugar de importância histórica e cultural na formação do território franciscano.",

    description:
      "Monte Recôncavo é uma referência territorial e histórica de São Francisco do Conde. Conhecer sua trajetória permite ampliar a compreensão sobre a formação social e cultural do município.",

    status: "published",
    featured: false,
    featuredOrder: 0,

    coverImage: {
      url: "/images/attractions/monte-reconcavo.jpg",
      alt: "Paisagem de Monte Recôncavo",
    },

    gallery: [
      {
        url: "/images/attractions/monte-reconcavo.jpg",
        alt: "Paisagem de Monte Recôncavo",
      },
    ],

    location: {
      address: "São Francisco do Conde, Bahia",
    },

    visitingStatus: "unconfirmed",

    visitingInformation:
      "Consulte previamente as condições de acesso e os locais que podem ser visitados.",

    howToGetThere:
      "Verifique as condições de deslocamento e orientações locais antes da visita.",

    relatedSlugs: ["ilha-cajaiba", "ilha-das-fontes"],
  },
];
