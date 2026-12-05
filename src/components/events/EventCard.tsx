import { Link } from "@tanstack/react-router";
import { Card, Badge } from "@/design-system/region-17-ghana-design-system-e3e62f";
import { localePath, useI18n } from "@/i18n";
import type { EventEntry } from "@/lib/boston";
import bostonFlyer from "@/assets/boston-ghana-investment-roundtable-flyer.jpg.asset.json";
import { BOSTON_COVER } from "@/lib/boston-recap";
import chicagoPhoto from "@/assets/events/chicago-photos/aa-group-photo-1600.jpg.asset.json";
import { TOWNHALL } from "@/lib/townhall";
import { TOWNHALL_COVER } from "@/lib/townhall-recap";

export function EventCard({ event }: { event: EventEntry }) {
  const { locale } = useI18n();
  const boston = event.slug === "boston-2026";
  const townhall = event.slug === TOWNHALL.slug;
  return <Card elevation={1} padding="var(--space-0)">
    <article className="event-card-layout">
      <Link className="event-card-image-link" to={localePath(locale, event.href)} aria-label={`Open ${event.title}`}>
        {townhall ? <img className="event-card-photo" src={TOWNHALL_COVER} alt="Ambassador Victor Emmanuel Smith speaking at Harvard Business School" loading="lazy" /> : boston && event.upcoming
          ? <img className="event-card-flyer" src={bostonFlyer.url} alt="Boston-Ghana Investment Roundtable event flyer" loading="lazy" />
          : <img className="event-card-photo" src={boston ? BOSTON_COVER : chicagoPhoto.url} alt={boston ? "Guests at the Boston roundtable" : "Guests at the Chicago roundtable"} loading="lazy" />}
      </Link>
      <div className="event-card-copy">
        <div><Badge tone={event.upcoming ? "gold" : "neutral"}>{event.upcoming ? "Upcoming" : "Past event"}</Badge></div>
        <p className="event-card-city">{townhall ? "Harvard Business School" : boston ? "Boston" : "Chicago"}</p>
        <h3><Link to={localePath(locale, event.href)}>{event.title}</Link></h3>
        <p className="event-card-date">{event.when}</p>
        <p className="event-card-place">{event.where}</p>
        <p>{townhall ? TOWNHALL.theme : event.upcoming ? "Ghana and Massachusetts: trade, investment and institutional partnerships." : (boston ? "Photos and moments from our Boston gathering." : "The conversations, guest perspectives and moments from our Chicago gathering.")}</p>
        <Link className="event-card-open" to={localePath(locale, event.href)}>{townhall ? "Explore the town hall" : event.upcoming ? "Explore the roundtable" : "Revisit the roundtable"}<span aria-hidden="true">↗</span></Link>
      </div>
    </article>
  </Card>;
}