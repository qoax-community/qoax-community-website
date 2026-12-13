import assert from "node:assert/strict";
import test from "node:test";
import { calendarMonths, eventLists, eventPhotos, withMeetings } from "../app/event-lists.ts";

test("calendar keeps local dates, multi-day ranges and overlapping events in chronological order", () => {
  const next = { kind: "event", state: "growing", title: "Test", summary: "Overview" };
  const { dated } = eventLists([
    { ...next, slug: "first", startsAt: "2027-03-01T00:00:00+02:00", calendar: ["1–2", "Mar"] },
    { ...next, slug: "second", startsAt: "2027-03-02T09:00:00+02:00" },
    { ...next, slug: "feb", startsAt: "2027-02-06T00:00:00+02:00", calendar: ["6-7", "Feb"] },
    { ...next, slug: "leap", startsAt: "2028-02-29" },
    { ...next, slug: "undated" },
  ], new Date("2026-12-13"));
  const months = calendarMonths(dated);
  assert.deepEqual(months.map(({ label, days }) => [label, days]), [
    ["February 2027", 28], ["March 2027", 31], ["February 2028", 29],
  ]);
  assert.deepEqual(months.flatMap(({ events }) => events.map(({ slug, first, last, weekdays }) => [slug, first, last, weekdays])), [
    ["feb", 6, 7, "Sat–Sun"], ["first", 1, 2, "Mon–Tue"], ["second", 2, 2, "Tue"], ["leap", 29, 29, "Tue"],
  ]);
  assert.equal(months[0].events[0].summary, undefined);
  assert.equal(calendarMonths(dated, true)[0].events[0].summary, "Overview");
});

test("adding and completing an event updates both lists and the photo grid", () => {
  const now = new Date("2026-12-10T12:00:00Z");
  const old = { slug: "old", kind: "event", state: "unlocked", startsAt: "2026-11-01", gallery: [{ src: "/old.jpg" }] };
  const next = { slug: "next", kind: "event", state: "growing", startsAt: "2026-12-11" };
  const entries = [old, { ...old, draft: true }, { kind: "community" }, next];
  assert.deepEqual(eventLists(entries, now), { dated: [next], undated: [], past: [old] });
  const added = { ...next, slug: "added", startsAt: "2026-12-10" };
  entries.push(added);
  assert.deepEqual(eventLists(entries, now).dated, [added, next]);
  added.state = "unlocked";
  assert.deepEqual(eventLists(entries, now), { dated: [next], undated: [], past: [added, old] });
  assert.deepEqual(eventPhotos(eventLists(entries, now).past).galleries, [old]);
  added.gallery = [{ src: "/new.webp" }, { src: "/second.jpg" }];
  const { photos } = eventPhotos(eventLists(entries, now).past);
  assert.deepEqual(photos.map(({ href, src }) => [href, src]), [
    ["/projects/added", "/new.webp"], ["/projects/old", "/old.jpg"], ["/projects/added", "/second.jpg"],
  ]);
  added.homepagePhotos = [{ src: "/cover.jpg" }, added.gallery[0]];
  const selected = eventPhotos(eventLists(entries, now).past).photos;
  assert.deepEqual(selected.map(({ src }) => src), ["/cover.jpg", "/old.jpg", "/new.webp"]);
});

test("System Society listings point to Luma until an editorial page exists", () => {
  const startsAt = "2027-01-05T18:00:00+02:00";
  const meetings = [{ slug: "meeting", title: "Systems", startsAt, endsAt: "2027-01-05T21:00:00+02:00" }];
  const now = new Date("2026-12-01");
  const [event] = calendarMonths(withMeetings([], meetings, now))[0].events;
  assert.equal(event.href, "https://luma.com/meeting");
  assert.equal(event.place, "18:00 Sofia time");
  const local = { slug: "system-society-meeting", startsAt };
  assert.deepEqual(withMeetings([local], meetings, now), [local]);
  assert.deepEqual(withMeetings([], meetings, new Date("2027-01-06")), []);
});
