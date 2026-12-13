import type { Metadata } from "next";
import { pageMetadata } from "../seo";
import { nonprofitEntries } from "../archive-data";
import { type AchievementKind } from "../archive-tree-data";
import { Cta, PageHead, RecordRow, SecHead, Shell } from "../editorial";
import ed from "../editorial.module.css";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Projects by Qoax Community",
    description: "The complete index of Qoax Community non-profit work: school partnerships, student programmes, hackathons, and technology built for cultural and civic organisations in Bulgaria.",
    path: "/work/",
  }),
};

const groups: Array<{ number: string; title: React.ReactNode; copy: string; kinds: AchievementKind[] }> = [
  {
    number: "01",
    title: "Events and student programmes",
    copy: "From school hackathons and summer internships to live broadcasts of founder meetups and performances.",
    kinds: ["event", "programme"],
  },
  {
    number: "02",
    title: "Software for civic and cultural organisations",
    copy: "Technical stewardship for artists and non-profits: installations, websites, and the unglamorous work of keeping them running.",
    kinds: ["culture", "ngo"],
  },
  {
    number: "03",
    title: "Long-term partnerships",
    copy: "Technology schools and independent communities we support through practical collaboration.",
    kinds: ["school", "community"],
  },
];

export default function WorkPage() {
  return (
    <Shell>
      <PageHead
        title="Our work"
        copy="The complete index of our non-profit work: school partnerships, student programmes, art, culture, and projects for public-interest organisations. Newest and most active first."
        links={[
          { href: "#work-01", label: "Students and events" },
          { href: "#work-02", label: "Civic and cultural work" },
          { href: "#work-03", label: "Long-term partnerships" },
        ]}
      />

      {groups.map((group) => {
        const entries = nonprofitEntries.filter((entry) => group.kinds.includes(entry.kind));
        if (entries.length === 0) return null;
        const id = `work-${group.number}`;
        return (
          <section className={ed.sec} aria-labelledby={`${id}-title`} id={id} key={group.number}>
            <div className={ed.wrap}>
              <SecHead id={`${id}-title`} title={group.title} copy={group.copy} />
              <div className={ed.rows}>{entries.map((entry) => <RecordRow entry={entry} key={entry.slug} />)}</div>
              <p className={`${ed.mono} ${ed.rowsFooter}`}>{`${entries.length} ${entries.length === 1 ? "record" : "records"}`}</p>
            </div>
          </section>
        );
      })}

      <Cta
        title="Working on something the community should know about?"
        copy="Partner schools, student teams, and organisations we support can ask for their work to be documented here."
      />
    </Shell>
  );
}
