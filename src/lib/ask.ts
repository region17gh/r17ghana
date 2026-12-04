import { z } from "zod";
import { ROUNDS, currentRound } from "@/lib/rounds";

export const GENERAL_SLUG = "general";
/** Events stay selectable on /ask for this long after they end, for follow-up questions. */
const FOLLOW_UP_WINDOW = 3 * 24 * 60 * 60 * 1000;

export interface AskEvent { slug: string; label: string }

/** Events a guest can ask about now, current round first, then general questions. */
export function askEvents(now: number): AskEvent[] {
  const open = [...ROUNDS].filter((r) => r.end + FOLLOW_UP_WINDOW > now).sort((a, b) => a.start - b.start);
  return [...open.map((r) => ({ slug: r.slug, label: r.title })), { slug: GENERAL_SLUG, label: "General question, not about an event" }];
}

export function defaultAskEvent(now: number): string {
  const round = currentRound(now);
  return round.end + FOLLOW_UP_WINDOW > now ? round.slug : GENERAL_SLUG;
}

export function isKnownAskEvent(slug: string): boolean {
  return slug === GENERAL_SLUG || ROUNDS.some((r) => r.slug === slug);
}

const token = z.string().regex(/^[A-Za-z0-9_-]{32,128}$/);

export const askInput = z.object({
  submissionKey: z.uuid(),
  receipt: token,
  eventSlug: z.string().refine(isKnownAskEvent, "Choose an event from the list."),
  inMeeting: z.boolean(),
  firstName: z.string().trim().min(1, "Enter your first name.").max(100),
  lastName: z.string().trim().min(1, "Enter your last name.").max(100),
  question: z.string().trim().min(3, "Enter at least 3 characters.").max(2000),
  email: z.string().trim().max(254).optional().default(""),
  emailReply: z.boolean().default(false),
  publish: z.boolean().default(false),
  showFirstName: z.boolean().default(false),
}).superRefine((d, ctx) => {
  const general = d.eventSlug === GENERAL_SLUG;
  if (general && d.inMeeting) ctx.addIssue({ code: "custom", path: ["inMeeting"], message: "Choose the event you are attending." });
  if (!d.inMeeting && !d.emailReply) ctx.addIssue({ code: "custom", path: ["emailReply"], message: "Allow an email reply so we can respond." });
  if (d.emailReply && !z.email().safeParse(d.email).success) ctx.addIssue({ code: "custom", path: ["email"], message: "Enter a valid email address." });
  if (!d.emailReply && d.email) ctx.addIssue({ code: "custom", path: ["email"], message: "Allow an email reply, or leave the email blank." });
  if (general && (d.publish || d.showFirstName)) ctx.addIssue({ code: "custom", path: ["publish"], message: "General questions stay private." });
  if (d.showFirstName && !d.publish) ctx.addIssue({ code: "custom", path: ["showFirstName"], message: "Your name can only appear with a published question." });
});
export type AskInput = z.input<typeof askInput>;

export const supportInput = z.object({ id: z.uuid(), voter: token });
export const withdrawInput = z.object({ id: z.uuid(), receipt: token, purpose: z.enum(["publish_question", "display_first_name", "email_reply"]) });
export const reviewInput = z.object({
  id: z.uuid(),
  state: z.enum(["pending", "approved", "discussed", "rejected", "archived"]),
  followUp: z.enum(["none", "needed", "replied", "closed"]),
});
export const replyInput = z.object({ id: z.uuid(), body: z.string().trim().min(3).max(5000), key: z.uuid() });

export async function sha256Hex(value: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function randomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}