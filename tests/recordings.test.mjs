import assert from "node:assert/strict";
import test from "node:test";
import { eventRecordings, mergeRecordings } from "../app/recordings.ts";

const event = {
  kind: "event", state: "unlocked", title: "Meetup", image: "/events/cover.jpg",
  startsAt: "2026-12-10T18:30:00+02:00", stream: "https://www.youtube.com/watch?v=eventVid001",
};

test("only published, completed events with a direct YouTube video supply recordings", () => {
  const excluded = [
    { draft: true }, { state: "growing" }, { state: "locked" }, { kind: "school" },
    { stream: undefined }, { stream: "https://www.youtube.com/playlist?list=PLNQyuRkW5vUw" },
    { stream: "https://example.com/watch?v=eventVid001" }, { stream: "bad link" },
  ];
  assert.deepEqual(eventRecordings(excluded.map((fields) => ({ ...event, ...fields }))), []);
  const events = eventRecordings([event, { ...event, stream: "https://youtube.com/live/eventVid002?feature=share" }]);
  assert.deepEqual(events.map((video) => video.id), ["eventVid001", "eventVid002"]);
});

test("refreshing the playlist adds, deduplicates and removes videos without losing event recordings", () => {
  const events = eventRecordings([event, { ...event, stream: "https://youtu.be/eventVid001?t=5" }]);
  const older = { id: "olderVid001", title: "Opening", published: "2026-11-01T10:00:00Z", thumbnail: "/opening.jpg" };
  const added = { ...older, id: "eventVid001", published: "2026-12-11T10:00:00Z", title: "Edited replay" };
  const fresh = { ...older, id: "newerVid001", published: "2026-12-12T10:00:00Z" };
  const initial = mergeRecordings([older], events);
  assert.deepEqual(initial.map((v) => v.id), [added.id, older.id]);
  assert.equal(initial[0].inPlaylist, false);
  const updated = mergeRecordings([older, added, fresh], events);
  assert.deepEqual(updated.map((v) => v.id), [fresh.id, added.id, older.id]);
  assert.equal(updated[1].inPlaylist, true);
  assert.equal(updated[1].title, added.title);
  assert.deepEqual(mergeRecordings([], events), [initial[0]]);
});
