import { Player } from "@/components/program/Videos";
import { BOSTON_AMBASSADOR_SPEECH, BOSTON_AMBASSADOR_VIDEOS } from "@/lib/boston-ambassador";

export function AmbassadorSpotlight() {
  return (
    <section className="program-section ambassador-spotlight" aria-labelledby="ambassador-spotlight-h">
      <p className="r17-eyebrow program-eyebrow">Ambassador’s remarks</p>
      <h2 id="ambassador-spotlight-h" className="program-h2">H.E. Victor Emmanuel Smith</h2>
      <p className="program-meta">Ambassador of Ghana to the United States of America</p>
      <figure className="ambassador-feature">
        <Player v={BOSTON_AMBASSADOR_SPEECH} />
        <figcaption>
          <h3 className="program-h2">{BOSTON_AMBASSADOR_SPEECH.title}</h3>
          <p className="program-meta">{BOSTON_AMBASSADOR_SPEECH.length}. English captions on. Tap play to load.</p>
        </figcaption>
      </figure>
      <h3 className="r17-eyebrow program-eyebrow ambassador-highlights-h">Highlights</h3>
      <ul className="program-videos ambassador-videos">
        {BOSTON_AMBASSADOR_VIDEOS.map((video) => (
          <li key={video.id} className="program-video-item">
            <Player v={video} />
            <h4 className="program-h2">{video.title}</h4>
            <p className="program-meta">{video.length}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
