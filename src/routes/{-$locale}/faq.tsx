import { createFileRoute } from "@tanstack/react-router";
import { DiasporaFaq } from "@/components/features/DiasporaFaq";

const title = "Diaspora FAQ | Region 17 Ghana";
const description = "Answers about Region 17 membership, registration, Ghana’s investment rules and how the African diaspora and allies can build businesses and connections in Ghana.";

export const Route = createFileRoute("/{-$locale}/faq")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://r17gh.com/faq" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://r17gh.com/faq" }],
  }),
  component: DiasporaFaq,
});