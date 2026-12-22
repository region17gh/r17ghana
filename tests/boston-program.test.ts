import { describe, expect, it } from "bun:test";
import { BOSTON_RUN_OF_SHOW } from "@/lib/boston-program";

describe("Boston owner-supplied run of show", () => {
  const expected = [
    ["09:30", "10:00", "Registration and coffee reception", "Guest arrival and networking"],
    ["10:00", "10:05", "Welcome to Boston", "Ruthzee Louijeune, Boston City Councilor At-Large"],
    ["10:05", "10:10", "Host remarks", "James Rooney, Greater Boston Chamber of Commerce"],
    ["10:10", "10:15", "Partner remarks", "Jeevan Ramapriya, Massachusetts Office of International Trade and Investment"],
    ["10:15", "10:20", "Partner remarks", "JD Chesloff, Massachusetts Business Roundtable"],
    ["10:20", "10:25", "Ghana investment video", "Play video"],
    ["10:25", "10:50", "Ambassador’s remarks", "H.E. Victor Emmanuel Smith, Ambassador of Ghana to the United States"],
    ["10:50", "11:00", "GIPA presentation", "GIPA team"],
    ["11:00", "11:20", "Moderated Q&A", "Questions from the room"],
    ["11:20", "11:25", "Closing remarks and vote of thanks", "Seidu Sumani, President, Ghana Association of Greater Boston"],
    ["11:25", "12:00", "Networking", "Introductions and follow-up conversations"],
  ];
  for (const [index, entry] of expected.entries()) {
    const [start, end, title, lead] = entry;
    it(`matches supplied segment ${index + 1}`, () => {
      expect(BOSTON_RUN_OF_SHOW[index]).toEqual({
        start: Date.parse(`2026-12-03T${start}:00-05:00`),
        end: Date.parse(`2026-12-03T${end}:00-05:00`),
        title, lead,
      });
    });
  }
  it("contains exactly the 11 supplied segments", () => {
    expect(BOSTON_RUN_OF_SHOW).toHaveLength(11);
  });
});