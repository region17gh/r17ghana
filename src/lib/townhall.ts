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
    "A diaspora community forum: people of African descent living in the United States, continental Africans, students, and allies, in one room to talk about what a dispersed community can build.",
    "Ghana named the global African diaspora its seventeenth region in December 2025. That idea is wider than one nation's citizens abroad. It treats people dispersed from Africa as a community with standing, whatever their passport or how many generations have passed. This forum is that idea in a local room.",
    "The room is deliberately mixed: Ghanaians abroad and at home, other African communities in New England, students, and allies with no African link, all with the same standing. The conversation runs from business and institutions to how a diaspora organizes itself.",
  ],
  speakerIds: ["victor-smith"],
  flyer: flyer.url,
  href: "/events/townhall",
} as const;