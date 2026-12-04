import { useState } from "react";
import { Field, Select } from "@/design-system/region-17-ghana-design-system-e3e62f";
import { QueueItem } from "@/components/features/QueueItem";
import { useEventQuestionQueue } from "@/hooks/useEventQuestionQueue";
import { askEvents } from "@/lib/ask";

const FILTERS = [
  { value: "incoming", label: "Incoming" }, { value: "approved", label: "On the board" }, { value: "discussed", label: "Discussed" },
  { value: "followup", label: "Email follow-up needed" }, { value: "rejected", label: "Rejected or archived" }, { value: "all", label: "All" },
];

export function EventQuestionQueue({ initialEvent }: { initialEvent: string }) {
  const [eventSlug, setEvent] = useState(initialEvent);
  const [filter, setFilter] = useState("incoming");
  const [byVotes, setByVotes] = useState(false);
  const q = useEventQuestionQueue(eventSlug);
  const rows = (q.queue.data ?? []).filter((r) => filter === "all" || (filter === "incoming" && r.state === "pending")
    || (filter === "followup" && r.follow_up_state === "needed") || (filter === "rejected" && (r.state === "rejected" || r.state === "archived")) || r.state === filter);
  const sorted = byVotes ? [...rows].sort((a, b) => b.support - a.support) : rows;
  const pending = (q.queue.data ?? []).filter((r) => r.state === "pending").length;
  return <div className="invest-stack">
    <div className="ask-names">
      <Field label="Event"><Select value={eventSlug} onChange={(e) => setEvent(e.target.value)} options={askEvents(Date.now()).map((e) => ({ value: e.slug, label: e.label }))} /></Field>
      <Field label="Show"><Select value={filter} onChange={(e) => setFilter(e.target.value)} options={FILTERS} /></Field>
      <Field label="Order"><Select value={byVotes ? "votes" : "new"} onChange={(e) => setByVotes(e.target.value === "votes")} options={[{ value: "new", label: "Newest first" }, { value: "votes", label: "Most supported" }]} /></Field>
    </div>
    <p className="program-meta" aria-live="polite">{pending} waiting for review · updates live</p>
    {q.queue.isPending ? <p role="status">Loading questions...</p> : q.queue.error ? <p role="alert">{q.queue.error.message}</p> :
      !sorted.length ? <p className="program-note">No questions here yet.</p> :
      <ol className="ask-queue">{sorted.map((r) => <QueueItem key={r.id} row={r} busy={q.busy === r.id} locked={Boolean(q.busy)} onSave={q.save} onReply={q.sendReply} />)}</ol>}
    <p role="status">{q.message}</p>
  </div>;
}