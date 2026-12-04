import { expect, test } from "bun:test";
import { askEvents, askInput, defaultAskEvent } from "@/lib/ask";

const base = { submissionKey: "12345678-1234-4234-8234-123456789abc", receipt: "a".repeat(43), eventSlug: "townhall-2026",
  inMeeting: true, firstName: "Ama", lastName: "Mensah", question: "How can students take part?" };
const tonight = Date.parse("2026-12-04T21:00:00Z");

test("an attendee needs only first name, last name, question and event", () => {
  expect(askInput.safeParse(base).success).toBe(true);
  expect(askInput.safeParse({ ...base, firstName: " " }).success).toBe(false);
  expect(askInput.safeParse({ ...base, lastName: "" }).success).toBe(false);
});
test("a question asking for a reply requires a valid email and reply permission", () => {
  expect(askInput.safeParse({ ...base, inMeeting: false }).success).toBe(false);
  expect(askInput.safeParse({ ...base, inMeeting: false, emailReply: true, email: "not-an-email" }).success).toBe(false);
  expect(askInput.safeParse({ ...base, inMeeting: false, emailReply: true, email: "ama@example.com" }).success).toBe(true);
  expect(askInput.safeParse({ ...base, email: "ama@example.com" }).success).toBe(false);
});
test("general questions stay private and cannot be asked from the room", () => {
  const general = { ...base, eventSlug: "general", inMeeting: false, emailReply: true, email: "ama@example.com" };
  expect(askInput.safeParse(general).success).toBe(true);
  expect(askInput.safeParse({ ...general, publish: true }).success).toBe(false);
  expect(askInput.safeParse({ ...general, inMeeting: true }).success).toBe(false);
});
test("a first name is shown only alongside a published question", () => {
  expect(askInput.safeParse({ ...base, showFirstName: true }).success).toBe(false);
  expect(askInput.safeParse({ ...base, publish: true, showFirstName: true }).success).toBe(true);
});
test("unknown events are refused", () => expect(askInput.safeParse({ ...base, eventSlug: "made-up" }).success).toBe(false));
test("tonight's town hall is the default event and general questions are always offered", () => {
  expect(defaultAskEvent(tonight)).toBe("townhall-2026");
  expect(askEvents(tonight).at(-1)?.slug).toBe("general");
});