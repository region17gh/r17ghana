import { Button } from "@/components/ui/Button";
import { Badge } from "@/design-system/region-17-ghana-design-system-e3e62f";
import { useQuestionBoard } from "@/hooks/useQuestionBoard";

export function QuestionBoard({ eventSlug, voter, supported, onSupported }: { eventSlug: string; voter: string | undefined; supported: readonly string[]; onSupported: (id: string) => void }) {
  const b = useQuestionBoard(eventSlug, voter, onSupported);
  return <section className="program-section" aria-labelledby="ask-board-h">
    <h2 id="ask-board-h" className="program-h2">Question board</h2>
    <p className="program-meta">Questions the team has approved, most supported first. Support a question you want answered; there is no vote down.</p>
    {b.board.isPending ? <p role="status">Loading questions...</p> : b.board.error ? <p role="alert">The board is unavailable right now. You can still submit a question.</p> :
      !b.board.data.length ? <p className="program-note">No questions are on the board yet.</p> :
      <ol className="ask-board">{b.board.data.map((q) => {
        const done = supported.includes(q.id);
        return <li key={q.id} className="ask-board-item">
          <p className="ask-board-question">{q.question}</p>
          <p className="program-meta">{q.display_name}{q.state === "discussed" && <> · <Badge tone="verified">Discussed</Badge></>}</p>
          <div className="ask-board-support">
            <span className="ask-count" aria-label={`${q.support_count} supporters`}>{q.support_count}</span>
            <Button size="lg" variant={done ? "ghost" : "secondary"} disabled={done || Boolean(b.busy) || !voter} onClick={() => void b.back(q.id)}>{done ? "Supported" : "Support"}</Button>
          </div>
        </li>;
      })}</ol>}
    <p role="status" className="program-note">{b.message}</p>
  </section>;
}