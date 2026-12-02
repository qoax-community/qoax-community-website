# Partner and client logos

The homepage partner/client section reads `app/partners-data.ts`. School logos remain in the existing school section and are not duplicated. The site continues to use Qoax throughout the public copy.

The user requested carrying forward the previous logos and explicitly confirmed “Аз мога - тук и сега” as a partner on 2026-11-30. This expands the homepage’s relationship list; it does not add commercial case-study pages or change the association’s legal description.

## Sources

- Previous local site: `/Users/emilmomchev/Documents/Projects/qs/quackstack.net/quackstack/components/WhoWeWorkWithSection.tsx`, with originals copied byte-for-byte from its `public/` directory. Preserve the recorded roles: clients are not presented as partners, and Hack TUES is an event supported by Qoax.
- Public previous site: https://quackstack.net/ (search snapshot checked 2026-11-30). Codbex is publicly listed as a partner, although commented out in the local snapshot. Its existing original SVG is reused.
- “Аз мога - тук и сега”: https://az-moga.bg/. The original embedded PNG in the homepage image with class `logo_2016_index` was decoded without modification into `public/partners/az-moga.png`. The link points to the official homepage; partnership is user-confirmed, not inferred from the logo.
- SUGAMING and FMI were requested as partners on 2026-12-02. SUGAMING's original white-on-black logo is copied unchanged from its student council's repository at https://raw.githubusercontent.com/fss-fmi/sugaming/1012350afeeacd6f842b5ae91c62c20e07310f08/apps/sugaming-site/public/assets/icons/sugaming-logo-with-text.png into `public/partners/sugaming.png`; the existing CSS inversion and blending remove its opaque black square and give the mark a grey presentation. Its public club/event site is https://sugaming.club/.
- FMI uses its original faculty mark from https://www.fmi.uni-sofia.bg/sites/default/files/fmi-logo-bg.png, saved unchanged as `public/partners/fmi.png`, linked to https://www.fmi.uni-sofia.bg/. At the user's subsequent request, it belongs to the school/education collection on the homepage and `/schools`, not the moving partner strip. Its note identifies it as a university faculty involved in student events. The faculty homepage is the source of the logo; the small 91×58 source is retained at its natural display size rather than enlarged or redrawn.

## Coverage and presentation

- Clients and partners appear in a single continuous right-to-left logo strip, as requested on 2026-12-02. CSS presents muted grey marks without modifying original assets. There are no cards, table rows or dividers. Recorded relationships remain in accessible text and logo tooltips; only organisations with a verified URL are links. Hover pauses the strip, the pause control preserves its position, and keyboard navigation or reduced motion provides a stable horizontally scrollable list. The visual loop copy is hidden from assistive technology and inert.

- Existing school logos retained: St. Sofia, TUES, SPGE John Atanasoff, Telecommunications School and PGVT A. S. Popov. St. Sofia also appeared as a client on the previous site; its existing school partnership is retained here.
- Academy teaching locations added at the user's request on 2026-12-02: 163rd School Chernorizets Hrabar (https://163ou.bg/) and 8th School Vasil Levski (https://8sou.com/). Original school header logos downloaded unchanged from https://163ou.bg/wp-content/uploads/2022/10/logo.png and https://8sou.com/wp-content/uploads/2022/06/log-new4a.png into `163-chernorizets-hrabar.png` and `8-vasil-levski.png`. The teaching relationship is user-confirmed; the school names and logos come from those official sites.
- Carried forward: Sensory Theatre Sofia, Chestitka.bg, Hack TUES, Horreror, Sanista, NSICC, DevHubOne, Upgrade Vision AI, SCAS and Codbex.
- Technokids had a generic icon rather than a real logo. It is not included in the logo grid; no brand mark is fabricated.
- BNI Triumph and Kvadra were commented out in the source and have no current confirmation; they are not restored as active relationships.
- All logo files are hosted locally. No remote logo requests, analytics or tracking are added. White marks receive a grey CSS treatment; Horreror's dark background is inverted and blended into the section. SVG and raster assets retain their aspect ratios.
- SAP is not added, following the user’s instruction to omit it.
- TUES remains second in the school collection, as explicitly corrected by the user on 2026-12-02. Its note describes joint student events. It is not duplicated as a partner-strip item; the separate Hack TUES event entry remains distinct.
