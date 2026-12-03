import { Player } from "@/components/program/Videos";
import { BOSTON_GIPA_PRESENTATION } from "@/lib/boston-recap";

export function GipaPresentation() {
  return (
    <section className="program-section" aria-labelledby="gipa-presentation-h">
      <p className="r17-eyebrow program-eyebrow">Ghana Investment Promotion Authority</p>
      <h2 id="gipa-presentation-h" className="program-h2">{BOSTON_GIPA_PRESENTATION.title}</h2>
      <Player v={BOSTON_GIPA_PRESENTATION} />
      <p className="program-meta">{BOSTON_GIPA_PRESENTATION.length}. Recorded at the Boston-Ghana Investment Roundtable, 3 December 2026.</p>
    </section>
  );
}