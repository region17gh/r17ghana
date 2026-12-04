/**
 * Which hosts are the project's own preview surfaces.
 *
 * Preview hosts are where the owner checks the site before publishing, so a
 * few gated screens open there without a team sign-in. The published site
 * (r17gh.com, www.r17gh.com, region17ghana.lovable.app) is never a preview, so
 * those screens stay behind a signed-in operator there.
 */

const PREVIEW_ZONES = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];

/** `id-preview--<id>`, `id-preview-6--<id>`, `preview--<slug>`, `preview-abc123--<slug>`. */
const STATIC_PREVIEW = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;

/** `live--<project-uuid>` and a draft's `live--<project-uuid>-thr_<id>`. */
const LIVE_PREVIEW = /^live--[0-9a-f-]{36}(?:-thr_[a-z0-9]+)?$/;

/** The project's own dev host. `project--<uuid>.lovable.app` without `-dev` is public. */
const DEV_PREVIEW = /^project--[0-9a-f-]{36}-dev$/;

/**
 * True only for a recognised preview host. The host is taken from the request
 * itself, never from a caller-supplied `X-Forwarded-Host`.
 */
export function isPreviewHost(rawHost: string | undefined | null): boolean {
  let host = (rawHost ?? "").trim().toLowerCase().replace(/\.$/, "");
  // A Host header carries the port (`localhost:8080`); a bracketed IPv6 host carries colons of its own.
  host = host.includes("]") ? host.slice(0, host.indexOf("]") + 1) : host.split(":")[0];
  if (!host) return false;
  if (host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host === "::1") return true;

  const zone = PREVIEW_ZONES.find((z) => host.endsWith(z));
  if (!zone) return false;

  const labels = host.slice(0, host.length - zone.length).split(".").filter(Boolean);
  if (!labels.length) return false;

  const first = labels[0];
  if (STATIC_PREVIEW.test(first) || DEV_PREVIEW.test(first)) return true;
  // A branded live preview carries exactly one workspace label after `live--<id>`.
  return LIVE_PREVIEW.test(first) && labels.length === 2;
}
