/** Relationships carried forward from the previous website; source notes in docs/partners.md. */
type Collaborator = {
  name: string;
  role: "Partner" | "Client" | "Client and partner" | "Supported by Qoax";
  logo: string;
  href?: string;
  darkLogoSurface?: boolean;
  invertedLogo?: boolean;
  lang?: string;
};

export const collaborators: readonly Collaborator[] = [
  { name: "Аз мога - тук и сега", role: "Partner", logo: "/partners/az-moga.png", href: "https://az-moga.bg/", lang: "bg" },
  { name: "SUGAMING", role: "Partner", logo: "/partners/sugaming.png", href: "https://sugaming.club/", invertedLogo: true },
  { name: "DevHubOne", role: "Partner", logo: "/partners/devhubone.webp" },
  { name: "Upgrade Vision AI", role: "Partner", logo: "/partners/upgrade-vision-ai.webp", darkLogoSurface: true },
  { name: "Codbex", role: "Partner", logo: "/partners/codbex.svg" },
  { name: "SCAS", role: "Client and partner", logo: "/partners/scas.webp" },
  { name: "NSICC", role: "Client and partner", logo: "/partners/nsicc.svg" },
  { name: "Sensory Theatre Sofia", role: "Client", logo: "/partners/sensory-theatre-sofia.webp", darkLogoSurface: true },
  { name: "Chestitka.bg", role: "Client", logo: "/partners/chestitka.webp" },
  { name: "Horreror", role: "Client", logo: "/partners/horreror.webp", invertedLogo: true },
  { name: "Sanista", role: "Client", logo: "/partners/sanista.webp" },
  { name: "Hack TUES", role: "Supported by Qoax", logo: "/partners/hack-tues.webp" },
];
