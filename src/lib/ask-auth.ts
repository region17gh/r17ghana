import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { isPreviewHost } from "@/lib/preview-host";
import type { Database } from "@/integrations/supabase/types";

/**
 * Opaque `sb_` keys are not JWTs: PostgREST needs them as `apikey`, never as a
 * bearer token, or every read fails with "Expected 3 parts in JWT; got 1".
 */
function apiFetch(key: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );
    if (init?.headers) new Headers(init.headers).forEach((value, name) => headers.set(name, value));
    if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
    headers.set("apikey", key);
    return fetch(input, { ...init, headers });
  };
}

/**
 * Operator access for the question dashboard.
 *
 * On the project's own preview hosts the owner reviews questions without a
 * session, so the dashboard can be checked before the site is published. The
 * host comes from the request's own `host` header, which is what the platform
 * routed on; the caller-supplied `X-Forwarded-Host` is never consulted, so a
 * visitor to the published site cannot claim to be on a preview. On the
 * published site the operator's bearer token is verified and row level security
 * still decides what they may read.
 */
export const requireOperatorSession = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const request = getRequest();
  if (isPreviewHost(request?.headers.get("host"))) {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    return next({ context: { supabase: supabaseAdmin, userId: "preview", preview: true } });
  }

  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Missing Supabase environment variables.");

  const auth = request?.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice("Bearer ".length) : "";
  if (!token || token.split(".").length !== 3) throw new Error("Please sign in to review questions.");

  const supabase = createClient<Database>(url, key, {
    global: { fetch: apiFetch(key), headers: { Authorization: `Bearer ${token}` } },
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase.auth.getClaims(token);
  if (error || !data?.claims?.sub) throw new Error("Please sign in to review questions.");

  return next({ context: { supabase, userId: data.claims.sub, preview: false } });
});
