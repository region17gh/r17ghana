-- Run through the migration tool or an authorised SQL connection.
-- Every synthetic question, consent, support and reply rolls back.
DO $audit$
DECLARE
 q uuid; private_q uuid; general_q uuid; k uuid:=gen_random_uuid();
 receipt text:=repeat('a',64); voter text:=repeat('b',64);
 operator_uid uuid; outsider_uid uuid:=gen_random_uuid();
 reply_id uuid; reply_key uuid:=gen_random_uuid();
 total integer; first_support integer; second_support integer; blocked boolean; table_name text; passed integer:=0;
BEGIN
 SELECT m.user_id INTO operator_uid FROM public.members m JOIN public.roles r ON r.member_id=m.id
 WHERE m.user_id IS NOT NULL AND r.state='active' AND r.role_slug='platform-operator'
 AND r.subject_kind='place' AND r.subject_slug='ghana' LIMIT 1;
 IF operator_uid IS NULL THEN RAISE EXCEPTION 'An existing operator is required for this audit'; END IF;
 BEGIN
  PERFORM set_config('role','service_role',true);
  q:=public.submit_event_question(k,receipt,'townhall-2026',true,'Test','Guest','How can the diaspora participate?');
  IF NOT EXISTS(SELECT 1 FROM public.event_questions WHERE id=q AND reply_email IS NULL AND state='pending')
  THEN RAISE EXCEPTION 'FAIL: meeting submission without email'; END IF; passed:=passed+1;
  IF EXISTS(SELECT 1 FROM public.event_question_consents WHERE question_id=q)
  OR EXISTS(SELECT 1 FROM public.public_event_questions WHERE id=q)
  THEN RAISE EXCEPTION 'FAIL: private defaults'; END IF; passed:=passed+1;
  IF public.submit_event_question(k,receipt,'townhall-2026',true,'Test','Guest','How can the diaspora participate?')<>q
  OR (SELECT count(*) FROM public.event_questions WHERE submission_key=k)<>1
  THEN RAISE EXCEPTION 'FAIL: safe retry'; END IF; passed:=passed+1;
  blocked:=false;
  BEGIN PERFORM public.submit_event_question(k,repeat('c',64),'townhall-2026',true,'Test','Guest','Another question?');
  EXCEPTION WHEN insufficient_privilege THEN blocked:=true; END;
  IF NOT blocked THEN RAISE EXCEPTION 'FAIL: retry receipt ownership'; END IF; passed:=passed+1;
  blocked:=false;
  BEGIN PERFORM public.submit_event_question(gen_random_uuid(),receipt,'general',false,'Test','Guest','A general question?');
  EXCEPTION WHEN invalid_parameter_value THEN blocked:=true; END;
  IF NOT blocked THEN RAISE EXCEPTION 'FAIL: general email required'; END IF; passed:=passed+1;
  blocked:=false;
  BEGIN PERFORM public.submit_event_question(gen_random_uuid(),receipt,'townhall-2026',true,'Test','Guest','Please reply?', 'guest@example.test');
  EXCEPTION WHEN invalid_parameter_value THEN blocked:=true; END;
  IF NOT blocked THEN RAISE EXCEPTION 'FAIL: reply consent required'; END IF; passed:=passed+1;
  blocked:=false;
  BEGIN PERFORM public.submit_event_question(gen_random_uuid(),receipt,'townhall-2026',true,'','Guest','A question?');
  EXCEPTION WHEN invalid_parameter_value THEN blocked:=true; END;
  IF NOT blocked THEN RAISE EXCEPTION 'FAIL: first name required'; END IF; passed:=passed+1;
  blocked:=false;
  BEGIN PERFORM public.submit_event_question(gen_random_uuid(),receipt,'townhall-2026',true,'Test','','A question?');
  EXCEPTION WHEN invalid_parameter_value THEN blocked:=true; END;
  IF NOT blocked THEN RAISE EXCEPTION 'FAIL: last name required'; END IF; passed:=passed+1;
  UPDATE public.event_questions SET state='approved' WHERE id=q;
  IF EXISTS(SELECT 1 FROM public.public_event_questions WHERE id=q)
  THEN RAISE EXCEPTION 'FAIL: approval cannot supply consent'; END IF; passed:=passed+1;
  INSERT INTO public.event_question_consents(question_id,purpose,policy_version,mechanism)
  VALUES(q,'display_first_name','event-questions-v1','audit');
  IF EXISTS(SELECT 1 FROM public.public_event_questions WHERE id=q)
  THEN RAISE EXCEPTION 'FAIL: name consent cannot publish'; END IF; passed:=passed+1;
  INSERT INTO public.event_question_consents(question_id,purpose,policy_version,mechanism)
  VALUES(q,'publish_question','event-questions-v1','audit');
  IF NOT EXISTS(SELECT 1 FROM public.public_event_questions WHERE id=q AND display_name='Test' AND event_slug='townhall-2026')
  THEN RAISE EXCEPTION 'FAIL: separate permitted first name'; END IF; passed:=passed+1;
  private_q:=public.submit_event_question(gen_random_uuid(),receipt,'boston-2026',true,'Other','Guest','A Boston question?',NULL,true,false,false);
  UPDATE public.event_questions SET state='approved' WHERE id=private_q;
  IF NOT EXISTS(SELECT 1 FROM public.public_event_questions WHERE id=private_q AND display_name='Anonymous' AND event_slug='boston-2026')
  OR EXISTS(SELECT 1 FROM public.public_event_questions WHERE id=private_q AND event_slug='townhall-2026')
  THEN RAISE EXCEPTION 'FAIL: event isolation and anonymous name'; END IF; passed:=passed+1;
  first_support:=public.support_event_question(q,voter);
  second_support:=public.support_event_question(q,voter);
  IF first_support<>1 OR second_support<>1
  OR (SELECT count(*) FROM public.event_question_upvotes WHERE question_id=q)<>1
  THEN RAISE EXCEPTION 'FAIL: support deduplication'; END IF; passed:=passed+1;
  PERFORM set_config('role','anon',true);
  FOREACH table_name IN ARRAY ARRAY['event_questions','event_question_consents','event_question_receipts','event_question_upvotes','event_question_replies'] LOOP
   blocked:=false;
   BEGIN EXECUTE format('SELECT count(*) FROM public.%I',table_name) INTO total;
   EXCEPTION WHEN insufficient_privilege THEN blocked:=true; END;
   IF NOT blocked THEN RAISE EXCEPTION 'FAIL: anonymous private read on %',table_name; END IF;
  END LOOP; passed:=passed+1;
  SELECT count(*) INTO total FROM public.public_event_questions WHERE id=q;
  IF total<>1 THEN RAISE EXCEPTION 'FAIL: anonymous approved board read'; END IF; passed:=passed+1;
  PERFORM set_config('role','service_role',true);
  general_q:=public.submit_event_question(gen_random_uuid(),receipt,'general',false,'Test','Guest','A private general question?','guest@example.test',false,false,true);
  INSERT INTO public.public_event_questions(id,event_slug,question,display_name,state,support_count,created_at) VALUES(general_q,'general','Hidden?','Anonymous','approved',0,now());
  PERFORM set_config('role','anon',true);
  SELECT count(*) INTO total FROM public.public_event_questions WHERE id=general_q;
  IF total<>0 THEN RAISE EXCEPTION 'FAIL: public board excludes general enquiries'; END IF; passed:=passed+1;
  IF has_function_privilege('anon','public.submit_event_question(uuid,text,text,boolean,text,text,text,text,boolean,boolean,boolean)','EXECUTE')
  OR has_function_privilege('anon','public.support_event_question(uuid,text)','EXECUTE')
  OR has_function_privilege('anon','public.withdraw_event_question_permission(uuid,text,text)','EXECUTE')
  THEN RAISE EXCEPTION 'FAIL: anonymous bypass of server actions'; END IF; passed:=passed+1;
  PERFORM set_config('request.jwt.claim.sub',outsider_uid::text,true);
  PERFORM set_config('request.jwt.claims',json_build_object('sub',outsider_uid,'role','authenticated')::text,true);
  PERFORM set_config('role','authenticated',true);
  IF public.is_operator() THEN RAISE EXCEPTION 'FAIL: outsider fixture is an operator'; END IF;
  SELECT count(*) INTO total FROM public.event_questions WHERE id IN(q,private_q);
  IF total<>0 THEN RAISE EXCEPTION 'FAIL: non-operator private read'; END IF; passed:=passed+1;
  blocked:=false;
  BEGIN PERFORM public.review_event_question(q,'discussed','none');
  EXCEPTION WHEN insufficient_privilege THEN blocked:=true; END;
  IF NOT blocked THEN RAISE EXCEPTION 'FAIL: non-operator review'; END IF; passed:=passed+1;
  PERFORM set_config('request.jwt.claim.sub',operator_uid::text,true);
  PERFORM set_config('request.jwt.claims',json_build_object('sub',operator_uid,'role','authenticated')::text,true);
  IF NOT public.is_operator() THEN RAISE EXCEPTION 'FAIL: operator identity not established'; END IF;
  SELECT count(*) INTO total FROM public.event_questions WHERE id=q;
  IF total<>1 THEN RAISE EXCEPTION 'FAIL: operator private read'; END IF; passed:=passed+1;
  PERFORM public.review_event_question(q,'discussed','none');
  IF NOT EXISTS(SELECT 1 FROM public.public_event_questions WHERE id=q AND state='discussed')
  THEN RAISE EXCEPTION 'FAIL: operator discussion update'; END IF; passed:=passed+1;
  blocked:=false;
  BEGIN UPDATE public.event_questions SET reply_email='replacement@example.test' WHERE id=q;
  EXCEPTION WHEN insufficient_privilege THEN blocked:=true; END;
  IF NOT blocked THEN RAISE EXCEPTION 'FAIL: operator cannot replace guest email'; END IF; passed:=passed+1;
  PERFORM set_config('role','service_role',true);
  PERFORM public.withdraw_event_question_permission(q,receipt,'display_first_name');
  IF NOT EXISTS(SELECT 1 FROM public.public_event_questions WHERE id=q AND display_name='Anonymous')
  THEN RAISE EXCEPTION 'FAIL: first-name withdrawal'; END IF; passed:=passed+1;
  PERFORM public.withdraw_event_question_permission(q,receipt,'publish_question');
  IF EXISTS(SELECT 1 FROM public.public_event_questions WHERE id=q)
  THEN RAISE EXCEPTION 'FAIL: publication withdrawal'; END IF; passed:=passed+1;
  IF (SELECT count(*) FROM public.event_question_consents WHERE question_id=q)<>4
  THEN RAISE EXCEPTION 'FAIL: withdrawal preserves consent history'; END IF; passed:=passed+1;
  blocked:=false;
  BEGIN UPDATE public.event_question_consents SET mechanism='changed' WHERE question_id=q;
  EXCEPTION WHEN insufficient_privilege THEN blocked:=true; END;
  IF NOT blocked THEN RAISE EXCEPTION 'FAIL: append-only consent'; END IF; passed:=passed+1;
  blocked:=false;
  BEGIN PERFORM public.support_event_question(q,voter);
  EXCEPTION WHEN invalid_parameter_value THEN blocked:=true; END;
  IF NOT blocked THEN RAISE EXCEPTION 'FAIL: withdrawn questions cannot receive support'; END IF; passed:=passed+1;
  DELETE FROM public.public_event_questions WHERE id=general_q;
  general_q:=public.submit_event_question(gen_random_uuid(),receipt,'general',false,'Test','Guest','Please follow up?','guest@example.test',false,false,true);
  UPDATE public.event_questions SET state='approved' WHERE id=general_q;
  IF EXISTS(SELECT 1 FROM public.public_event_questions WHERE id=general_q)
  THEN RAISE EXCEPTION 'FAIL: general enquiry stays private'; END IF; passed:=passed+1;
  PERFORM set_config('role','authenticated',true);
  reply_id:=public.queue_event_question_reply(general_q,'Thank you for your question.',reply_key);
  IF public.queue_event_question_reply(general_q,'Thank you for your question.',reply_key)<>reply_id
  OR (SELECT count(*) FROM public.event_question_replies WHERE question_id=general_q)<>1
  THEN RAISE EXCEPTION 'FAIL: permissioned reply retry'; END IF; passed:=passed+1;
  PERFORM set_config('role','service_role',true);
  PERFORM public.withdraw_event_question_permission(general_q,receipt,'email_reply');
  PERFORM set_config('role','authenticated',true);
  blocked:=false;
  BEGIN PERFORM public.queue_event_question_reply(general_q,'Another reply.',gen_random_uuid());
  EXCEPTION WHEN insufficient_privilege THEN blocked:=true; END;
  IF NOT blocked THEN RAISE EXCEPTION 'FAIL: withdrawn email permission blocks replies'; END IF; passed:=passed+1;
  RAISE EXCEPTION USING ERRCODE='ZX001', MESSAGE='Rollback successful audit fixtures';
 EXCEPTION WHEN SQLSTATE 'ZX001' THEN NULL;
 END;
 IF EXISTS(SELECT 1 FROM public.event_questions WHERE submission_key=k)
 THEN RAISE EXCEPTION 'FAIL: audit fixtures survived rollback'; END IF;
 IF passed<>30 THEN RAISE EXCEPTION 'FAIL: expected 30 checks, ran %',passed; END IF;
 RAISE NOTICE 'PASS: 30 event question privacy and workflow checks; all fixtures rolled back';
END;
$audit$;