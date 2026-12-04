CREATE TABLE public.event_questions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), submission_key uuid NOT NULL UNIQUE,
 event_slug text NOT NULL, is_in_meeting boolean NOT NULL DEFAULT false,
 first_name text NOT NULL, last_name text NOT NULL, question text NOT NULL,
 reply_email text, state text NOT NULL DEFAULT 'pending', follow_up_state text NOT NULL DEFAULT 'none',
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.event_questions TO authenticated;
GRANT ALL ON public.event_questions TO service_role;
ALTER TABLE public.event_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY event_questions_operator_read ON public.event_questions FOR SELECT TO authenticated USING ((SELECT public.is_operator()));

CREATE TABLE public.event_question_consents (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), question_id uuid NOT NULL REFERENCES public.event_questions(id),
 purpose text NOT NULL, granted_at timestamptz NOT NULL DEFAULT now(), revoked_at timestamptz,
 policy_version text NOT NULL, mechanism text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.event_question_consents TO authenticated;
GRANT ALL ON public.event_question_consents TO service_role;
ALTER TABLE public.event_question_consents ENABLE ROW LEVEL SECURITY;
CREATE POLICY event_question_consents_operator_read ON public.event_question_consents FOR SELECT TO authenticated USING ((SELECT public.is_operator()));

