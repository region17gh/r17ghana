import { Button } from "@/components/ui/Button";
import type { SavedQuestion } from "@/hooks/useAskForm";

type Purpose = "publish_question" | "display_first_name" | "email_reply";

export function AskSaved({ saved, busy, onWithdraw }: { saved: SavedQuestion; busy: boolean; onWithdraw: (p: Purpose) => void }) {
  return <div className="ask-saved">
    <p className="program-h2">Your question has been received.</p>
    <p>The team will see it now. {saved.publish ? "It appears on the board below only after review." : "It stays private with the team."}
      {saved.emailReply ? " We will respond by email." : ""}</p>
    {(saved.publish || saved.showFirstName || saved.emailReply) && <div className="program-links">
      {saved.publish && <Button size="lg" variant="secondary" disabled={busy} onClick={() => onWithdraw("publish_question")}>Keep it off the public board</Button>}
      {saved.showFirstName && <Button size="lg" variant="secondary" disabled={busy} onClick={() => onWithdraw("display_first_name")}>Hide my first name</Button>}
      {saved.emailReply && <Button size="lg" variant="ghost" disabled={busy} onClick={() => onWithdraw("email_reply")}>No email reply, thanks</Button>}
    </div>}
  </div>;
}