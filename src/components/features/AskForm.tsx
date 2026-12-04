import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, Radio, Textarea } from "@/design-system/region-17-ghana-design-system-e3e62f";
import { useAskForm } from "@/hooks/useAskForm";
import { AskSaved } from "@/components/features/AskSaved";

export function AskForm({ eventSlug, receipt }: { eventSlug: string; receipt: string | undefined }) {
  const f = useAskForm(eventSlug, receipt);
  const { form } = f;
  const reply = f.general || !form.inMeeting || form.emailReply;
  return <>
    <form className="program-ask" onSubmit={(e) => { e.preventDefault(); void f.submit(); }} noValidate>
      {!f.general && <fieldset className="ask-choices">
        <legend className="program-h2 ask-legend">How are you asking?</legend>
        <Radio name="ask-mode" checked={form.inMeeting} onChange={() => f.set("inMeeting", true)} label="I am at this event" description="Your question goes to the hosts for the discussion. Email is optional." />
        <Radio name="ask-mode" checked={!form.inMeeting} onChange={() => f.set("inMeeting", false)} label="I would like a reply by email" description="We will respond to the email address you give us." />
      </fieldset>}
      <div className="ask-names">
        <Field label="First name" required><Input autoComplete="given-name" value={form.firstName} onChange={(e) => f.set("firstName", e.target.value)} maxLength={100} required disabled={f.busy} /></Field>
        <Field label="Last name" required><Input autoComplete="family-name" value={form.lastName} onChange={(e) => f.set("lastName", e.target.value)} maxLength={100} required disabled={f.busy} /></Field>
      </div>
      <Field label="Your question" required><Textarea value={form.question} onChange={(e) => f.set("question", e.target.value)} rows={4} minLength={3} maxLength={2000} required disabled={f.busy} /></Field>
      {!f.general && form.inMeeting && <Checkbox checked={form.emailReply} onChange={(v) => f.set("emailReply", v)} disabled={f.busy} label="I would also like a reply by email (optional)" />}
      {reply && <Field label="Email" required hint="Used only to reply to this question. We will respond as soon as we can; we cannot promise a time.">
        <Input type="email" autoComplete="email" value={form.email} onChange={(e) => f.set("email", e.target.value)} maxLength={254} required disabled={f.busy} />
      </Field>}
      {!f.general && <>
        <Checkbox checked={form.publish} onChange={(v) => f.set("publish", v)} disabled={f.busy} label="Show my question on the public question board after the team reviews it" description="Unchecked, your question stays private with the team." />
        <Checkbox checked={form.showFirstName} onChange={(v) => f.set("showFirstName", v)} disabled={f.busy || !form.publish} label="Show my first name with it" description="Otherwise it appears as Anonymous. Your last name and email are never shown." />
      </>}
      {f.general && <p className="program-note">General questions stay private with the team. We will reply by email.</p>}
      <div role="alert">{f.error && <p className="ask-error">{f.error}</p>}</div>
      <Button size="lg" type="submit" disabled={f.busy || !f.ready}>{f.busy ? "Sending" : "Submit question"}</Button>
    </form>
    <div role="status" aria-live="polite">{f.saved && <AskSaved saved={f.saved} busy={f.busy} onWithdraw={(p) => void f.withdraw(p)} />}</div>
  </>;
}