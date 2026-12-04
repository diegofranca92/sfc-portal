export interface Attraction {
  title: string;
  category: string;
  description: string;
  image: string;
  href: string;
  location?: string;
  featured?: boolean;
}

export const HOME_ATTRACTIONS: Attraction[] = [
  {
    title: "Ilha de Cajaíba",
    category: "Natureza e patrimônio",
    description:
      "Uma paisagem insular que integra a riqueza natural e a memória histórica da Baía de Todos-os-Santos.",
    image: "/images/attractions/ilha-cajaiba.jpg",
    href: "/turismo/ilha-de-cajaiba",
    location: "Baía de Todos-os-Santos",
    featured: true,
  },
  {
    title: "Ilha das Fontes",
    category: "Natureza e paisagem",
    description:
      "Um território insular que convida a conhecer as paisagens e os modos de vida da região.",
    image: "/images/attractions/ilha-das-fontes.jpg",
    href: "/turismo/ilha-das-fontes",
    location: "São Francisco do Conde",
  },
  {
    title: "Monte Recôncavo",
    category: "História e identidade",
    description:
      "Um lugar de importância histórica e cultural na formação do território franciscano.",
    image: "/images/attractions/monte-reconcavo.jpg",
    href: "/turismo/monte-reconcavo",
    location: "São Francisco do Conde",
  },
];  