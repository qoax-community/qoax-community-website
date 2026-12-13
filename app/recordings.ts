import type { Achievement } from "./archive-tree-data";

export type PlaylistVideo = { id: string; title: string; published: string; thumbnail: string };
export type EventRecording = { id: string; title: string; published?: string; thumbnail?: string };

function youtubeId(link: string) {
  if (!URL.canParse(link)) return;
  const { protocol, hostname, pathname, searchParams } = new URL(link);
  if (protocol !== "https:") return;
  const host = hostname.replace(/^(www|m)\./, "");
  let id: string | null | undefined;
  if (host === "youtu.be") id = pathname.slice(1).replace(/\/$/, "");
  if (host === "youtube.com") {
    id = pathname === "/watch" ? searchParams.get("v") : pathname.match(/^\/(?:live|shorts|embed)\/([^/]+)\/?$/)?.[1];
  }
  return id && /^[\w-]{11}$/.test(id) ? id : undefined;
}

export function eventRecordings(entries: Achievement[]): EventRecording[] {
  return entries.flatMap((entry) => {
    if (entry.draft || entry.kind !== "event" || entry.state !== "unlocked" || !entry.stream) return [];
    const id = youtubeId(entry.stream);
    if (!id) return [];
    const image = entry.image ?? entry.gallery?.[0]?.src;
    return [{
      id,
      title: entry.title,
      published: entry.startsAt,
      thumbnail: image?.startsWith("/") && !image.startsWith("//") ? image : undefined,
    }];
  });
}

/** Rebuild the union after every refresh. YouTube supplies the title and date for matches. */
export function mergeRecordings(playlist: PlaylistVideo[], events: EventRecording[]) {
  const videos = new Map<string, EventRecording & { inPlaylist: boolean }>();
  for (const video of events) videos.set(video.id, { ...video, inPlaylist: false });
  for (const video of playlist) videos.set(video.id, { ...video, inPlaylist: true });
  const date = (video: EventRecording) => video.published ? Date.parse(video.published) : 0;
  return [...videos.values()].sort((a, b) => date(b) - date(a));
}
