import { createFileRoute } from "@tanstack/react-router";
import { TownhallProgram } from "@/components/events/TownhallProgram";
import { useEventClock } from "@/hooks/useEventClock";
import { TOWNHALL } from "@/lib/townhall";
import { TOWNHALL_COVER } from "@/lib/townhall-recap";

export const Route = createFileRoute("/{-$locale}/events/townhall")({
  head: () => ({ meta: [
    { title: "Ghana Diaspora Community Town Hall | Region 17 Ghana events" },
    { name: "description", content: TOWNHALL.about[0] },
    { property: "og:title", content: TOWNHALL.title },
    { property: "og:description", content: TOWNHALL.about[0] },
    { property: "og:type", content: "website" },
    { property: "og:image", content: TOWNHALL_COVER },
    { name: "twitter:image", content: TOWNHALL_COVER },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: TownhallEvent,
});

function TownhallEvent() {
  const now = useEventClock();
  return <TownhallProgram past={now >= TOWNHALL.end} />;
}