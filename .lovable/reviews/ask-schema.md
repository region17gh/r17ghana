# /ask: approval before storing attendee details

## Confirmed experience

- Use `/ask` for every event and general questions. Default to tonight's town hall while it is active, not indefinitely.
- Meeting submissions require only the selected event, first name, last name and question. No member account required.
- General questions requesting a reply also require an email. Meeting attendees can optionally request an email reply.
- Names and emails remain private. Separate, unchecked choices allow publication of the question and display of the first name. Neither is required to submit. A name choice never implies permission to publish the question.
- Confirm receipt only after saving. Team review is not an AI answer and does not promise an answer or response time.
- Only permissioned, team-approved event questions reach the live board. General questions remain private.
- Support only, no downvotes. One support per question per browser identifier, enforced in storage. Clearing browser data or using another device can bypass this limit; it is not proof of one person.
- Extend the existing `/admin` access for Rosca and currently authorised operators. No new roles or automatic access grants.
- Team filters: event, incoming, approved, discussed, rejected, and follow-up needed. Include permissioned replies and their history, plus live vote ordering.

## Proposed tables, types and relationships

These are guest enquiries, not membership registrations. No changes to member tables or existing Boston submissions.

1. **`event_questions`**, private submissions:
   - `id uuid` primary key; `submission_key uuid` unique for safe retries.
   - `event_slug text` validated against the event catalog, or `general`; `is_in_meeting boolean`.
   - `first_name text`, `last_name text`, `question text`; `reply_email text` nullable.
   - `state text` default `pending`, allowed values `pending`, `approved`, `discussed`, `rejected`, `archived`.
   - `follow_up_state text` default `none`, allowed values `none`, `needed`, `replied`, `closed`.
   - `created_at timestamptz`, `updated_at timestamptz`.
2. **`event_question_consents`**, append-only permission history:
   - `id uuid` primary key; `question_id uuid` references `event_questions`.
   - `purpose text`: `publish_question`, `display_first_name`, or `email_reply`.
   - `granted_at timestamptz`, `revoked_at timestamptz` nullable, `policy_version text`, `mechanism text`.
   - Revocation adds a row rather than updating or deleting history. Privacy controls permit withdrawal using a private browser-held receipt, never a token in a URL.
3. **`public_event_questions`**, safe projection maintained automatically:
   - `id uuid` references `event_questions`; `event_slug text`, `question text`, `display_name text` (first name only if separately permitted, otherwise Anonymous).
   - `state text` (`approved` or `discussed`), `support_count integer`, `created_at timestamptz`.
   - No last names, emails, private notes, consent history or receipt credentials.
   - Approval without active publication permission cannot create a public row. Withdrawal or rejection removes the public row.
4. **`event_question_upvotes`**, private support records:
   - `question_id uuid` references `event_questions`; `voter_hash text`; `created_at timestamptz`.
   - Composite primary key `(question_id, voter_hash)` prevents duplicate supports atomically. Store a hash, not the browser's raw identifier. Support applies only to published event questions.
5. **`event_question_receipts`**, private withdrawal/retry access:
   - `question_id uuid` references `event_questions`; `receipt_hash text`; `created_at timestamptz`.
   - Store only a hash. Receipt access permits withdrawal of the submitter's own permissions, not listing private submissions.
6. **`event_question_replies`**, operator reply history:
   - `id uuid` primary key; `question_id uuid` references `event_questions`; `operator_user_id uuid`.
   - `body text`, `state text` (`queued`, `sent`, `failed`), `idempotency_key uuid` unique, `created_at timestamptz`, `sent_at timestamptz` nullable.
   - Send only to the stored address with active reply permission. No arbitrary recipient supplied by an operator's browser. Replies are not marketing subscriptions.

## Access rules

- Enable RLS and explicit grants in the same migration on every table.
- Anonymous visitors cannot read private submissions, names, addresses, consents, receipts, votes or replies, or directly write tables.
- Existing signed-in platform operators can read the private question queue and consent/reply history. Validated, operator-checked procedures handle review and replies.
- Public SELECT is limited to `public_event_questions`. Only the trigger can maintain this projection and its counts.
- Submission, support and permission withdrawal use validated server actions and narrow procedures. Include retry protection and abuse limits; do not log attendee details.
- Realtime exposes only the safe public projection to attendees, and RLS-protected incoming questions to operators. Public removals cause a safe refetch rather than subscribing to private deletions.
- Publication and first-name visibility are distinct choices. General enquiries are never projected publicly.

## Work order and checks

1. Obtain approval of this storage and privacy plan.
2. Write and show the complete migration, including grants, policies, procedures and triggers. Do not build dependent pages in that turn.
3. Verify anonymous private reads return no records; verify operators and non-operators separately. Run the project's invariant audit if relevant database triggers are changed.
4. Build `/ask` and extend `/admin`; add links from event pages and preserve existing Boston questions.
5. Test required fields, private defaults, permission withdrawal, approval gating, support deduplication, event isolation and safe retry behaviour. Verify a real submission, operator approval, live board update and permissioned reply end to end.
6. Check phone and desktop layouts. Publishing is separate and requires your instruction.

**Approved December 4, 2026. Storage created and verified; no dependent pages built or site published in the schema turn.**

## Storage verification

- All six tables are created with RLS and explicit least-privilege grants. Inherited broad grants were removed before restoring the approved access.
- The 29-check rollback-only audit in `supabase/tests/event_question_invariants.sql` passed, including real database-role checks for an existing operator, a non-operator and anonymous access. All synthetic records were rolled back; no emails were sent.
- Anonymous HTTP requests to all five private tables return permission errors and no records. The public board returns an empty list.
- No new linter warnings remain. The 93 pre-existing findings are unchanged and outside this request.
- Submission event-catalog validation and request-level abuse checks belong in the next turn's server actions; the database rejects malformed event identifiers and limits submissions per private receipt.
- Operator review and reply procedures use the caller's RLS-scoped permissions. Only the trusted server can submit, support and withdraw; email delivery must recheck active reply consent immediately before sending.
- `/ask`, its live board and `/admin` follow-up controls are next. Browser submission, approval and email delivery are not yet implemented or verified.