import type { Metadata } from "next";
import { pageMetadata } from "../seo";
import Link from "next/link";
import { ACADEMY_URL, CONTACT_EMAIL, GITHUB_URL } from "../components";
import { getArchiveEntry } from "../archive-data";
import { Shell } from "../editorial";
import { legalEntity, missionStatement, registeredObjectives } from "../legal-data";
import ed from "../editorial.module.css";
import doc from "./document.module.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://qo.ax";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "About Qoax Community, a non-profit in Sofia",
    description: "What Qoax Community is: an independent non-profit technology association in Sofia, Bulgaria (Сдружение КОАКС КОМЮНИТИ, ЕИК 208896893). Our mission and registered objectives, how we work, what happens in 2026-2027, and our public-benefit status and reports.",
    path: "/about/",
    keywords: ["About Qoax", "Qoax Community", "Коакс Комюнити", "Куакс", "Kuaks", "non-profit Sofia", "technology community Bulgaria"],
  }),
};

const principles = [
  ["Build", "Useful software shaped around the people who have to live with it after launch."],
  ["Teach", "Project-led learning that leaves students with transferable skill and visible work."],
  ["Support", "Practical time, tools, and technical care for student, cultural, and civic initiatives."],
  ["Publish", "Honest notes that keep the constraints, mistakes, recoveries, and decisions visible."],
] as const;

type TimelineItem = { date: string; title: string; copy: string; href?: string; external?: boolean };

/**
 * Event and programme rows come from the archive data, so names and dates
 * match the record pages. Only organisational milestones without a record
 * page are written here.
 */
const timelineSource: (string | TimelineItem)[] = [
  "internship-program-2026",
  {
    date: "24 Jul 2026",
    title: "Association registered",
    copy: `${legalEntity.nameEn} is registered in Sofia as an independent non-profit.`,
  },
  "atanasoff48",
  "fmi-game-jam",
  {
    date: "26 Oct 2026",
    title: "Qoax Academy opens",
    copy: "Everything about the Academy is on qoax.academy.",
    href: ACADEMY_URL,
    external: true,
  },
  "nasa-space-apps-2026",
  "sofia-game-jam-2026",
  "john-atanasoff-game-jam-2026",
  "john-atanasoff-open-day-2027",
  "sugaming-eleague-spring-2027",
  "telecommunications-hackathon-2027",
];

const timeline: TimelineItem[] = timelineSource.flatMap((item) => {
  if (typeof item !== "string") return [item];
  const entry = getArchiveEntry(item);
  return entry ? [{ date: entry.year, title: entry.title, copy: entry.summary, href: `/projects/${entry.slug}/` }] : [];
});

const jumpLinks = [
  ["mission", "Our mission"],
  ["what-is-qoax", "What is Qoax?"],
  ["how-we-work", "How we work"],
  ["timeline", "2026-2027"],
  ["organisation", "The organisation"],
  ["reports", "Financial reports"],
] as const;

