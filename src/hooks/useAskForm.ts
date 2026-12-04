import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { askInput, GENERAL_SLUG } from "@/lib/ask";
import { submitEventQuestion, withdrawEventQuestionPermission } from "@/lib/ask.functions";

const DRAFT = "r17-ask-draft-v1";
const blank = { inMeeting: true, firstName: "", lastName: "", question: "", email: "", emailReply: false, publish: false, showFirstName: false };
type Draft = typeof blank;
export interface SavedQuestion { id: string; publish: boolean; showFirstName: boolean; emailReply: boolean }

export function useAskForm(eventSlug: string, receipt: string | undefined) {
  const [form, setForm] = useState<Draft>(blank);
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<SavedQuestion | null>(null);
  const send = useServerFn(submitEventQuestion);
  const withdrawFn = useServerFn(withdrawEventQuestionPermission);
  const general = eventSlug === GENERAL_SLUG;

  useEffect(() => {
    try { const d = JSON.parse(localStorage.getItem(DRAFT) ?? "null") as Partial<Draft> | null; if (d) setForm({ ...blank, ...d }); } catch { /* no draft */ }
    setKey(crypto.randomUUID());
  }, []);
  useEffect(() => { localStorage.setItem(DRAFT, JSON.stringify(form)); }, [form]);

  function set<K extends keyof Draft>(field: K, value: Draft[K]) {
    setForm((f) => {
      const next = { ...f, [field]: value };
      if (field === "inMeeting" && value === false) next.emailReply = true;
      if (field === "publish" && value === false) next.showFirstName = false;
      if (field === "emailReply" && value === false) next.email = "";
      return next;
    });
  }

  async function submit() {
    if (busy || !receipt || !key) return;
    const values = { ...form, inMeeting: general ? false : form.inMeeting, emailReply: general ? true : form.emailReply,
      publish: general ? false : form.publish, showFirstName: general ? false : form.showFirstName };
    const parsed = askInput.safeParse({ ...values, submissionKey: key, receipt, eventSlug });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check the form."); return; }
    setBusy(true); setError(""); setSaved(null);
    try {
      const result = await send({ data: parsed.data });
      setSaved({ id: result.id, publish: parsed.data.publish, showFirstName: parsed.data.showFirstName, emailReply: parsed.data.emailReply });
      setForm({ ...blank, firstName: form.firstName, lastName: form.lastName, inMeeting: form.inMeeting });
      setKey(crypto.randomUUID());
    } catch (e) { setError(e instanceof Error ? e.message : "Your question could not be saved."); }
    finally { setBusy(false); }
  }

  async function withdraw(purpose: "publish_question" | "display_first_name" | "email_reply") {
    if (!saved || !receipt || busy) return;
    setBusy(true); setError("");
    try {
      await withdrawFn({ data: { id: saved.id, receipt, purpose } });
      setSaved({ ...saved, ...(purpose === "publish_question" ? { publish: false, showFirstName: false } : purpose === "display_first_name" ? { showFirstName: false } : { emailReply: false }) });
    } catch (e) { setError(e instanceof Error ? e.message : "Your choice could not be saved."); }
    finally { setBusy(false); }
  }
  return { form, set, busy, error, saved, submit, withdraw, general, ready: Boolean(receipt && key) };
}