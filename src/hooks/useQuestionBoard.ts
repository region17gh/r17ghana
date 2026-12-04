import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { supportEventQuestion } from "@/lib/ask.functions";

export interface BoardQuestion { id: string; question: string; display_name: string; state: string; support_count: number }

/** The public board reads only the approved, permissioned projection. */
export function useQuestionBoard(eventSlug: string, voter: string | undefined, onSupported: (id: string) => void) {
  const cache = useQueryClient();
  const support = useServerFn(supportEventQuestion);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const queryKey = ["ask-board", eventSlug];
  const board = useQuery({ queryKey, enabled: eventSlug !== "general", refetchInterval: 30_000, queryFn: async () => {
    const r = await supabase.from("public_event_questions").select("id,question,display_name,state,support_count")
      .eq("event_slug", eventSlug).order("support_count", { ascending: false }).order("created_at").limit(200);
    if (r.error) throw new Error("Questions are unavailable right now.");
    return r.data as BoardQuestion[];
  } });
  useEffect(() => {
    if (eventSlug === "general") return;
    const refresh = () => { void cache.invalidateQueries({ queryKey: ["ask-board", eventSlug] }); };
    const filter = `event_slug=eq.${eventSlug}`;
    const channel = supabase.channel(`ask-board-${crypto.randomUUID()}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "public_event_questions", filter }, refresh)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "public_event_questions", filter }, refresh)
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [cache, eventSlug]);
  async function back(id: string) {
    if (!voter || busy) return;
    setBusy(id); setMessage("");
    try { await support({ data: { id, voter } }); onSupported(id); await cache.invalidateQueries({ queryKey }); setMessage("Thank you, your support is counted."); }
    catch { setMessage("Support could not be saved. Please try again."); }
    finally { setBusy(""); }
  }
  return { board, back, busy, message };
}