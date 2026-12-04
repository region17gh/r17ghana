import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Badge, Field, Textarea } from "@/design-system/region-17-ghana-design-system-e3e62f";
import type { FollowUp, ReviewState } from "@/hooks/useEventQuestionQueue";

export interface QueueRow {
  id: string; first_name: string; last_name: string; question: string; reply_email: string | null; is_in_meeting: boolean;
  state: string; follow_up_state: string; created_at: string; publish: boolean; showName: boolean; emailReply: boolean; support: number;
  replies: { body: string; state: string; created_at: string }[];
}

export function QueueItem({ row, busy, locked, onSave, onReply }: { row: QueueRow; busy: boolean; locked: boolean;
  onSave: (id: string, s: ReviewState, f: FollowUp) => Promise<void>; onReply: (id: string, body: string, key: string) => Promise<boolean> }) {
  const [body, setBody] = useState("");
  const [key] = useState(() => crypto.randomUUID());
  const follow = row.follow_up_state as FollowUp;
  const time = new Date(row.created_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return <li className="ask-queue-item">
    <p className="ask-board-question">{row.question}</p>
    <p className="program-meta">{row.first_name} {row.last_name} · {time} · {row.is_in_meeting ? "In the room" : "Wants a reply"} · {row.support} support</p>
    <p className="program-meta">
      <Badge tone={row.state === "pending" ? "gold" : "neutral"}>{row.state}</Badge>{" "}
      {row.publish ? (row.showName ? "May publish with first name" : "May publish anonymously") : "Private: not for the board"}
      {row.emailReply && row.reply_email ? ` · Reply to ${row.reply_email}` : ""}
    </p>
    <div className="program-links">
      {row.publish && row.state !== "approved" && <Button size="lg" disabled={locked} onClick={() => void onSave(row.id, "approved", follow)}>Approve for board</Button>}
      {row.state !== "discussed" && <Button size="lg" variant="secondary" disabled={locked} onClick={() => void onSave(row.id, "discussed", follow)}>Mark discussed</Button>}
      {row.state !== "rejected" && <Button size="lg" variant="ghost" disabled={locked} onClick={() => void onSave(row.id, "rejected", follow)}>Reject</Button>}
      {row.state !== "pending" && <Button size="lg" variant="ghost" disabled={locked} onClick={() => void onSave(row.id, "pending", follow)}>Back to incoming</Button>}
      {follow !== "needed" && <Button size="lg" variant="ghost" disabled={locked} onClick={() => void onSave(row.id, row.state as ReviewState, "needed")}>Flag for follow-up</Button>}
      {follow === "needed" && <Button size="lg" variant="ghost" disabled={locked} onClick={() => void onSave(row.id, row.state as ReviewState, "closed")}>Close follow-up</Button>}
    </div>
    {row.replies.map((r) => <p key={r.created_at} className="program-note">Reply {r.state}: {r.body}</p>)}
    {row.emailReply && row.reply_email && follow !== "replied" && <form className="program-ask" onSubmit={(e) => { e.preventDefault(); void onReply(row.id, body, key).then((ok) => { if (ok) setBody(""); }); }}>
      <Field label="Email reply"><Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} minLength={3} maxLength={5000} required disabled={busy} /></Field>
      <Button size="lg" type="submit" disabled={locked || body.trim().length < 3}>{busy ? "Sending" : "Send reply"}</Button>
    </form>}
  </li>;
}