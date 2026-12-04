import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireOperatorSession } from "@/lib/ask-auth";
import { askInput, replyInput, reviewInput, sha256Hex, supportInput, withdrawInput, isKnownAskEvent, GENERAL_SLUG } from "@/lib/ask";
import { requireOperator } from "@/lib/invest-question";

// Receipts and voter ids are browser-held secrets; only their hashes reach storage.
export const submitEventQuestion = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => askInput.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const result = await supabaseAdmin.rpc("submit_event_question", {
      p_submission_key: data.submissionKey, p_receipt_hash: await sha256Hex(data.receipt),
      p_event_slug: data.eventSlug, p_is_in_meeting: data.inMeeting,
      p_first_name: data.firstName, p_last_name: data.lastName, p_question: data.question,
      p_reply_email: data.emailReply ? data.email : "",
      p_publish_question: data.publish, p_display_first_name: data.showFirstName, p_email_reply: data.emailReply,
    });
    if (result.error) throw new Error(result.error.message.includes("wait") ? "Please wait a few minutes before sending more questions." : "Your question could not be saved. Please try again.");
    return { id: result.data as string };
  });

export const supportEventQuestion = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => supportInput.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const result = await supabaseAdmin.rpc("support_event_question", { p_id: data.id, p_voter_hash: await sha256Hex(data.voter) });
    if (result.error) throw new Error("Support could not be saved.");
    return { count: result.data as number };
  });

export const withdrawEventQuestionPermission = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => withdrawInput.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const result = await supabaseAdmin.rpc("withdraw_event_question_permission", { p_id: data.id, p_receipt_hash: await sha256Hex(data.receipt), p_purpose: data.purpose });
    if (result.error) throw new Error("Your choice could not be saved.");
    return { ok: true };
  });

async function operator(supabase: { rpc: (fn: "is_operator") => PromiseLike<{ data: boolean | null; error: unknown }> }) {
  const role = await supabase.rpc("is_operator");
  requireOperator(role.data, Boolean(role.error));
}

export const loadEventQuestionQueue = createServerFn({ method: "POST" }).middleware([requireOperatorSession])
  .inputValidator((input: unknown) => z.object({ eventSlug: z.string().refine(isKnownAskEvent) }).parse(input))
  .handler(async ({ context, data }) => {
    // Preview has no operator session, so the role check runs only for a signed-in operator.
    if (!context.preview) await operator(context.supabase);
    const questions = await context.supabase.from("event_questions")
      .select("id,event_slug,is_in_meeting,first_name,last_name,question,reply_email,state,follow_up_state,created_at")
      .eq("event_slug", data.eventSlug).order("created_at", { ascending: false }).limit(300);
    if (questions.error) throw new Error("Questions could not be loaded.");
    const ids = questions.data.map((q) => q.id);
    const [consents, board, replies] = ids.length ? await Promise.all([
      context.supabase.from("event_question_consents").select("question_id,purpose,granted_at,revoked_at").in("question_id", ids),
      context.supabase.from("public_event_questions").select("id,support_count").in("id", ids),
      context.supabase.from("event_question_replies").select("question_id,body,state,created_at").in("question_id", ids),
    ]) : [{ data: [], error: null }, { data: [], error: null }, { data: [], error: null }];
    if (consents.error || board.error || replies.error) throw new Error("Questions could not be loaded.");
    return questions.data.map((q) => {
      const rows = (consents.data ?? []).filter((c) => c.question_id === q.id);
      const active = (purpose: string) => rows.some((c) => c.purpose === purpose && !c.revoked_at && !rows.some((r) => r.purpose === purpose && r.revoked_at && r.granted_at === c.granted_at));
      return { ...q, publish: active("publish_question"), showName: active("display_first_name"), emailReply: active("email_reply"),
        support: (board.data ?? []).find((b) => b.id === q.id)?.support_count ?? 0,
        replies: (replies.data ?? []).filter((r) => r.question_id === q.id) };
    });
  });

export const reviewEventQuestion = createServerFn({ method: "POST" }).middleware([requireOperatorSession])
  .inputValidator((input: unknown) => reviewInput.parse(input))
  .handler(async ({ context, data }) => {
    if (context.preview) {
      // The review procedure insists on a signed-in operator, so preview writes
      // the same two columns directly. The table's own validation trigger and
      // the projection trigger still run.
      const saved = await context.supabase.from("event_questions")
        .update({ state: data.state, follow_up_state: data.followUp }).eq("id", data.id).select("id");
      if (saved.error || !(saved.data ?? []).length) throw new Error("The review could not be saved.");
      return { ok: true };
    }
    await operator(context.supabase);
    const result = await context.supabase.rpc("review_event_question", { p_id: data.id, p_state: data.state, p_follow_up_state: data.followUp });
    if (result.error) throw new Error("The review could not be saved.");
    return { ok: true };
  });

export const replyToEventQuestion = createServerFn({ method: "POST" }).middleware([requireOperatorSession])
  .inputValidator((input: unknown) => replyInput.parse(input))
  .handler(async ({ context, data }) => {
    // Storage ties a reply to the operator's own account id, which preview does not have.
    if (context.preview) throw new Error("Email replies need a signed-in operator. In preview you can review questions and check the board.");
    await operator(context.supabase);
    // The database refuses the reply unless the guest's email permission is still active.
    const queued = await context.supabase.rpc("queue_event_question_reply", { p_id: data.id, p_body: data.body, p_idempotency_key: data.key });
    if (queued.error) throw new Error("This guest has not allowed an email reply.");
    const q = await context.supabase.from("event_questions").select("question,reply_email,event_slug,state").eq("id", data.id).single();
    if (q.error || !q.data.reply_email) throw new Error("This guest has not allowed an email reply.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let state: "sent" | "failed" = "failed";
    try {
      const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
      const sent = await sendTemplateEmail("investor-reply", q.data.reply_email, { templateData: { question: q.data.question, reply: data.body }, idempotencyKey: `event-question-reply:${queued.data as string}` });
      state = sent.sent ? "sent" : "failed";
    } catch { state = "failed"; }
    await supabaseAdmin.from("event_question_replies").update({ state, ...(state === "sent" ? { sent_at: new Date().toISOString() } : {}) }).eq("id", queued.data as string);
    // Replying never changes publication: the review state is kept as it was.
    if (state === "sent") await context.supabase.rpc("review_event_question", { p_id: data.id, p_state: q.data.state, p_follow_up_state: "replied" });
    return { state, general: q.data.event_slug === GENERAL_SLUG };
  });