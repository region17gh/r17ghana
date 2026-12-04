import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { isPreviewHost } from "@/lib/preview-host";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    // On the project's own preview hosts the owner opens the question dashboard
    // before publishing. The published site keeps this gate, and every other
    // signed-in screen keeps its own server-side permission checks.
    const preview = typeof window !== "undefined" && isPreviewHost(window.location.hostname);
    if (preview && location.pathname.startsWith("/team-questions")) return;
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/{-$locale}/signin", params: { locale: undefined } });
  },
  component: Outlet,
});