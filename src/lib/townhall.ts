import flyer from "@/assets/diaspora-community-townhall.png.asset.json";

/** Flyer supplies the venue and doors time; Luma confirms the Eastern start/end. */
export const TOWNHALL = {
  slug: "townhall-2026",
  title: "Ghana Diaspora Community Town Hall",
  theme: "A business conversation and diaspora community forum",
  dateLine: "Friday, December 4, 2026, 7:00 pm to 9:00 pm (Eastern)",
  start: Date.parse("2026-12-05T00:00:00Z"),
  end: Date.parse("2026-12-05T02:00:00Z"),
  doorsAt: Date.parse("2026-12-04T23:30:00Z"),
  timeZone: "America/New_York",
  venue: ["Batten Hall, Rooms 302 and 304", "Harvard Business School, Boston, Massachusetts"],
  rsvp: "https://luma.com/zaukzy9l",
  contact: "info@r17gh.com",
  partners: ["Africa Business Club at Harvard Business School", "Ghana Association of Greater Boston"],
  about: [
    "Join H.E. Victor Emmanuel Smith, Ambassador of Ghana to the United States, for a business conversation and diaspora community forum at Harvard Business School.",
    "Presented by the Africa Business Club at Harvard Business School, in collaboration with the Ghana Association of Greater Boston, the gathering brings the community together for dialogue about Ghana, business and diaspora connections.",
    "Doors open at 6:30 pm and the program starts at 7:00 pm Eastern. A reception with food from RedRed Kitchen follows. The flyer lists space for 100 guests. Please RSVP through Luma.",
  ],
  speakerIds: ["victor-smith"],
  flyer: flyer.url,
  href: "/events/townhall",
} as const;