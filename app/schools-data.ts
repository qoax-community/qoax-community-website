/** Schools and university collaborators shown on the home page and /schools. Alt text must stay "<name> logo". */
export const schoolPartners = [
  {
    name: "FMI, Sofia University",
    logo: "/partners/fmi.png",
    href: "https://www.fmi.uni-sofia.bg/",
    note: "University faculty and student events",
    activities: ["Events"],
  },
  {
    name: "Private School St. Sofia",
    logo: "/partners/st-sofia.webp",
    wide: true,
    note: "Partner school",
    activities: [],
  },
  {
    name: "Technology School Electronic Systems",
    short: "TUES",
    logo: "/partners/tues.png",
    href: "/projects/tues",
    note: "Joint student events",
    activities: ["Events"],
  },
  {
    name: "SPGE John Atanasoff",
    logo: "/partners/john-atanasoff.webp",
    href: "/projects/john-atanasoff-school",
    note: "Internship 2026 and Atanasoff48",
    activities: ["Events", "Internships"],
  },
  {
    name: "Professional High School of Telecommunications",
    logo: "/partners/telecommunications-school.png",
    href: "/projects/telecommunications-schools-bulgaria",
    note: "Internship network",
    activities: ["Internships"],
  },
  {
    name: "PGVT A. S. Popov",
    logo: "/partners/popov.png",
    href: "/projects/popov-school",
    note: "Internship 2026",
    activities: ["Internships"],
    wide: true,
  },
  {
    name: "163rd School Chernorizets Hrabar",
    logo: "/partners/163-chernorizets-hrabar.png",
    href: "https://163ou.bg/",
    note: "Qoax Academy classes",
    activities: ["Academy"],
  },
  {
    name: "8th School Vasil Levski",
    logo: "/partners/8-vasil-levski.png",
    href: "https://8sou.com/",
    note: "Qoax Academy classes",
    activities: ["Academy"],
  },
] as const;

/** Unpublished education entries. Never render these with the public collection.
 * Confirm the campus, relationship copy and original logo before promotion. */
export const schoolPartnerDrafts = [
  { name: "Technical University", short: "TU", hidden: true },
] as const;
