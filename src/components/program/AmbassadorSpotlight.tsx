import { Player } from "@/components/program/Videos";
import { BOSTON_AMBASSADOR_VIDEOS } from "@/lib/boston-ambassador";

export function AmbassadorSpotlight() {
  return (
    <section className="program-section ambassador-spotlight" aria-labelledby="ambassador-spotlight-h">
      <p className="r17-eyebrow program-eyebrow">Ambassador’s remarks</p>
      <h2 id="ambassador-spotlight-h" className="program-h2">H.E. Victor Emmanuel Smith</h2>
      <p className="program-meta">Ambassador of Ghana to the United States of America</p>
      <ul className="program-videos ambassador-videos">
        {BOSTON_AMBASSADOR_VIDEOS.map((video) => (
          <li key={video.id} className="program-video-item">
            <Player v={video} />
            <h3 className="program-h2">{video.title}</h3>
            <p className="program-meta">{video.length}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}