import { ClientOnly, Link, createFileRoute } from "@tanstack/react-router";
import logo from "@/assets/region17-logo-navy-gold-512.png.asset.json";
import { Suspense, lazy, useEffect, useRef, useState } from "react";

import { PanBand } from "@/design-system/region-17-ghana-design-system-e3e62f";
import { localePath, useI18n } from "@/i18n";
import { getZoomJoin, type ZoomJoin } from "@/lib/zoom.functions";
import { BostonQuestions } from "@/components/program/BostonQuestions";

const ZoomRoom = lazy(() => import("@/components/live/ZoomRoom"));

export const Route = createFileRoute("/{-$locale}/live")({
  head: () => ({
    meta: [
      { title: "Watch online | Boston-Ghana Investment Roundtable | Region 17" },
      { name: "description", content: "Watch the Boston-Ghana Investment Roundtable on 3 December 2026, submit questions for the speakers and view approved guest questions." },
      { property: "og:title", content: "Watch the Boston-Ghana Investment Roundtable online" },
      { property: "og:description", content: "Attend the Boston roundtable from your browser and submit questions for the speakers. No sign-up needed." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LivePage,
});

function LivePage() {
  const { locale, t } = useI18n();
  const heading = useRef<HTMLHeadingElement>(null);
  const [join, setJoin] = useState<ZoomJoin | null>(null);
  useEffect(() => {
    heading.current?.focus();
    getZoomJoin().then(setJoin, () => setJoin({ ready: false }));
  }, []);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <PanBand />
      <main style={{ flexGrow: 1, width: "100%", maxWidth: "var(--page-max)", marginInline: "auto", paddingBlock: "var(--space-10)", paddingInline: "var(--space-6)", display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
        <Link className="r17-page-logo" to={localePath(locale, "/")} aria-label="Region 17 home"><img src={logo.url} alt="Region 17" width={512} height={120} /></Link>
        <p className="r17-eyebrow" style={{ margin: "var(--space-0)", color: "var(--gold-700)" }}>{t("virtual.eyebrow")}</p>
        <h1 ref={heading} tabIndex={-1} style={{ margin: "var(--space-0)", font: "var(--type-section)" }}>{t("virtual.pageTitle")}</h1>
        <p style={{ margin: "var(--space-0)", maxWidth: "var(--measure-prose)" }}>{t("virtual.howTo")}</p>
        {join === null ? (
          <p role="status">{t("virtual.loading")}</p>
        ) : join.ready ? (
          <div className="live-session">
            <div className="live-stream">
            <ClientOnly fallback={<p>{t("virtual.loading")}</p>}>
              <Suspense fallback={<p role="status">{t("virtual.loading")}</p>}>
                <ZoomRoom join={join} />
              </Suspense>
            </ClientOnly>
            <a href={join.appUrl} target="_blank" rel="noopener noreferrer">{t("virtual.appLink")}</a>
            </div>
            <div className="live-questions"><BostonQuestions /></div>
          </div>
        ) : (
          <p role="status">{t("virtual.notReady")}</p>
        )}
        <Link to={localePath(locale, "/program")}>See the program</Link>
        <Link to={localePath(locale, "/")}>{t("virtual.back")}</Link>
        <p className="r17-cite" style={{ margin: "var(--space-0)", maxWidth: "var(--measure-narrow)" }}>{t("legal.notAGovernmentDocument")}</p>
      </main>
    </div>
  );
}