export default function AboutPage() {
  const url = `${siteUrl}/about/`;

  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${url}#about`,
    url,
    name: "About Qoax Community",
    inLanguage: "en",
    isPartOf: { "@id": `${siteUrl}/#website` },
    about: { "@id": `${siteUrl}/#organization` },
    mainEntity: { "@id": `${siteUrl}/#organization` },
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "About", item: url },
    ],
  };

  return (
    <Shell>
      <article className={doc.document}>
      <header className={doc.header}>
          <nav className={ed.crumbs} aria-label="Breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span>
            <span aria-current="page">About</span>
          </nav>
        <h1>About Qoax</h1>
        <p className={doc.lead}>Qoax Community connects technology, education, culture, and civic initiative in Sofia, Bulgaria. We learn by building, and we grow by sharing what we know.</p>
      </header>

      <nav className={doc.contents} aria-label="On this page">
          <h2>On this page</h2>
          <ol>
            {jumpLinks.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}
          </ol>
      </nav>

      <section className={doc.section} aria-labelledby="mission-title" id="mission">
        <div>
          <div>
            <h2 id="mission-title">Our mission</h2>
          </div>
          <div className={doc.prose}>
            <p>
              <strong>Qoax Community is a non-profit association in Sofia, Bulgaria.</strong> {missionStatement}
            </p>
            <p>
              To do this, we run hackathons, game jams, and tournaments with schools and universities, mentor students
              through the summer internship programme, and build software for civic and cultural organisations.
            </p>
            <h3>Registered objectives</h3>
            <p>
              The association’s entry in the Bulgarian Register of Non-Profit Legal Entities lists twelve
              objectives. This is our English translation, in the registered order. The Bulgarian text in
              the <a href={legalEntity.registryUrl} rel="noreferrer" target="_blank">register entry ↗</a> is the
              official version.
            </p>
            <ol>
              {registeredObjectives.map((objective) => <li key={objective}>{objective}</li>)}
            </ol>
          </div>
        </div>
      </section>

      <section className={doc.section} aria-labelledby="what-is-qoax-title" id="what-is-qoax">
        <div>
          <div>
            <h2 id="what-is-qoax-title">What is Qoax Community?</h2>
          </div>
          <div className={doc.prose}>
            <p>
              <strong>Qoax Community</strong> is an independent non-profit technology community based in Sofia,
              Bulgaria. We are engineers, teachers, and students who believe that good technology should be measured
              by what it leaves behind: knowledge, confidence, and local capacity. That is why we work in the open,
              with schools and organisations that will keep the results long after we step back.
            </p>
            <p>
              Most of our work is practical and unglamorous: mentoring an internship cohort, keeping a theatre
              installation running, building a website an NGO can maintain on its own, or helping a student council
              put on its first hackathon. We document each of these as a public record under{" "}
              <Link href="/events">Events</Link> and <Link href="/work">Our work</Link>.
            </p>
            <p>
              Questions about the name, events, and working with us are answered on the{" "}
              <Link href="/faq/">FAQ page</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className={doc.section} aria-labelledby="how-we-work-title" id="how-we-work">
        <div>
          <h2 id="how-we-work-title">How we work</h2>
          <ul className={doc.principles}>
            {principles.map(([title, copy]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{copy}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={doc.section} aria-labelledby="timeline-title" id="timeline">
        <div>
          <div>
            <h2 id="timeline-title">2026 to 2027</h2>
          </div>
          <dl className={doc.timeline}>
            {timeline.map((item) => (
              <div key={item.title}>
                <dt>{item.date}</dt>
                <dd>
                  <strong>
                    {item.external ? (
                      <a href={item.href} rel="noreferrer" target="_blank">{item.title} ↗</a>
                    ) : item.href ? (
                      <Link href={item.href}>{item.title}</Link>
                    ) : (
                      item.title
                    )}
                  </strong>
                  <p>{item.copy}</p>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className={doc.section} aria-labelledby="organisation-title" id="organisation">
        <div className={doc.prose}>
          <div>
            <h2 id="organisation-title">The organisation</h2>
            <p>
              Qoax Community operates as a Bulgarian non-profit association. There is no commercial portfolio, no
              paid catalogue, and no advertising on this site: everything here is public work. Under its statute, the
              association does not distribute profit and uses all of its income and property only to achieve its
              objectives.
            </p>
            <p>
              <a href={`${GITHUB_URL}/qoax-community-website`} rel="noreferrer" target="_blank">Source code of this website ↗</a>
            </p>
          </div>
          <p><strong>Registered name.</strong> <span lang="bg">{legalEntity.nameBg}</span>, known in English as {legalEntity.nameEn}.</p>
          <p><strong>Registration.</strong> Registered on {legalEntity.registrationDate} as an association (<span lang="bg">сдружение</span>) with UIC (ЕИК) {legalEntity.uic}.</p>
          <p><strong>Public-benefit status.</strong> Designated to carry out public-benefit activity (<span lang="bg">общественополезна дейност</span>).</p>
          <p><strong>Registered address.</strong> {legalEntity.addressEn}.</p>
          <p><strong>Contact.</strong> <a href={`mailto:${legalEntity.contactEmail}`}>{legalEntity.contactEmail}</a>.</p>
          <p>The <a href={legalEntity.registryUrl} rel="noreferrer" target="_blank">public register entry ↗</a> is the official source for these details.</p>
        </div>
      </section>

      <section className={doc.section} aria-labelledby="reports-title" id="reports">
        <div>
          <div>
            <h2 id="reports-title">Public benefit and financial reports</h2>
          </div>
          <div className={doc.prose}>
            <p>
              The association’s register entry designates it to carry out public-benefit activity
              (<span lang="bg">общественополезна дейност</span>). Bulgarian law and the association’s statute require
              it to file an annual financial statement and an annual activity report in the Register of Non-Profit
              Legal Entities. The legal deadline is 30 September of the following year. The Bulgarian Registry Agency
              keeps the register, and anyone can read it free of charge.
            </p>
            <p>
              No annual statement or report exists yet. The first statement and report will cover 2026 and must be
              filed by 30 September 2027.
            </p>
          </div>
        </div>
      </section>

      <section className={`${doc.section} ${doc.prose}`} aria-labelledby="contact-title">
        <h2 id="contact-title">Get in touch</h2>
        <p>Have a public-interest project that needs practical technology support? Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with what you are trying to do, or <Link href="/work">see our work</Link>.</p>
      </section>
      </article>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
    </Shell>
  );
}
