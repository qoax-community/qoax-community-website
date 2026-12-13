import type { ArchiveEntry } from "./archive-data";
import type { StaggerPhoto } from "./photo-stagger";

/** Both pages read the same published records. Allow three days for multi-day events. */
export function eventLists(entries: ArchiveEntry[], now = new Date()) {
  const cutoff = now.getTime() - 3 * 24 * 3600 * 1000;
  const dated: ArchiveEntry[] = [];
  const undated: ArchiveEntry[] = [];
  const past: ArchiveEntry[] = [];
  for (const entry of entries) {
    if (entry.kind !== "event" || entry.draft) continue;
    if (entry.state === "unlocked" || (entry.startsAt && Date.parse(entry.startsAt) <= cutoff)) {
      past.push(entry);
    } else if (entry.startsAt) {
      dated.push(entry);
    } else {
      undated.push(entry);
    }
  }
  const start = (entry: ArchiveEntry) => entry.startsAt ? Date.parse(entry.startsAt) : 0;
  dated.sort((a, b) => start(a) - start(b));
  past.sort((a, b) => start(b) - start(a));
  return { dated, undated, past };
}

export type Meeting = { slug: string; title: string; startsAt: string; endsAt: string };
type Listing = Pick<ArchiveEntry, "slug" | "title" | "startsAt" | "calendar" | "location" | "partner" | "subtitle" | "signal" | "summary"> & { registration?: string };

/** Keep the local event page when a meeting has already been covered by Qoax. */
export function withMeetings(dated: ArchiveEntry[], meetings: Meeting[], now = new Date()): Listing[] {
  const items: Listing[] = [...dated];
  for (const meeting of meetings) {
    const registration = `https://luma.com/${meeting.slug}`;
    if (Date.parse(meeting.endsAt) <= now.getTime() || dated.some((entry) =>
      entry.href?.replace(/\/$/, "") === registration ||
      (entry.slug.startsWith("system-society-") && entry.startsAt?.slice(0, 10) === meeting.startsAt.slice(0, 10))
    )) continue;
    items.push({
      slug: `luma-${meeting.slug}`, registration, startsAt: meeting.startsAt,
      title: /systems? society/i.test(meeting.title) ? meeting.title : `System Society Bulgaria — ${meeting.title}`,
      subtitle: `${meeting.startsAt.slice(11, 16)} Sofia time`,
      signal: "Details on Luma",
      summary: "Qoax produces the live broadcast for System Society Bulgaria.",
    });
  }
  return items.sort((a, b) => Date.parse(a.startsAt!) - Date.parse(b.startsAt!));
}

/** Use the event's local calendar date, independent of the build machine's time zone. */
export function calendarMonths(dated: Listing[], detailed = false) {
  const months = new Map<string, { label: string; days: number; events: CalendarEvent[] }>();
  const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" });
  const monthName = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  for (const entry of dated) {
    if (!entry.startsAt) continue;
    const iso = entry.startsAt.slice(0, 10);
    const start = new Date(iso);
    const key = iso.slice(0, 7);
    if (!months.has(key)) {
      months.set(key, {
        label: monthName.format(start),
        days: new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)).getUTCDate(),
        events: [],
      });
    }
    const month = months.get(key)!;
    const first = start.getUTCDate();
    const range = entry.calendar?.[0].match(/^(\d+)\s*[-–]\s*(\d+)$/);
    const last = range && Number(range[1]) === first && Number(range[2]) <= month.days
      ? Math.max(first, Number(range[2])) : first;
    const end = new Date(iso);
    end.setUTCDate(last);
    month.events.push({
      slug: entry.slug, href: entry.registration ?? `/projects/${entry.slug}`, title: entry.title, iso, first, last,
      weekdays: first === last ? weekday.format(start) : `${weekday.format(start)}–${weekday.format(end)}`,
      place: entry.location ?? entry.partner ?? entry.subtitle,
      status: entry.signal,
      summary: detailed ? entry.summary : undefined,
    });
  }
  return [...months.values()];
}

type CalendarEvent = {
  slug: string; href: string; title: string; iso: string; first: number; last: number;
  weekdays: string; place: string; status?: string; summary?: string;
};

/** Cycle through recent galleries so a large album cannot fill the whole grid. */
export function eventPhotos(past: ArchiveEntry[]) {
  const galleries = past.filter((entry) => entry.gallery?.length).slice(0, 4);
  const albums = galleries.map((entry) => ({ entry, images: entry.homepagePhotos ?? entry.gallery ?? [] }));
  const photos: StaggerPhoto[] = [];
  const seen = new Set<string>();
  for (let i = 0; albums.some(({ images }) => images[i]); i++) {
    for (const { entry, images } of albums) {
      const photo = images[i];
      if (!photo || seen.has(photo.src)) continue;
      seen.add(photo.src);
      photos.push({ src: photo.src, alt: photo.alt, squarePosition: photo.squarePosition, event: entry.title, href: `/projects/${entry.slug}` });
      if (photos.length === 9) return { photos, galleries };
    }
  }
  return { photos, galleries };
}
