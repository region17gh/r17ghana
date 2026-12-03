import regionVideo from "@/assets/events/boston-videos/boston-ambassador-region17.mp4.asset.json";
import regionPoster from "@/assets/events/boston-videos/boston-ambassador-region17.jpg.asset.json";
import diasporaVideo from "@/assets/events/boston-videos/boston-ambassador-remittances.mp4.asset.json";
import diasporaPoster from "@/assets/events/boston-videos/boston-ambassador-remittances.jpg.asset.json";
import partnersVideo from "@/assets/events/boston-videos/boston-ambassador-partnerships.mp4.asset.json";
import partnersPoster from "@/assets/events/boston-videos/boston-ambassador-partnerships.jpg.asset.json";
import speechVideo from "@/assets/events/boston-videos/boston-ambassador-speech.mp4.asset.json";
import speechPoster from "@/assets/events/boston-videos/boston-ambassador-speech.jpg.asset.json";
import type { ProgramVideo } from "@/lib/program-videos";

export const BOSTON_AMBASSADOR_VIDEOS: ProgramVideo[] = [
  { id: "boston-ambassador-region17", title: "Region 17 and Ghana’s economic transformation", length: "0:23", src: regionVideo.url, poster: regionPoster.url },
  { id: "boston-ambassador-remittances", title: "The diaspora’s contribution beyond remittances", length: "1:28", src: diasporaVideo.url, poster: diasporaPoster.url },
  { id: "boston-ambassador-partnerships", title: "Building businesses, industries and institutions", length: "0:46", src: partnersVideo.url, poster: partnersPoster.url },
];

/** Full remarks cut from the Zoom recording; captions from Zoom's transcript with names corrected. */
export const BOSTON_AMBASSADOR_SPEECH: ProgramVideo = { id: "boston-ambassador-speech", title: "Full remarks: Ghana is ready for a new chapter", length: "29:40", src: speechVideo.url, poster: speechPoster.url };
