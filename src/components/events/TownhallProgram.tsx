import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/Button";
import { PanBand } from "@/design-system/region-17-ghana-design-system-e3e62f";
import { usePressArticleFocus } from "@/hooks/usePressArticleFocus";
import { localePath, useI18n } from "@/i18n";
import { TOWNHALL } from "@/lib/townhall";
import { PhotoGallery } from "@/components/events/PhotoGallery";
import { TOWNHALL_FEATURED, TOWNHALL_PHOTOS } from "@/lib/townhall-recap";
import { TownhallRoundtable } from "@/components/events/TownhallRoundtable";

export function TownhallProgram({ past }: { past: boolean }) {
  const { locale, t } = useI18n();
  const heading = usePressArticleFocus(TOWNHALL.slug);
  return <>
    <PanBand />
    <main className="program-page">
      <p className="r17-eyebrow program-eyebrow">{past ? "Past event" : "Community forum"}</p>
      <h1 ref={heading} tabIndex={-1} className="program-h1">{TOWNHALL.title}</h1>
      <p className="program-meta">{TOWNHALL.theme}</p>
      <p className="program-meta">{TOWNHALL.dateLine}</p>
      <address className="program-meta">{TOWNHALL.venue.join(", ")}</address>
      <p className="program-note">Doors open at 6:30 pm Eastern. Program starts at 7:00 pm.</p>
      {!past && <div className="program-links"><Button href={TOWNHALL.rsvp} variant="gold" size="lg">RSVP on Luma ↗</Button></div>}
      <section className="program-section program-speakers" aria-label="Event flyer and description">
        <a href={TOWNHALL.flyer} target="_blank" rel="noopener noreferrer" aria-label="Open the town hall flyer">
          <img className="landing-photo" src={TOWNHALL.flyer} width={706} height={882} alt="Town hall flyer featuring H.E. Victor Emmanuel Smith, December 4 at Harvard Business School" />
        </a>
        <div className="program-bio">
          <h2 className="program-h2">About the town hall</h2>
          {TOWNHALL.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <h2 className="program-h2">Presented by</h2>
          <ul>{TOWNHALL.partners.map((partner) => <li key={partner}>{partner}</li>)}</ul>
          <p className="program-note">Africa Business Club is a student club at Harvard Business School.</p>
          <h2 className="program-h2">Featured speaker</h2>
          <p>H.E. Victor Emmanuel Smith<br />Ambassador of Ghana to the United States</p>
        </div>
      </section>
      <PhotoGallery list={TOWNHALL_PHOTOS} featuredIds={TOWNHALL_FEATURED} />
      <TownhallRoundtable />
      <section className="program-section">
        <h2 className="program-h2">Stay connected</h2>
        <p>Contact Region 17 at <a href={`mailto:${TOWNHALL.contact}`}>{TOWNHALL.contact}</a>.</p>
        <div className="program-links">
          <Link to={localePath(locale, "/events/roundtables/boston")}>Watch the Boston roundtable</Link>
          <Link to={localePath(locale, "/events")}>All events</Link>
          <Link to={localePath(locale, "/invest")}>Investment enquiries</Link>
          <Link to={localePath(locale, "/faq")}>Diaspora FAQ</Link>
        </div>
      </section>
      <p className="r17-cite program-note">{t("legal.notAGovernmentDocument")}</p>
    </main>
  </>;
}