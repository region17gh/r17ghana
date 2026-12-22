import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import logo from "@/assets/region17-logo-navy-gold-512.png.asset.json";
import { RunOfShow } from "@/components/program/RunOfShow";
import { Speakers } from "@/components/program/Speakers";
import { AskEvent } from "@/components/program/AskEvent";
import { MainVideo, MoreVideos } from "@/components/program/Videos";
import { PanBand } from "@/design-system/region-17-ghana-design-system-e3e62f";
import { localePath, useI18n } from "@/i18n";
import { eventPhase } from "@/lib/event";
import { MAIN_VIDEO, MORE_VIDEOS } from "@/lib/program-videos";
import { RECAP_CLIP, RECAP_PHOTOS, TESTIMONIALS } from "@/lib/chicago-recap";
import { PhotoGallery } from "@/components/events/PhotoGallery";
import { Press } from "@/components/events/Press";
import { PROGRAM_MC, PROGRAM_PLACE, PROGRAM_TITLE, RUN_OF_SHOW, SPEAKERS } from "@/lib/program";

const TITLE = "Chicago recap | U.S. and Ghana Business and Investment Roundtable | Region 17";
const DESC = "Photos, press, speakers, videos and run of show for the November 12, 2026 roundtable at mHUB, Chicago. In person and online.";

export const Route = createFileRoute("/{-$locale}/events/roundtables/chicago")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: "Event program: speakers and run of show" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProgramPage,
});

function ProgramPage() {
  const { locale, t } = useI18n();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const [past, setPast] = useState(false);
  useEffect(() => setPast(eventPhase(Date.now()) === "past"), []);
  return (
    <>
      <PanBand />
      <main className="program-page">
        <Link className="r17-page-logo" to={localePath(locale, "/")} aria-label="Region 17 home"><img src={logo.url} alt="Region 17" width={512} height={120} /></Link>
        <p className="r17-eyebrow program-eyebrow">Past event, Chicago</p>
        <h1 ref={heading} tabIndex={-1} className="program-h1">{PROGRAM_TITLE}</h1>
        <p className="program-meta">{PROGRAM_PLACE}</p>
        <p className="program-meta">{PROGRAM_MC}</p>
        <nav className="program-links" aria-label="Event links">
          {past ? <Link to={localePath(locale, "/program/thank-you")}>Thank you for attending: videos and downloads</Link> : <Link to={localePath(locale, "/live")}>Watch online</Link>}
        </nav>
        <PhotoGallery list={RECAP_PHOTOS} />
        <MoreVideos list={TESTIMONIALS} heading="What guests said" id="testimonials" />
        <RunOfShow list={RUN_OF_SHOW} pdfUrl="/downloads/run-of-show.pdf" />
        <Speakers list={SPEAKERS} />
        <MainVideo video={MAIN_VIDEO} />
        <MoreVideos list={[RECAP_CLIP, ...MORE_VIDEOS]} />
        <Press />
        <AskEvent />
        <Link className="program-home-end" to={localePath(locale, "/events")}>All Region 17 events</Link>
        <p className="r17-cite program-note">{t("legal.notAGovernmentDocument")}</p>
      </main>
    </>
  );
}
