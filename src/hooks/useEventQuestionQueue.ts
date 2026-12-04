import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { loadEventQuestionQueue, replyToEventQuestion, reviewEventQuestion } from "@/lib/ask.functions";

export type ReviewState = "pending" | "approved" | "discussed" | "rejected" | "archived";
export type FollowUp = "none" | "needed" | "replied" | "closed";

export function useEventQuestionQueue(eventSlug: string) {
  const cache = useQueryClient();
  const load = useServerFn(loadEventQuestionQueue);
  const review = useServerFn(reviewEventQuestion);
  const reply = useServerFn(replyToEventQuestion);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const queryKey = ["ask-queue", eventSlug];
  const queue = useQuery({ queryKey, queryFn: () => load({ data: { eventSlug } }), retry: false, refetchInterval: 30_000 });
  useEffect(() => {
    const refresh = () => { void cache.invalidateQueries({ queryKey: ["ask-queue", eventSlug] }); };
    const filter = `event_slug=eq.${eventSlug}`;
    // Operator-only rows: RLS limits these change events to signed-in operators.
    const channel = supabase.channel(`ask-queue-${crypto.randomUUID()}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "event_questions", filter }, refresh)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "event_questions", filter }, refresh)
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [cache, eventSlug]);
  async function save(id: string, state: ReviewState, followUp: FollowUp) {
    if (busy) return;
    setBusy(id); setMessage("");
    try { await review({ data: { id, state, followUp } }); await cache.invalidateQueries({ queryKey }); setMessage("Saved."); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Could not save."); }
    finally { setBusy(""); }
  }
  async function sendReply(id: string, body: string, key: string) {
    if (busy) return false;
    setBusy(id); setMessage("");
    try {
      const r = await reply({ data: { id, body, key } });
      await cache.invalidateQueries({ queryKey });
      setMessage(r.state === "sent" ? "Reply sent." : "The reply could not be delivered. Check the address before trying again.");
      return r.state === "sent";
    } catch (e) { setMessage(e instanceof Error ? e.message : "Reply could not be sent."); return false; }
    finally { setBusy(""); }
  }
  return { queue, busy, message, save, sendReply };
}