CREATE TABLE public.public_event_questions (
 id uuid PRIMARY KEY REFERENCES public.event_questions(id), event_slug text NOT NULL,
 question text NOT NULL, display_name text NOT NULL DEFAULT 'Anonymous', state text NOT NULL,
 support_count integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL, updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.public_event_questions TO anon, authenticated;
GRANT ALL ON public.public_event_questions TO service_role;
ALTER TABLE public.public_event_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY public_event_questions_read ON public.public_event_questions FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.event_question_upvotes (
 question_id uuid NOT NULL REFERENCES public.event_questions(id), voter_hash text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (question_id,voter_hash)
);
GRANT ALL ON public.event_question_upvotes TO service_role;
ALTER TABLE public.event_question_upvotes ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.event_question_receipts (
 question_id uuid PRIMARY KEY REFERENCES public.event_questions(id), receipt_hash text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.event_question_receipts TO service_role;
ALTER TABLE public.event_question_receipts ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.event_question_replies (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), question_id uuid NOT NULL REFERENCES public.event_questions(id),
 operator_user_id uuid NOT NULL, body text NOT NULL, state text NOT NULL DEFAULT 'queued',
 idempotency_key uuid NOT NULL UNIQUE, created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(), sent_at timestamptz
);
GRANT SELECT ON public.event_question_replies TO authenticated;
GRANT ALL ON public.event_question_replies TO service_role;
ALTER TABLE public.event_question_replies ENABLE ROW LEVEL SECURITY;
CREATE POLICY event_question_replies_operator_read ON public.event_question_replies FOR SELECT TO authenticated USING ((SELECT public.is_operator()));

CREATE INDEX event_questions_event_created_idx ON public.event_questions(event_slug,created_at DESC);
CREATE INDEX event_questions_follow_up_idx ON public.event_questions(follow_up_state,created_at DESC);
CREATE INDEX event_question_consents_latest_idx ON public.event_question_consents(question_id,purpose,created_at DESC);
CREATE INDEX public_event_questions_event_support_idx ON public.public_event_questions(event_slug,support_count DESC,created_at);
CREATE INDEX event_question_replies_question_idx ON public.event_question_replies(question_id,created_at);
CREATE INDEX event_question_replies_operator_idx ON public.event_question_replies(operator_user_id);
CREATE INDEX event_question_receipts_hash_created_idx ON public.event_question_receipts(receipt_hash,created_at DESC);
CREATE INDEX event_question_upvotes_hash_created_idx ON public.event_question_upvotes(voter_hash,created_at DESC);

CREATE FUNCTION public.event_question_permission(p_id uuid,p_purpose text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $$
 SELECT EXISTS (SELECT 1 FROM public.event_question_consents c WHERE c.question_id=p_id AND c.purpose=p_purpose
 AND c.revoked_at IS NULL AND NOT EXISTS (SELECT 1 FROM public.event_question_consents r
 WHERE r.question_id=c.question_id AND r.purpose=c.purpose AND r.revoked_at IS NOT NULL AND r.granted_at=c.granted_at));
$$;
REVOKE ALL ON FUNCTION public.event_question_permission(uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.event_question_permission(uuid,text) TO service_role;

CREATE FUNCTION public.event_questions_validate() RETURNS trigger LANGUAGE plpgsql SET search_path TO '' AS $$
BEGIN
 IF NEW.event_slug !~ '^[a-z0-9][a-z0-9-]{0,79}$' OR
 char_length(btrim(NEW.first_name)) NOT BETWEEN 1 AND 100 OR char_length(btrim(NEW.last_name)) NOT BETWEEN 1 AND 100 OR
 char_length(btrim(NEW.question)) NOT BETWEEN 3 AND 2000 OR
 NEW.state NOT IN ('pending','approved','discussed','rejected','archived') OR
 NEW.follow_up_state NOT IN ('none','needed','replied','closed') THEN RAISE EXCEPTION 'Invalid question fields' USING ERRCODE='22023'; END IF;
 IF NEW.is_in_meeting AND NEW.event_slug='general' THEN RAISE EXCEPTION 'Select the meeting event' USING ERRCODE='22023'; END IF;
 IF NEW.reply_email IS NOT NULL AND (char_length(NEW.reply_email)>254 OR NEW.reply_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$') THEN RAISE EXCEPTION 'Invalid reply email' USING ERRCODE='22023'; END IF;
 IF NOT NEW.is_in_meeting AND NEW.reply_email IS NULL THEN RAISE EXCEPTION 'An email is required for questions requesting a reply' USING ERRCODE='22023'; END IF;
 NEW.updated_at:=clock_timestamp(); RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.event_questions_validate() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER event_questions_validate BEFORE INSERT OR UPDATE ON public.event_questions FOR EACH ROW EXECUTE FUNCTION public.event_questions_validate();

CREATE FUNCTION public.event_question_consents_validate() RETURNS trigger LANGUAGE plpgsql SET search_path TO '' AS $$
BEGIN
 IF TG_OP<>'INSERT' THEN RAISE EXCEPTION 'Question consent history is append-only' USING ERRCODE='42501'; END IF;
 IF NEW.purpose NOT IN ('publish_question','display_first_name','email_reply') OR btrim(NEW.policy_version)='' OR btrim(NEW.mechanism)='' THEN RAISE EXCEPTION 'Invalid permission record' USING ERRCODE='22023'; END IF;
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.event_question_consents_validate() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER event_question_consents_validate BEFORE INSERT OR UPDATE OR DELETE ON public.event_question_consents FOR EACH ROW EXECUTE FUNCTION public.event_question_consents_validate();

CREATE FUNCTION public.refresh_public_event_question(p_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE q public.event_questions%ROWTYPE;
BEGIN
 SELECT * INTO q FROM public.event_questions WHERE id=p_id FOR UPDATE;
 IF q.id IS NULL THEN RETURN; END IF;
 IF q.event_slug='general' OR q.state NOT IN ('approved','discussed') OR NOT public.event_question_permission(p_id,'publish_question') THEN
 DELETE FROM public.public_event_questions WHERE id=p_id; RETURN;
 END IF;
 INSERT INTO public.public_event_questions(id,event_slug,question,display_name,state,support_count,created_at,updated_at)
 VALUES(q.id,q.event_slug,q.question,CASE WHEN public.event_question_permission(p_id,'display_first_name') THEN q.first_name ELSE 'Anonymous' END,
 q.state,(SELECT count(*)::integer FROM public.event_question_upvotes WHERE question_id=p_id),q.created_at,clock_timestamp())
 ON CONFLICT(id) DO UPDATE SET event_slug=excluded.event_slug,question=excluded.question,display_name=excluded.display_name,
 state=excluded.state,support_count=excluded.support_count,updated_at=excluded.updated_at;
END;
$$;
REVOKE ALL ON FUNCTION public.refresh_public_event_question(uuid) FROM PUBLIC,anon,authenticated;

CREATE FUNCTION public.event_question_projection_changed() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
BEGIN
 IF TG_TABLE_NAME='event_questions' THEN PERFORM public.refresh_public_event_question(NEW.id);
 ELSE PERFORM public.refresh_public_event_question(NEW.question_id); END IF;
 RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.event_question_projection_changed() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER event_questions_project AFTER INSERT OR UPDATE ON public.event_questions FOR EACH ROW EXECUTE FUNCTION public.event_question_projection_changed();
CREATE TRIGGER event_question_consents_project AFTER INSERT ON public.event_question_consents FOR EACH ROW EXECUTE FUNCTION public.event_question_projection_changed();
CREATE TRIGGER event_question_upvotes_project AFTER INSERT ON public.event_question_upvotes FOR EACH ROW EXECUTE FUNCTION public.event_question_projection_changed();

-- Server validates event_slug against the browser-safe event catalog and applies request abuse checks.
-- These public-action procedures are service-only: visitors cannot bypass the server validation.
CREATE FUNCTION public.submit_event_question(p_submission_key uuid,p_receipt_hash text,p_event_slug text,p_is_in_meeting boolean,
 p_first_name text,p_last_name text,p_question text,p_reply_email text DEFAULT NULL,
 p_publish_question boolean DEFAULT false,p_display_first_name boolean DEFAULT false,p_email_reply boolean DEFAULT false)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE qid uuid; email_value text:=nullif(lower(btrim(p_reply_email)),'');
BEGIN
 IF p_submission_key IS NULL OR p_receipt_hash IS NULL OR p_receipt_hash !~ '^[a-f0-9]{64}$' OR p_is_in_meeting IS NULL THEN RAISE EXCEPTION 'Invalid submission receipt' USING ERRCODE='22023'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_submission_key::text,0));
 SELECT q.id INTO qid FROM public.event_questions q JOIN public.event_question_receipts r ON r.question_id=q.id
 WHERE q.submission_key=p_submission_key AND r.receipt_hash=p_receipt_hash;
 IF qid IS NOT NULL THEN RETURN qid; END IF;
 IF EXISTS(SELECT 1 FROM public.event_questions WHERE submission_key=p_submission_key) THEN RAISE EXCEPTION 'Invalid submission receipt' USING ERRCODE='42501'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_receipt_hash,1));
 IF (SELECT count(*) FROM public.event_question_receipts WHERE receipt_hash=p_receipt_hash AND created_at>now()-interval '10 minutes')>=5 THEN RAISE EXCEPTION 'Please wait before sending more questions' USING ERRCODE='22023'; END IF;
 IF (email_value IS NOT NULL AND p_email_reply IS DISTINCT FROM true) OR (p_email_reply IS TRUE AND email_value IS NULL) THEN RAISE EXCEPTION 'Reply email requires affirmative permission' USING ERRCODE='22023'; END IF;
 IF p_event_slug='general' AND (p_publish_question IS TRUE OR p_display_first_name IS TRUE) THEN RAISE EXCEPTION 'General questions remain private' USING ERRCODE='22023'; END IF;
 INSERT INTO public.event_questions(submission_key,event_slug,is_in_meeting,first_name,last_name,question,reply_email,follow_up_state)
 VALUES(p_submission_key,p_event_slug,p_is_in_meeting,btrim(p_first_name),btrim(p_last_name),btrim(p_question),email_value,CASE WHEN p_email_reply IS TRUE THEN 'needed' ELSE 'none' END) RETURNING id INTO qid;
 INSERT INTO public.event_question_receipts(question_id,receipt_hash) VALUES(qid,p_receipt_hash);
 INSERT INTO public.event_question_consents(question_id,purpose,policy_version,mechanism)
 SELECT qid,purpose,'event-questions-v1','ask-unchecked-checkbox'
 FROM (VALUES('publish_question',p_publish_question),('display_first_name',p_display_first_name),('email_reply',p_email_reply)) AS permissions(purpose,allowed) WHERE allowed IS TRUE;
 RETURN qid;
END;
$$;
REVOKE ALL ON FUNCTION public.submit_event_question(uuid,text,text,boolean,text,text,text,text,boolean,boolean,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.submit_event_question(uuid,text,text,boolean,text,text,text,text,boolean,boolean,boolean) TO service_role;

CREATE FUNCTION public.withdraw_event_question_permission(p_id uuid,p_receipt_hash text,p_purpose text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
BEGIN
 IF p_purpose NOT IN ('publish_question','display_first_name','email_reply') THEN RAISE EXCEPTION 'Invalid permission' USING ERRCODE='22023'; END IF;
 PERFORM 1 FROM public.event_questions WHERE id=p_id FOR UPDATE;
 IF NOT EXISTS(SELECT 1 FROM public.event_question_receipts WHERE question_id=p_id AND receipt_hash=p_receipt_hash) THEN RAISE EXCEPTION 'Invalid private receipt' USING ERRCODE='42501'; END IF;
 INSERT INTO public.event_question_consents(question_id,purpose,granted_at,revoked_at,policy_version,mechanism)
 SELECT c.question_id,c.purpose,c.granted_at,clock_timestamp(),c.policy_version,'ask-private-receipt-withdrawal'
 FROM public.event_question_consents c WHERE c.question_id=p_id AND c.purpose=p_purpose AND c.revoked_at IS NULL
 AND NOT EXISTS(SELECT 1 FROM public.event_question_consents r WHERE r.question_id=c.question_id AND r.purpose=c.purpose AND r.granted_at=c.granted_at AND r.revoked_at IS NOT NULL);
 IF p_purpose='email_reply' THEN UPDATE public.event_questions SET follow_up_state='closed' WHERE id=p_id; END IF;
 RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.withdraw_event_question_permission(uuid,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.withdraw_event_question_permission(uuid,text,text) TO service_role;

CREATE FUNCTION public.support_event_question(p_id uuid,p_voter_hash text) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE total integer;
BEGIN
 IF p_voter_hash IS NULL OR p_voter_hash !~ '^[a-f0-9]{64}$' THEN RAISE EXCEPTION 'Invalid support identifier' USING ERRCODE='22023'; END IF;
 PERFORM 1 FROM public.event_questions WHERE id=p_id FOR UPDATE;
 IF NOT EXISTS(SELECT 1 FROM public.public_event_questions WHERE id=p_id) THEN RAISE EXCEPTION 'Question is not on the public board' USING ERRCODE='22023'; END IF;
 INSERT INTO public.event_question_upvotes(question_id,voter_hash) VALUES(p_id,p_voter_hash) ON CONFLICT DO NOTHING;
 SELECT support_count INTO total FROM public.public_event_questions WHERE id=p_id; RETURN total;
END;
$$;
REVOKE ALL ON FUNCTION public.support_event_question(uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.support_event_question(uuid,text) TO service_role;

CREATE FUNCTION public.review_event_question(p_id uuid,p_state text,p_follow_up_state text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
BEGIN
 IF auth.uid() IS NULL OR public.is_operator() IS DISTINCT FROM true THEN RAISE EXCEPTION 'Operator access required' USING ERRCODE='42501'; END IF;
 IF p_state IS NULL OR p_follow_up_state IS NULL THEN RAISE EXCEPTION 'Review state required' USING ERRCODE='22023'; END IF;
 UPDATE public.event_questions SET state=p_state,follow_up_state=p_follow_up_state WHERE id=p_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'Question not found' USING ERRCODE='22023'; END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.review_event_question(uuid,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.review_event_question(uuid,text,text) TO authenticated;

CREATE FUNCTION public.queue_event_question_reply(p_id uuid,p_body text,p_idempotency_key uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE rid uuid;
BEGIN
 IF auth.uid() IS NULL OR public.is_operator() IS DISTINCT FROM true THEN RAISE EXCEPTION 'Operator access required' USING ERRCODE='42501'; END IF;
 IF p_body IS NULL OR char_length(btrim(p_body)) NOT BETWEEN 1 AND 10000 OR p_idempotency_key IS NULL THEN RAISE EXCEPTION 'Invalid reply' USING ERRCODE='22023'; END IF;
 PERFORM 1 FROM public.event_questions WHERE id=p_id AND reply_email IS NOT NULL FOR UPDATE;
 IF NOT FOUND OR NOT public.event_question_permission(p_id,'email_reply') THEN RAISE EXCEPTION 'Reply permission is not available' USING ERRCODE='42501'; END IF;
 SELECT id INTO rid FROM public.event_question_replies WHERE idempotency_key=p_idempotency_key AND question_id=p_id AND body=btrim(p_body) AND operator_user_id=auth.uid();
 IF rid IS NOT NULL THEN RETURN rid; END IF;
 INSERT INTO public.event_question_replies(question_id,operator_user_id,body,idempotency_key) VALUES(p_id,auth.uid(),btrim(p_body),p_idempotency_key) RETURNING id INTO rid;
 RETURN rid;
END;
$$;
REVOKE ALL ON FUNCTION public.queue_event_question_reply(uuid,text,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.queue_event_question_reply(uuid,text,uuid) TO authenticated;

CREATE FUNCTION public.event_question_replies_validate() RETURNS trigger LANGUAGE plpgsql SET search_path TO '' AS $$
BEGIN
 IF NEW.state NOT IN ('queued','sent','failed') OR char_length(btrim(NEW.body)) NOT BETWEEN 1 AND 10000 THEN RAISE EXCEPTION 'Invalid reply record' USING ERRCODE='22023'; END IF;
 IF TG_OP='UPDATE' AND (NEW.question_id IS DISTINCT FROM OLD.question_id OR NEW.operator_user_id IS DISTINCT FROM OLD.operator_user_id OR NEW.body IS DISTINCT FROM OLD.body OR NEW.idempotency_key IS DISTINCT FROM OLD.idempotency_key) THEN RAISE EXCEPTION 'Reply history cannot be rewritten' USING ERRCODE='42501'; END IF;
 NEW.updated_at:=clock_timestamp(); RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.event_question_replies_validate() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER event_question_replies_validate BEFORE INSERT OR UPDATE ON public.event_question_replies FOR EACH ROW EXECUTE FUNCTION public.event_question_replies_validate();

ALTER PUBLICATION supabase_realtime ADD TABLE public.event_questions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.public_event_questions;