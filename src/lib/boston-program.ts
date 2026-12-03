import type { Segment } from "@/lib/program";
import pdf from "@/assets/program/boston-run-of-show.pdf.asset.json";
import word from "@/assets/program/boston-run-of-show.docx.asset.json";

/** Owner-supplied updated run of show, December 3, 2026. Eastern is UTC-5. */
const segment = (start: string, end: string, title: string, lead: string): Segment => ({
  start: Date.parse(`2026-12-03T${start}:00-05:00`),
  end: Date.parse(`2026-12-03T${end}:00-05:00`),
  title,
  lead,
});

export const BOSTON_RUN_OF_SHOW: Segment[] = [
  segment("09:30", "10:00", "Registration and coffee reception", "Guest arrival and networking"),
  segment("10:00", "10:05", "Welcome to Boston", "Ruthzee Louijeune, Boston City Councilor At-Large"),
  segment("10:05", "10:10", "Host remarks", "James Rooney, Greater Boston Chamber of Commerce"),
  segment("10:10", "10:15", "Partner remarks", "Jeevan Ramapriya, Massachusetts Office of International Trade and Investment"),
  segment("10:15", "10:20", "Partner remarks", "JD Chesloff, Massachusetts Business Roundtable"),
  segment("10:20", "10:25", "Ghana investment video", "Play video"),
  segment("10:25", "10:50", "Ambassador’s remarks", "H.E. Victor Emmanuel Smith, Ambassador of Ghana to the United States"),
  segment("10:50", "11:00", "GIPA presentation", "GIPA team"),
  segment("11:00", "11:20", "Moderated Q&A", "Embassy Staff"),
  segment("11:20", "11:25", "Closing remarks and vote of thanks", "Seidu Sumani, President, Ghana Association of Greater Boston"),
  segment("11:25", "12:00", "Networking", "Introductions and follow-up conversations"),
];

export const BOSTON_PROGRAM_DOWNLOADS = { pdf: pdf.url, word: word.url };
export const BOSTON_PROGRAM_ZONES = [
  { zone: "America/New_York", label: "ET (Boston)" },
  { zone: "America/Los_Angeles", label: "PST" },
  { zone: "Etc/UTC", label: "GMT (Ghana)" },
];