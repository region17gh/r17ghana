import { createFileRoute } from "@tanstack/react-router";
import { RoundProgram } from "@/components/program/RoundProgram";
import { useEventClock } from "@/hooks/useEventClock";
import { currentRound } from "@/lib/rounds";
import { TownhallProgram } from "@/components/events/TownhallProgram";
import { TOWNHALL } from "@/lib/townhall";
import { TOWNHALL_COVER } from "@/lib/townhall-recap";

export const Route = createFileRoute("/{-$locale}/program")({
  head: () => {
    const round = currentRound(Date.now());
    const title = `Program | ${round.title} | Region 17`;
    const description = `${round.dateLine}: ${round.theme}.`;
    return { meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      ...(round.slug === TOWNHALL.slug ? [
        { property: "og:image", content: TOWNHALL_COVER },
        { name: "twitter:image", content: TOWNHALL_COVER },
      ] : []),
      { name: "twitter:card", content: "summary" },
    ] };
  },
  component: CurrentProgram,
});

function CurrentProgram() {
  const now = useEventClock();
  const round = currentRound(now);
  if (round.slug === TOWNHALL.slug) return <TownhallProgram past={now >= round.end} />;
  return <RoundProgram round={round} past={now >= round.end} />;
}
