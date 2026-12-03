import { Link } from "@tanstack/react-router";
import logo from "@/assets/region17-logo-navy-gold-512.png.asset.json";
import { Speakers } from "@/components/program/Speakers";
import { Button } from "@/components/ui/Button";
import { PanBand } from "@/design-system/region-17-ghana-design-system-e3e62f";
import { localePath, useI18n } from "@/i18n";
import { SPEAKERS } from "@/lib/program";
import type { Round } from "@/lib/rounds";
import { usePressArticleFocus } from "@/hooks/usePressArticleFocus";
import { BostonQuestions } from "@/components/program/BostonQuestions";
import { EventsInvitation } from "@/components/events/EventsInvitation";
import { FEATURED_EVENT } from "@/lib/event";
import { SummitCoverage } from "@/components/events/SummitCoverage";
import { PhotoGallery } from "@/components/events/PhotoGallery";
import { MoreVideos } from "@/components/program/Videos";
import { BOSTON_CLIPS, BOSTON_FEATURED, BOSTON_PHOTOS } from "@/lib/boston-recap";
import { RunOfShow } from "@/components/program/RunOfShow";
import { BOSTON_RUN_OF_SHOW, BOSTON_PROGRAM_DOWNLOADS, BOSTON_PROGRAM_ZONES } from "@/lib/boston-program";
import { AmbassadorSpotlight } from "@/components/program/AmbassadorSpotlight";

export function RoundProgram({ round, past }: { round: Round; past: boolean }) {
  const { locale, t } = useI18n();
  const heading = usePressArticleFocus(round.slug);
  const speakers = SPEAKERS.filter((s) => round.speakerIds.includes(s.id));
  return (
    <>
      <PanBand />
      <main className="program-page">
        <Link className="r17-page-logo" to={localePath(locale, "/")} aria-label="Region 17 home"><img src={logo.url} alt="Region 17" width={512} height={120} /></Link>
        <p className="r17-eyebrow program-eyebrow">{past ? "Past event" : "Upcoming event"}</p>
        <h1 ref={heading} tabIndex={-1} className="program-h1">{round.title}</h1>
        <p className="program-meta">{round.theme}</p>
        <p className="program-meta">{round.dateLine}</p>
        <address className="program-meta">{round.venue.join(", ")}</address>
        {!past && <><div className="program-links">
          <a href={round.rsvp} target="_blank" rel="noopener noreferrer" onClick={() => window.__lovableEvents?.track?.("project.boston_rsvp_clicked", {})}>
            <Button variant="primary" size="lg" tabIndex={-1}>RSVP to confirm your seat</Button>
          </a>
        </div>
        <p className="program-note">RSVP only. Seats are confirmed through the registration page.</p></>}

        {round.slug === "boston-2026" && <><AmbassadorSpotlight /><PhotoGallery list={BOSTON_PHOTOS} featuredIds={BOSTON_FEATURED} /><MoreVideos list={BOSTON_CLIPS} heading="From the room" id="boston-clips" /></>}

        <section className="program-section" aria-labelledby="about-h">
          <h2 id="about-h" className="program-h2">About the roundtable</h2>
          {round.about.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
        </section>

        <section className="program-section" aria-labelledby="partners-h">
          <h2 id="partners-h" className="program-h2">Presented by</h2>
          <ul>{round.partners.map((p) => { const partner = FEATURED_EVENT.partners.find((item) => item.name === p); return <li key={p}>{partner?.url ? <a href={partner.url} target="_blank" rel="noopener noreferrer">{p}</a> : p}</li>; })}</ul>
        </section>

        {speakers.length > 0 && <Speakers list={speakers} />}

        {round.slug === "boston-2026" ? <RunOfShow list={BOSTON_RUN_OF_SHOW} zones={BOSTON_PROGRAM_ZONES} pdfUrl={BOSTON_PROGRAM_DOWNLOADS.pdf} wordUrl={BOSTON_PROGRAM_DOWNLOADS.word} /> : <section className="program-section" aria-labelledby="ros-h">
          <h2 id="ros-h" className="program-h2">Run of show</h2>
          <p className="program-note">{past ? "The final run of show has not been published in this archive." : "The full run of show and speaker list will be posted here before the event."}</p>
        </section>}

        {round.slug === "boston-2026" && <BostonQuestions />}
        {round.slug === "boston-2026" && <SummitCoverage />}
        <section className="program-section" aria-labelledby="contact-h">
          <h2 id="contact-h" className="program-h2">Questions</h2>
          <p>Contact Region 17 at <a href={`mailto:${round.contact}`}>{round.contact}</a>.</p>
        </section>
        <EventsInvitation />

        <Link className="program-home-end" to={localePath(locale, "/")}>Back to Region 17 home</Link>
        <p className="r17-cite program-note">{t("legal.notAGovernmentDocument")}</p>
      </main>
    </>
  );
}
