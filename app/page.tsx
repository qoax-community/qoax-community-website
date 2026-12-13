import Link from "next/link";
import { nonprofitEntries } from "./archive-data";
import { calendarMonths, eventLists, eventPhotos, withMeetings } from "./event-lists";
import meetings from "../public/data/system-society.json";
import { sortedPosts } from "./blog-data";
import { Btn, PostCard, RecordRow, SecHead, Shell } from "./editorial";
import { PhotoStagger } from "./photo-stagger";
import { StreamsSection } from "./streams-section";
import { HomeIntro } from "./home-intro";
import { EventCalendar } from "./event-calendar";
import { WhatWeDo } from "./what-we-do";
import { PartnersSection } from "./partners-section";
import { CommunityContact, SchoolNetwork } from "./community-section";
import ed from "./editorial.module.css";

export default function Home() {
  const { dated, undated, past } = eventLists(nonprofitEntries);
  const upcoming = withMeetings(dated, meetings);
  const communities = nonprofitEntries.filter((entry) => entry.kind === "community");
  const { photos, galleries } = eventPhotos(past);
  const recentPosts = sortedPosts.slice(0, 3);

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
          <EventCalendar months={calendarMonths(upcoming)} />
          {undated.length > 0 && (
            <div className={ed.rows}>
              {undated.map((entry) => <RecordRow entry={entry} compact key={entry.slug} />)}
            </div>
          )}
          {!upcoming.length && !undated.length && <p className={ed.empty}>No upcoming events announced yet.</p>}
          {communities.length > 0 && (
            <div className={ed.meetupLinks}>
              Community meetups
              {communities.map((entry) => <Link key={entry.slug} href={`/projects/${entry.slug}`}>{entry.title}</Link>)}
            </div>
          )}
        </div>
      </section>

      <WhatWeDo />

      {photos.length > 0 && (
        <PhotoStagger
          id="photos-title"
          words={["In", "the", "room"]}
          photos={photos}
          credit={galleries.map((entry) => {
            const credit = entry.galleryCredit ?? entry.imageCredit?.replace(/^Photo:/, "Photos by");
            return (
              <span className={ed.gallerySource} key={entry.slug}>
                <Link href={`/projects/${entry.slug}`}>{entry.title}</Link>
                {credit && ` - ${credit}`}
              </span>
            );
          })}
          action={<Btn href="/events" variant="light">All events</Btn>}
        />
      )}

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
