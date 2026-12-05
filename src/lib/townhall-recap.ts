import type { RecapPhoto } from "@/lib/chicago-recap";

type Pointer = { default: { url: string } };
const small = import.meta.glob<Pointer>("@/assets/events/townhall-photos/*-640.jpg.asset.json", { eager: true });
const large = import.meta.glob<Pointer>("@/assets/events/townhall-photos/*-1600.jpg.asset.json", { eager: true });

/** Photos shown before "Show all photos". */
export const TOWNHALL_FEATURED = ["townhall-09", "townhall-04", "townhall-01", "townhall-07"];

const ALT = "Ambassador Victor Emmanuel Smith and guests at the Diaspora Community Forum, Harvard Business School, 4 December 2026";

export const TOWNHALL_PHOTOS: RecapPhoto[] = Object.keys(small).sort().map((k) => {
  const id = k.split("/").pop()!.replace("-640.jpg.asset.json", "");
  const full = Object.entries(large).find(([p]) => p.includes(`${id}-1600`))?.[1].default.url ?? small[k]!.default.url;
  return { id, thumb: small[k]!.default.url, full, alt: ALT };
});

/** Main photo for the town hall in Events and the calendar. */
export const TOWNHALL_COVER = TOWNHALL_PHOTOS.find((p) => p.id === "townhall-09")!.full;
