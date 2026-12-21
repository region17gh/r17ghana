import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { LinkRecovery } from "@/components/auth/LinkRecovery";
import { SiteFooter } from "@/components/site/SiteFooter";
import { localePath, useI18n } from "@/i18n";
import { clearLinkError, currentLinkError, type LinkProblem } from "@/lib/auth/linkError";

export const Route = createFileRoute("/{-$locale}/")({
  head: () => ({
    meta: [
      { title: "Join Region 17 Ghana | Free community membership" },
      { name: "description", content: "Join Region 17 Ghana, a free community for the global African diaspora, Ghanaians at home and abroad, continental Africans and allies." },
      { property: "og:title", content: "Join Region 17 Ghana" },
      { property: "og:description", content: "Add your name to Region 17 Ghana. Membership is free and open to all." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LocaleHome,
});

function LocaleHome() {
  const { locale, t } = useI18n();
  const navigate = useNavigate();
  const [linkProblem, setLinkProblem] = useState<LinkProblem | null>(null);

  // Read expired confirmation-link fragments before opening the join story.
  // Fragments never reach the server, so this navigation stays client-side.
  useEffect(() => {
    const failure = currentLinkError();
    if (failure) {
      setLinkProblem(failure.problem);
      clearLinkError();
      return;
    }
    void navigate({ to: localePath(locale, "/join"), replace: true });
  }, [locale, navigate]);

  if (!linkProblem) return null;

  return (
    <>
      <main>
        <h1>{t("meta.siteName")}</h1>
        <LinkRecovery problem={linkProblem} />
      </main>
      <SiteFooter />
    </>
  );
}
