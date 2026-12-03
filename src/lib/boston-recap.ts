import clip from "@/assets/events/boston-videos/boston-welcome.mp4.asset.json";
import clipPoster from "@/assets/events/boston-videos/boston-welcome.jpg.asset.json";
import type { ProgramVideo } from "@/lib/program-videos";
import type { RecapPhoto } from "@/lib/chicago-recap";

type Pointer = { default: { url: string } };
const small = import.meta.glob<Pointer>("@/assets/events/boston-photos/*-640.jpg.asset.json", { eager: true });
const large = import.meta.glob<Pointer>("@/assets/events/boston-photos/*-1600.jpg.asset.json", { eager: true });

/** Photos shown before "Show all photos" (organiser cleared every photo for public use). */
export const BOSTON_FEATURED = ["boston-05", "boston-15", "boston-03", "boston-12", "boston-18", "boston-10", "boston-09", "boston-06", "boston-16", "boston-11", "boston-07", "boston-04"];

const ALT = "Guests at the Boston-Ghana Investment Roundtable, 3 December 2026";

export const BOSTON_PHOTOS: RecapPhoto[] = Object.keys(small).sort().map((k) => {
  const id = k.split("/").pop()!.replace("-640.jpg.asset.json", "");
  const full = Object.entries(large).find(([p]) => p.includes(`${id}-1600`))?.[1].default.url ?? small[k]!.default.url;
  return { id, thumb: small[k]!.default.url, full, alt: ALT };
});

/** Cover photo for the Boston event card once the event has ended. */
export const BOSTON_COVER = BOSTON_PHOTOS.find((p) => p.id === "boston-18")!.full;

export const BOSTON_CLIPS: ProgramVideo[] = [
  { id: "boston-welcome", title: "Opening welcome: Massachusetts and Ghana", length: "0:19", src: clip.url, poster: clipPoster.url },
];
