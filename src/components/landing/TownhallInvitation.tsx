import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/Button";
import { useEventClock } from "@/hooks/useEventClock";
import { localePath, useI18n } from "@/i18n";
import { TOWNHALL } from "@/lib/townhall";
import logo from "@/assets/region17-logo-white-gold.png.asset.json";

export function TownhallInvitation() {
  const { locale } = useI18n();
  const now = useEventClock();
  return <section className="landing-section townhall-invitation" aria-labelledby="townhall-title">
    <div className="landing-masthead townhall-masthead">
      <Link to={localePath(locale, "/")} aria-label="Region 17 Ghana home"><img className="townhall-logo" src={logo.url} width={1628} height={380} alt="Region 17 Ghana" /></Link>
      <nav aria-label="Featured event"><Button href={localePath(locale, "/program")} variant="inverse" size="lg" iconAfter="arrow-right">Program</Button></nav>
    </div>
    <div className="landing-event">
      <Link to={localePath(locale, "/events/townhall")} aria-label="Explore the Ghana Diaspora Community Town Hall">
        <img className="landing-photo" src={TOWNHALL.flyer} width={706} height={882} alt="Ghana Diaspora Community Town Hall flyer with Ambassador Victor Emmanuel Smith" />
      </Link>
      <div className="landing-details">
        <p className="r17-eyebrow">{now >= TOWNHALL.end ? "Past event" : "Friday, December 4, 2026"}</p>
        <h1 id="townhall-title" className="landing-title">{TOWNHALL.title}</h1>
        <p>{TOWNHALL.theme}</p>
        <p>With H.E. Victor Emmanuel Smith<br />Ambassador of Ghana to the United States</p>
        <p>Doors: 6:30 pm · Program: 7:00 pm to 9:00 pm Eastern</p>
        <p>Batten Hall, Rooms 302 and 304<br />Harvard Business School</p>
        <p>Presented by the Africa Business Club at Harvard Business School, in collaboration with the Ghana Association of Greater Boston.</p>
        <div className="program-links">
          {now < TOWNHALL.end && <Button href={TOWNHALL.rsvp} variant="gold" size="lg">RSVP on Luma ↗</Button>}
          <Link className="townhall-link" to={localePath(locale, "/program")}>See the program</Link>
          {now < TOWNHALL.end && <a className="townhall-link" href={`${localePath(locale, "/ask")}?event=${TOWNHALL.slug}`}>Submit a question</a>}
        </div>
        <Link className="townhall-link" to={localePath(locale, "/events/roundtables/boston")}>Watch the Boston roundtable ↗</Link>
        <Link className="townhall-link" to={localePath(locale, "/events")}>All events</Link>
      </div>
    </div>
  </section>;
}