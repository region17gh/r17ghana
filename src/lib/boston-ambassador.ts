import video1 from "@/assets/events/boston-videos/boston-ambassador-1.mp4.asset.json";
import poster1 from "@/assets/events/boston-videos/boston-ambassador-1.jpg.asset.json";
import video2 from "@/assets/events/boston-videos/boston-ambassador-2.mp4.asset.json";
import poster2 from "@/assets/events/boston-videos/boston-ambassador-2.jpg.asset.json";
import video3 from "@/assets/events/boston-videos/boston-ambassador-3.mp4.asset.json";
import poster3 from "@/assets/events/boston-videos/boston-ambassador-3.jpg.asset.json";
import speechVideo from "@/assets/events/boston-videos/boston-ambassador-speech.mp4.asset.json";
import speechPoster from "@/assets/events/boston-videos/boston-ambassador-speech.jpg.asset.json";
import type { ProgramVideo } from "@/lib/program-videos";

export const BOSTON_AMBASSADOR_VIDEOS: ProgramVideo[] = [
  { id: "boston-ambassador-3", title: "Region 17 and Ghana’s economic transformation", length: "0:39", src: video3.url, poster: poster3.url },
  { id: "boston-ambassador-2", title: "The diaspora’s contribution beyond remittances", length: "0:41", src: video2.url, poster: poster2.url },
  { id: "boston-ambassador-1", title: "Building businesses, industries and institutions", length: "0:23", src: video1.url, poster: poster1.url },
];

/** Full remarks cut from the Zoom recording; captions from Zoom's transcript with names corrected. */
export const BOSTON_AMBASSADOR_SPEECH: ProgramVideo = { id: "boston-ambassador-speech", title: "Full remarks: Ghana is ready for a new chapter", length: "29:40", src: speechVideo.url, poster: speechPoster.url };
