CREATE POLICY event_question_receipts_server_only ON public.event_question_receipts FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY event_question_upvotes_server_only ON public.event_question_upvotes FOR ALL TO service_role USING (true) WITH CHECK (true);
ALTER FUNCTION public.event_question_permission(uuid,text) SECURITY INVOKER;
GRANT EXECUTE ON FUNCTION public.event_question_permission(uuid,text) TO authenticated;
GRANT UPDATE(state,follow_up_state) ON public.event_questions TO authenticated;
CREATE POLICY event_questions_operator_review ON public.event_questions FOR UPDATE TO authenticated USING ((SELECT public.is_operator())) WITH CHECK ((SELECT public.is_operator()));
GRANT INSERT(question_id,operator_user_id,body,idempotency_key) ON public.event_question_replies TO authenticated;
CREATE POLICY event_question_replies_operator_create ON public.event_question_replies FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_operator()) AND operator_user_id=(SELECT auth.uid()));
ALTER FUNCTION public.review_event_question(uuid,text,text) SECURITY INVOKER;
ALTER FUNCTION public.queue_event_question_reply(uuid,text,uuid) SECURITY INVOKER;
CREATE OR REPLACE FUNCTION public.event_question_replies_validate() RETURNS trigger LANGUAGE plpgsql SET search_path TO '' AS $$
BEGIN
 IF NEW.state NOT IN ('queued','sent','failed') OR char_length(btrim(NEW.body)) NOT BETWEEN 1 AND 10000 THEN RAISE EXCEPTION 'Invalid reply record' USING ERRCODE='22023'; END IF;
 IF TG_OP='INSERT' THEN
  IF auth.uid() IS NULL OR public.is_operator() IS DISTINCT FROM true OR NEW.operator_user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Operator access required' USING ERRCODE='42501'; END IF;
  PERFORM 1 FROM public.event_questions WHERE id=NEW.question_id AND reply_email IS NOT NULL FOR UPDATE;
  IF NOT FOUND OR NOT public.event_question_permission(NEW.question_id,'email_reply') THEN RAISE EXCEPTION 'Reply permission is not available' USING ERRCODE='42501'; END IF;
  IF NEW.state<>'queued' OR NEW.sent_at IS NOT NULL THEN RAISE EXCEPTION 'Replies start queued' USING ERRCODE='22023'; END IF;
 END IF;
 IF TG_OP='UPDATE' AND (NEW.question_id IS DISTINCT FROM OLD.question_id OR NEW.operator_user_id IS DISTINCT FROM OLD.operator_user_id OR NEW.body IS DISTINCT FROM OLD.body OR NEW.idempotency_key IS DISTINCT FROM OLD.idempotency_key) THEN RAISE EXCEPTION 'Reply history cannot be rewritten' USING ERRCODE='42501'; END IF;
 NEW.updated_at:=clock_timestamp(); RETURN NEW;
END;
$$;