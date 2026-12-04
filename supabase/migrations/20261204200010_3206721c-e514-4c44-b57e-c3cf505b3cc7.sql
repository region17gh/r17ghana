ALTER POLICY public_event_questions_read ON public.public_event_questions
USING (state IN ('approved','discussed') AND event_slug <> 'general');