import { describe, expect, test } from "bun:test";
import { TOWNHALL } from "@/lib/townhall";
import { currentRound } from "@/lib/rounds";
import { eventEntries } from "@/lib/boston";
import { calendarDate, upcomingEvents } from "@/lib/event-calendar";

describe("December 4 town hall", () => {
  test("becomes the active program after Boston ends", () => {
    expect(currentRound(Date.parse("2026-12-04T18:06:00Z")).slug).toBe("townhall-2026");
  });
  test("uses the confirmed December 4 Eastern program times", () => {
    expect(calendarDate(TOWNHALL).fullDate).toBe("Friday, December 4, 2026");
    expect(calendarDate(TOWNHALL).time).toBe("7:00 PM to 9:00 PM EST");
  });
  test("opens doors at 6:30 pm Eastern", () => {
    expect(TOWNHALL.doorsAt).toBe(Date.parse("2026-12-04T18:30:00-05:00"));
  });
  test("registers through the supplied Luma link", () => {
    expect(TOWNHALL.rsvp).toBe("https://luma.com/zaukzy9l");
  });
  test("keeps its permanent event address and archives Boston separately", () => {
    const entries = eventEntries(Date.parse("2026-12-04T18:06:00Z"));
    expect(entries.find((event) => event.slug === TOWNHALL.slug)?.href).toBe("/events/townhall");
    expect(entries.find((event) => event.slug === "boston-2026")?.href).toBe("/events/roundtables/boston");
    expect(entries.find((event) => event.slug === "boston-2026")?.upcoming).toBe(false);
  });
  test("leaves the calendar at 9 pm but stays in Events as past", () => {
    expect(upcomingEvents(TOWNHALL.end - 1).some((event) => event.slug === TOWNHALL.slug)).toBe(true);
    expect(upcomingEvents(TOWNHALL.end).some((event) => event.slug === TOWNHALL.slug)).toBe(false);
    expect(eventEntries(TOWNHALL.end).find((event) => event.slug === TOWNHALL.slug)?.upcoming).toBe(false);
  });
});