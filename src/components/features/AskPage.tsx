import { Link } from "@tanstack/react-router";
import { useNavigate } from "@tanstack/react-router";
import { Field, PanBand, Select } from "@/design-system/region-17-ghana-design-system-e3e62f";
import { AskForm } from "@/components/features/AskForm";
import { QuestionBoard } from "@/components/features/QuestionBoard";
import { useAskDevice } from "@/hooks/useAskDevice";
import { useEventClock } from "@/hooks/useEventClock";
import { usePressArticleFocus } from "@/hooks/usePressArticleFocus";
import { askEvents, GENERAL_SLUG } from "@/lib/ask";

export function AskPage({ eventSlug }: { eventSlug: string }) {
  const now = useEventClock();
  const navigate = useNavigate();
  const heading = usePressArticleFocus("ask");
  const { device, markSupported } = useAskDevice();
  const events = askEvents(now);
  const options = events.some((e) => e.slug === eventSlug) ? events : [{ slug: eventSlug, label: "Selected event" }, ...events];
  return <>
    <PanBand />
    <main className="program-page">
      <p className="r17-eyebrow program-eyebrow">Questions</p>
      <h1 ref={heading} tabIndex={-1} className="program-h1">Ask Region 17</h1>
      <p className="program-lede">Send a question for an event you are attending, or ask us anything and we will reply by email. The team reads every question.</p>
      <Field label="Which event is your question about?">
        <Select value={eventSlug} options={options.map((e) => ({ value: e.slug, label: e.label }))}
          onChange={(e) => void navigate({ to: "/{-$locale}/ask", params: (p) => p, search: { event: e.target.value }, replace: true })} />
      </Field>
      <AskForm key={eventSlug} eventSlug={eventSlug} receipt={device?.receipt} />
      {eventSlug !== GENERAL_SLUG && <QuestionBoard eventSlug={eventSlug} voter={device?.voter} supported={device?.supported ?? []} onSupported={markSupported} />}
      <p className="program-note">Questions about citizenship, right of abode or the Ghana Card are for Ghana's Diaspora Affairs Office or the Ministry of the Interior. <Link to="/{-$locale}/faq" params={(p) => p}>Diaspora FAQ</Link></p>
    </main>
  </>;
}