import Link from "next/link";
import { archiveEntries, getArchiveEntry } from "./archive-data";
import { upcomingEvents } from "./archive-tree-data";
import { sortedPosts } from "./blog-data";
import { Btn, PostCard, RecordRow, SecHead, Shell } from "./editorial";
import { PhotoStagger, type StaggerPhoto } from "./photo-stagger";
import { StreamsSection } from "./streams-section";
import { HomeIntro } from "./home-intro";
import { PartnersSection } from "./partners-section";
import { CommunityContact, SchoolNetwork } from "./community-section";
import ed from "./editorial.module.css";

export default function Home() {
  const upcoming = upcomingEvents()
    .map((event) => archiveEntries.find((entry) => entry.id === event.id))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
  const recentPosts = sortedPosts.slice(0, 3);
  const hackathon = getArchiveEntry("atanasoff48");
  const gameJam = getArchiveEntry("fmi-game-jam");
  const sofiaJam = getArchiveEntry("sofia-game-jam-2026");
  const spaceApps = getArchiveEntry("nasa-space-apps-2026");
  const photos = bandPhotos([
    [sofiaJam, "sgj-teams"],
    [spaceApps, "nasa-winners"],
    [hackathon, "atanasoff48-199"],
    [gameJam, "gamejam-594"],
    [sofiaJam, "sgj-host"],
    [spaceApps, "nasa-team"],
    [hackathon, "atanasoff48-203"],
    [sofiaJam, "sgj-arcade"],
    [gameJam, "gamejam-34"],
  ]);

  return (
    <Shell>
      <HomeIntro />

      {/* 01 Upcoming */}
      <section className={ed.sec} aria-labelledby="upcoming-title" id="upcoming">
        <div className={ed.wrap}>
          <SecHead
            id="upcoming-title"
            title="Upcoming events"
            compact
            action={<Btn href="/events" variant="ghost" small>All events</Btn>}
          />
          <div className={ed.rows}>
            {upcoming.slice(0, 4).map((entry) => <RecordRow entry={entry} compact key={entry.slug} />)}
          </div>
        </div>
      </section>

      {/* Photo band from the autumn 2026 events */}
      <PhotoStagger
        id="photos-title"
        words={["Build,", "play", "&", "present"]}
        photos={photos}
        credit={
          <>
            From <Link href={`/projects/${hackathon?.slug ?? "atanasoff48"}`}>Atanasoff48</Link> and the{" "}
            <Link href={`/projects/${gameJam?.slug ?? "fmi-game-jam"}`}>SUGAMING Game Jam</Link> in October, and{" "}
            <Link href={`/projects/${spaceApps?.slug ?? "nasa-space-apps-2026"}`}>NASA Space Apps Challenge Sofia</Link> and{" "}
            <Link href={`/projects/${sofiaJam?.slug ?? "sofia-game-jam-2026"}`}>Sofia Game Jam</Link> in November 2026.
            Photos of Atanasoff48 by SPGE John Atanasoff and of Sofia Game Jam by Radislav Gachevski. Space Apps day 2 photos by Emilia Tomova.
          </>
        }
        action={<Btn href="/events" variant="light">All events</Btn>}
      />

      <StreamsSection />

      {/* 02 Journal */}
      <section className={ed.sec} aria-labelledby="journal-title">
        <div className={ed.wrap}>
          <SecHead
            id="journal-title"
            title="Journal"
            action={<Btn href="/blog" variant="ghost" small>Read the journal</Btn>}
          />
          {recentPosts.length > 0 ? (
            <div className={ed.posts}>
              {recentPosts.map((post) => <PostCard post={post} key={post.slug} />)}
            </div>
          ) : (
            <div className={ed.empty}>
              <p className={ed.emptyCopy}>
                No posts yet. Read the <Link href="/events">event records</Link> or follow the{" "}
                <Link href="/blog/feed.xml">RSS feed</Link>.
              </p>
            </div>
          )}
        </div>
      </section>

      <SchoolNetwork />

      <PartnersSection />

      <CommunityContact />
    </Shell>
  );
}

type GalleryEntry = ReturnType<typeof getArchiveEntry>;

/** Picks named photos from event galleries, skipping any that are missing. */
function bandPhotos(picks: [GalleryEntry, string][]): StaggerPhoto[] {
  return picks.flatMap(([entry, name]) => {
    const image = entry?.gallery?.find((item) => item.src.endsWith(`/${name}.jpg`));
    if (!entry || !image) return [];
    return [{ src: image.src, alt: image.alt, event: entry.title, href: `/projects/${entry.slug}` }];
  });
}
