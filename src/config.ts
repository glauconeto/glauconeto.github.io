/**
 * Configuração do site. Nome, menu, links e quantidade de textos por página
 * ficam aqui; o resto do tema lê deste arquivo.
 */

export interface NavItem {
  label: string;
  href: string;
}

export interface SocialLink {
  label: string;
  href: string;
}

export const SITE = {
  /** Endereço do site, sem barra no final. */
  url: "https://glauconeto.github.io",
  title: "Glauco Neto",
  tagline: "Pensamentos, diários, e coisas que gosto",
  description:
    "Pensamentos de Glauco Neto: pensamentos, diários, e coisas que gosto.",
  /** Abertura da página inicial: linha pequena e nome grande. */
  heroEyebrow: "Pensamentos de",
  heroTitle: "Glauco",
  lang: "pt-BR",
  locale: "pt_BR",
  timeZone: "America/Sao_Paulo",
  /** Tema de quem ainda não escolheu pelo botão: "dark" ou "light". */
  defaultTheme: "dark",
  defaultOgImage: "/og-default.png",
} as const;

export const AUTHOR = {
  name: "Glauco Neto",
  url: "https://github.com/glauconeto",
} as const;

export const NAV: NavItem[] = [
  { label: "Textos", href: "/posts/" },
  { label: "Tags", href: "/tags/" },
  { label: "Sobre", href: "/about/" },
];

export const SOCIAL: SocialLink[] = [
  { label: "GitHub", href: "https://github.com/glauconeto" },
  { label: "Mastodon", href: "https://mastodon.social/@glauco_neto64" },
  { label: "E-mail", href: "mailto:glauconeto@tutanota.com" },
];

export const BLOG = {
  postsPerPage: 10,
  postsOnHome: 5,
  /** Velocidade de leitura usada no "N min de leitura". */
  wordsPerMinute: 220,
  showReadingTime: true,
  /** Índice ao lado do texto, quando ele tem subtítulos suficientes. */
  showTableOfContents: true,
  tocMinHeadings: 3,
} as const;

/**
 * A animação de tinta da página inicial. Não roda para quem prefere menos
 * movimento nem sem WebGL2. Para desligar, use `hero: false`.
 */
export const INK = {
  hero: true,
  /** Densidade da tinta, entre 0.3 e 2.5. */
  strength: 1,
  /** A tinta se move sozinha, sem depender do mouse. */
  autoFlow: true,
} as const;

/** Imagem de prévia de cada texto ao compartilhar o link. */
export const OG = {
  enabled: true,
  width: 1200,
  height: 630,
} as const;
