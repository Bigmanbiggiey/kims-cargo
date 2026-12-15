# Operations runbook (draft, for handover)

How the owner looks after enquiries on the free plans (D-17, D-22, D-23). Supabase changes its dashboard from time to time, so check each menu name against the live dashboard. **Do this before handover**, then update this file.

## Where enquiries are

- **Database:** Supabase project → Table Editor → `quote_requests`. The request number the customer sees is the row `id`.
- **Email copy:** every saved request is also emailed to `kimsandcargos1@gmail.com`. The subject line contains the request number.
- Neither copy is public. The table has row-level security on and no public access (D-12).

## Monthly CSV backup (D-23)

The free Supabase plan has limited or no backups (to verify), so the owner keeps their own copy.

1. Sign in to Supabase → the project → **Table Editor** → `quote_requests`.
2. Use **Export → Export as CSV** (or run `select * from public.quote_requests order by id` in the **SQL Editor** and download the result as CSV).
3. Save the file as `quote_requests_YYYY-MM-DD.csv` in a private folder that only the owner can open. It contains personal data, so don't put it in a shared folder or send it by WhatsApp.
4. Delete old exports when they are no longer needed. A deleted enquiry (below) also has to be removed from older exports, or those copies must be destroyed.

## Deleting a customer's details on request (D-17)

The privacy notice promises deletion on request. When a customer asks:

1. **Confirm who is asking.** Call back on the phone number from the enquiry. Don't act on a request from a different number or email.
2. **Find their requests.** In the SQL Editor (phone numbers are stored as `+2547…`):
   ```sql
   select id, created_at, name, phone, pickup, dropoff
   from public.quote_requests
   where phone = '+254712345678'
   order by id;
   ```
3. **Delete them** using the ids you found:
   ```sql
   delete from public.quote_requests where id in (101, 102);
   ```
4. **Delete the email copies** in Gmail: search for each request number, delete the emails, then empty Gmail's Bin.
5. **Delete any WhatsApp messages** the customer sent with the details, if they ask.
6. **Remove them from CSV exports** you have kept (see above).
7. Tell the customer it is done. Keep a short note of the date and the request numbers only, not the customer's details.

## Keep-alive (D-22): decision needed

Free Supabase projects are paused after a period with no activity (about a week; to verify). A paused project makes the quote form fail. The site then shows the "not sent" message and points to phone and WhatsApp, but enquiries are lost until someone restores the project. Nothing is set up yet. The options are in `docs/evidence/phase-4-checks.md` (section "Decisions needed").

Until it is set up: open the Supabase dashboard at least once a week, and restore the project if it says "paused".

## Accounts (D-24, D-25)

| Service | Owner | Used for |
|---|---|---|
| Supabase | Founder (TECHBIGGIEY), transferable after full payment | Database, `submit-quote` function |
| Vercel | Founder | Website hosting, analytics |
| Cloudflare | Founder | Turnstile spam check |
| Gmail `kimsandcargos1@gmail.com` | Client | Sends and receives enquiry emails |
| Domain | To be decided before launch | Website address |
