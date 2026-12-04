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
    "Ghana declared the global African diaspora its seventeenth region in December 2025. A town hall is how that declaration becomes a conversation: Ghanaians living in the United States, African professionals in the Boston area, students, and friends of Ghana, in one room with the Ambassador.",
    "The forum follows the Boston-Ghana Investment Roundtable held the day before, where the Ghana Investment Promotion Authority presented Ghana's current investment rules. Here the discussion turns to the community itself: how a diaspora organizes, how businesses and institutions find each other, and how members stay close to Ghana's economic life.",
    "The room is deliberately mixed: Ghanaians abroad and at home, continental Africans, and allies with no African link, all with the same standing. The forum is open to anyone who intends to work with Ghana.",
  ],
  speakerIds: ["victor-smith"],
  flyer: flyer.url,
  href: "/events/townhall",
} as const;