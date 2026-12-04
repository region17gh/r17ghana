import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/Button";
import { localePath, useI18n } from "@/i18n";
import { BOSTON_AMBASSADOR_SPEECH } from "@/lib/boston-ambassador";
import { BOSTON_GIPA_PRESENTATION } from "@/lib/boston-recap";

export function TownhallRoundtable() {
  const { locale } = useI18n();
  const recordings = [
    { video: BOSTON_AMBASSADOR_SPEECH, hash: "ambassador-spotlight-h", title: "Beyond remittances", description: "Hear H.E. Victor Emmanuel Smith on the diaspora’s contribution and building businesses, industries and institutions.", action: "Watch the Ambassador" },
    { video: BOSTON_GIPA_PRESENTATION, hash: "gipa-presentation-h", title: "A closer look at investment", description: "The Ghana Investment Promotion Authority presents Ghana’s investment rules and opportunities for businesses.", action: "Watch the GIPA presentation" },
  ];

  return <section className="program-section" aria-labelledby="townhall-roundtable-h">
    <p className="r17-eyebrow program-eyebrow">From the roundtable to the forum</p>
    <h2 id="townhall-roundtable-h" className="program-h2">Keep the conversation going</h2>
    <p className="townhall-context">The December 3 Boston-Ghana Investment Roundtable brought business and diaspora voices together. Tonight’s forum opens that conversation to the wider African diaspora, students and allies. Watch a conversation from the day before, then bring your own perspective.</p>
    <div className="townhall-recordings">
      {recordings.map(({ video, hash, title, description, action }) => <article key={video.id} className="townhall-recording">
        <Link to={localePath(locale, "/events/roundtables/boston")} hash={hash} aria-label={action}>
          <img className="program-video" src={video.poster} width={1280} height={720} loading="lazy" alt={action === "Watch the Ambassador" ? "Ambassador Victor Emmanuel Smith speaking at the Boston roundtable" : "GIPA presentation at the Boston roundtable"} />
        </Link>
        <p className="program-meta">December 3, 2026 · <span className="townhall-duration">{video.length}</span> · English captions</p>
        <h3 className="program-h2">{title}</h3>
        <p>{description}</p>
        <div className="program-links"><Button href={`${localePath(locale, "/events/roundtables/boston")}#${hash}`} variant="secondary" size="lg" icon="play">{action}</Button></div>
      </article>)}
    </div>
    <div className="program-links">
      <Link to={localePath(locale, "/events/roundtables/boston")}>Explore the Boston recap ↗</Link>
      <Link to={localePath(locale, "/invest")}>Discuss an investment idea ↗</Link>
      <Link to={localePath(locale, "/join")}>Join Region 17, free ↗</Link>
    </div>
  </section>;
}