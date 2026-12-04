import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { AskPage } from "@/components/features/AskPage";
import { defaultAskEvent, isKnownAskEvent } from "@/lib/ask";

const title = "Ask a question | Region 17 Ghana";
const description = "Submit a question for a Region 17 event or ask the team directly. Approved event questions appear on a live board guests can support.";

export const Route = createFileRoute("/{-$locale}/ask")({
  validateSearch: z.object({ event: z.string().max(80).optional() }),
  head: () => ({
    meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: "website" }, { property: "og:url", content: "https://r17gh.com/ask" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://r17gh.com/ask" }],
  }),
  component: AskRoute,
});

function AskRoute() {
  const { event } = Route.useSearch();
  const slug = event && isKnownAskEvent(event) ? event : defaultAskEvent(Date.now());
  return <AskPage eventSlug={slug} />;
}