import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/Button";
import { SiteFooter } from "@/components/site/SiteFooter";
import { localePath, useI18n } from "@/i18n";
import { usePressArticleFocus } from "@/hooks/usePressArticleFocus";
import { DIASPORA_TOPICS, type FaqLink } from "@/lib/diaspora-faq";
import logo from "@/assets/region17-logo-white-gold.png.asset.json";

function AnswerLink({ link }: { link: FaqLink }) {
  const { locale } = useI18n();
  if (link.href.startsWith("https://")) return <a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>;
  return <Link to={localePath(locale, link.href)}>{link.label}</Link>;
}

export function DiasporaFaq() {
  const { locale } = useI18n();
  const heading = usePressArticleFocus("diaspora-faq");
  return <>
    <header className="faq-masthead">
      <div className="faq-masthead-inner">
        <Link to={localePath(locale, "/")} aria-label="Region 17 Ghana home"><img className="townhall-logo" src={logo.url} width={1628} height={380} alt="Region 17 Ghana" /></Link>
        <Button href={localePath(locale, "/join")} variant="inverse" size="lg" iconAfter="arrow-right">Join Region 17</Button>
      </div>
    </header>
    <main className="program-page faq-page">
      <p className="r17-eyebrow program-eyebrow">Belonging, participation and practical next steps</p>
      <h1 ref={heading} tabIndex={-1} className="program-h1">Diaspora FAQ</h1>
      <p className="townhall-context">For the whole African diaspora, Ghanaians at home and abroad, continental Africans and allies. Clear answers about Region 17 and working with Ghana.</p>
      <nav className="program-links" aria-label="FAQ topics">
        {DIASPORA_TOPICS.map((topic) => <a key={topic.id} href={`#${topic.id}`}>{topic.title}</a>)}
      </nav>
      {DIASPORA_TOPICS.map((topic) => <section key={topic.id} className="program-section" aria-labelledby={topic.id}>
        <h2 id={topic.id} className="program-h2 faq-topic-heading">{topic.title}</h2>
        <p className="program-note">{topic.intro}</p>
        <div className="invest-faq">
          {topic.questions.map((item) => <details key={item.question} className="invest-faq-item faq-item">
            <summary className="invest-faq-q faq-question">{item.question}</summary>
            <div className="faq-answer">
              <p>{item.answer}</p>
              {item.links && <div className="program-links">{item.links.map((link) => <AnswerLink key={link.href} link={link} />)}</div>}
              {item.source && <p className="r17-cite">Source: <AnswerLink link={item.source} /></p>}
            </div>
          </details>)}
        </div>
      </section>)}
      <section className="program-section" aria-labelledby="faq-contact">
        <h2 id="faq-contact" className="program-h2">Still have a question?</h2>
        <p>Contact <a href="mailto:info@r17gh.com">info@r17gh.com</a> or share a business idea through our investment enquiry form.</p>
        <div className="program-links"><Button href={localePath(locale, "/invest")} variant="gold" size="lg" iconAfter="arrow-right">Investment enquiry</Button><Link to={localePath(locale, "/program")}>See the current program →</Link></div>
        <p className="r17-cite">Investment guidance checked against GIPA’s official 2026 announcement on December 4, 2026. This page is general information, not legal, tax, immigration or investment advice. Rules can change; confirm your circumstances with the relevant authority and an independent qualified adviser.</p>
      </section>
    </main>
    <SiteFooter />
  </>;
}