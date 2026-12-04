REVOKE ALL ON public.event_questions,public.event_question_consents,public.event_question_receipts,public.event_question_upvotes,public.event_question_replies,public.public_event_questions FROM PUBLIC,anon,authenticated;
REVOKE ALL(first_name,last_name,question,reply_email,state,follow_up_state) ON public.event_questions FROM PUBLIC,anon,authenticated;
REVOKE ALL(question_id,operator_user_id,body,idempotency_key) ON public.event_question_replies FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.event_questions,public.event_question_consents,public.event_question_replies TO authenticated;
GRANT UPDATE(state,follow_up_state) ON public.event_questions TO authenticated;
GRANT INSERT(question_id,operator_user_id,body,idempotency_key) ON public.event_question_replies TO authenticated;
GRANT SELECT ON public.public_event_questions TO anon,authenticated;
GRANT ALL ON public.event_questions,public.event_question_consents,public.event_question_receipts,public.event_question_upvotes,public.event_question_replies,public.public_event_questions TO service_role;