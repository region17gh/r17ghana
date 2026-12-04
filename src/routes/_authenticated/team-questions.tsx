import { Link, createFileRoute } from "@tanstack/react-router";
import { EventQuestionQueue } from "@/components/features/EventQuestionQueue";
import { Button } from "@/components/ui/Button";
import { useAdminAccess } from "@/hooks/useAdminAccess";
import { usePressArticleFocus } from "@/hooks/usePressArticleFocus";
import { defaultAskEvent } from "@/lib/ask";

export const Route = createFileRoute("/_authenticated/team-questions")({
  head: () => ({ meta: [
    { title: "Event questions | Region 17 Ghana" },
    { name: "description", content: "Private team dashboard for reviewing event questions." },
    { property: "og:title", content: "Event questions | Region 17 Ghana" },
    { property: "og:description", content: "Private question review for Region 17 event hosts." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: QuestionsPage,
});

function QuestionsPage() {
  const heading = usePressArticleFocus("questions");
  const f = useAdminAccess(false);
  return <main className="events-hub">
    <div className="program-links"><Link to="/admin">Publication panel</Link><Link to="/{-$locale}/ask" params={{ locale: undefined }} search={{ event: undefined }}>Open the public question page</Link>
      <Button size="lg" variant="secondary" onClick={() => void f.signOut()}>Sign out</Button></div>
    <h1 ref={heading} tabIndex={-1} className="program-h1">Event questions</h1>
    <p className="program-lede">New questions appear here as they arrive. Only questions the guest allowed to publish can go on the public board.</p>
    <EventQuestionQueue initialEvent={defaultAskEvent(Date.now())} />
  </main>;
}