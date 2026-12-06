
import type {
  HistorySectionView,
} from "@/types/history-view";

export const HISTORY_SECTIONS: HistorySectionView[] = [
  {
    number: "01",
    eyebrow: "Território e formação",
    title: "Uma história conectada à Baía de Todos-os-Santos.",
    description:
      "A formação de São Francisco do Conde está ligada à história do Recôncavo Baiano e à relação entre território, águas, atividades econômicas e comunidades. Compreender essa trajetória exige olhar para além das edificações: é preciso considerar também as pessoas e os modos de vida que construíram o município.",
    image: "/images/history/territorio.jpg",
    imageAlt: "Paisagem do território de São Francisco do Conde",
  },
  {
    number: "02",
    eyebrow: "Trabalho e resistência",
    title: "Memórias que precisam ser contadas em sua complexidade.",
    description:
      "A história regional também é marcada pela economia dos engenhos, pela escravização de populações africanas e afro-brasileiras, pelas desigualdades e pelas diferentes formas de resistência. Contar essa história exige reconhecer a violência do passado e, ao mesmo tempo, a contribuição, a agência e os saberes das populações que construíram o Recôncavo.",
    image: "/images/history/memoria.jpg",
    imageAlt:
      "Registro histórico ou paisagem relacionada à memória local",
    reverse: true,
  },
  {
    number: "03",
    eyebrow: "Patrimônio e memória viva",
    title: "O patrimônio não está apenas nas construções.",
    description:
      "Igrejas, sobrados, antigas estruturas produtivas, paisagens, manifestações culturais, conhecimentos tradicionais e memórias comunitárias compõem diferentes dimensões do patrimônio. Preservar essa riqueza também significa ouvir quem mantém essas referências vivas no cotidiano.",
    image: "/images/history/patrimonio.jpg",
    imageAlt:
      "Edificação ou patrimônio histórico de São Francisco do Conde",
  },
];

export function getHistorySections(): HistorySectionView[] {
  return [...HISTORY_SECTIONS].sort(
    (a, b) => a.number.localeCompare(b.number)
  );
}
