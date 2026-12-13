import { Btn, SecHead } from "./editorial";
import { archiveEntries } from "./archive-data";
import { eventRecordings } from "./recordings";
import { PlaylistVideos } from "./playlist-videos";
import { STREAM_PLAYLIST_URL, streamPlaylist } from "./streams-data";
import ed from "./editorial.module.css";

export function StreamsSection() {
  return (
    <section className={ed.sec} aria-labelledby="streams-title" id="streams">
      <div className={ed.wrap}>
        <SecHead
          id="streams-title"
          title="Streams and recordings"
          copy="Watch the talks, performances and final presentations we’ve broadcast live."
          action={<Btn href={STREAM_PLAYLIST_URL} variant="ghost" small>YouTube playlist</Btn>}
        />
        <PlaylistVideos playlistId={streamPlaylist.playlistId} videos={streamPlaylist.videos} recordings={eventRecordings(archiveEntries)} />
      </div>
    </section>
  );
}
