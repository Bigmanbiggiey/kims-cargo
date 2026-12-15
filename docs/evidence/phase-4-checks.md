# Phase 4 checks: client-independent part (in progress)

Date: 15 Dec 2026. Branch `phase-4-hardening`, from `main` at `132af51`. The founder approved starting the client-independent Phase 4 work on 15 Dec 2026 (D-39). Implementation calls P4-1 to P4-8 are in `docs/DECISIONS_AND_ASSUMPTIONS.md`.

This is **not** the Gate 4 evidence. Deployment, real email delivery, production Turnstile and client approvals are still outstanding (see the end of this file).

## What was built

- **Prerendering (D-13, P4-1).**
  - `npm run build` now also renders every page in both languages to static HTML: 8 pages × 2 languages = 16 files (`dist/en.html`, `dist/en/fleet.html`, …).
  - Search engines and link previews (WhatsApp, Facebook, X) see the real text, title and description without running JavaScript.
  - Files: `src/entry-server.tsx`, `scripts/prerender.mjs`.
- **Per-page head (P4-2, P4-3).** `src/seo/pages.ts` is the one table of pages, titles and descriptions. `src/seo/head.ts` builds:
  - the title, description and robots tags;
  - Open Graph and Twitter tags;
  - canonical links;
  - hreflang links, once Swahili is published;
  - schema.org `LocalBusiness` data on the home page. It uses confirmed facts only and has no street address.

  In the browser, `usePageMeta` keeps the title and description right after in-app navigation.
- **Indexing switch (P4-2).** Every build is `noindex` and `robots.txt` blocks everything, unless it is built with `SITE_INDEXABLE=true` **and** `SITE_URL=https://…`. The sitemap is written only when `SITE_URL` is set. A wrong combination stops the build.
- **Swahili (P4-4).** `/sw` pages are prerendered but kept `noindex`, with their canonical pointing at English, until translations exist (D-29). This switches over automatically when `src/i18n/sw.ts` has text.
- **Draft privacy notice (P4-5).**
  - New `/en/privacy` page, with a visible "Draft wording, awaiting approval" note until `site.privacyApproved` is set.
  - Linked from the footer, which used to link to a dead `#privacy`, and under the quote form's send button.
- **Brand images (P4-6).** A favicon, an Apple touch icon and a 1200×630 social preview card, generated from the approved logo files by `scripts/make-brand-images.ps1`.
- **Fonts (P4-7).** Only Latin subsets and the weights actually used are loaded. CSS went from 41.4 kB to 28.0 kB, and the Thai, Devanagari and Latin Extended font files left the build.
- **Vercel config (P4-8).** `cleanUrls`, so `/en/fleet` serves `en/fleet.html`; `/` redirects to `/en`; every other address still goes to the app shell.
- **Operations runbook** `docs/OPERATIONS.md` (draft): monthly CSV export (D-23), deleting a customer's details on request (D-17), accounts.

## Automated (`npm run check`)

| Check | Result |
|---|---|
| Lint (oxlint) | Pass, 0 warnings |
| Type check (`tsc -b`) | Pass |
| Tests (Vitest) | **171 passed / 171**, 21 files (Phase 3 had 150) |
| Production build + prerender | Pass: "prerendered 16 pages · noindex · no SITE_URL" |

New tests:
- `src/seo/head.test.ts`: noindex by default, launch-mode tags, Swahili handling, unique titles, escaping, JSON-LD, robots and sitemap.
- `src/pages/PrivacyPage.test.tsx`: draft note, sections, links, and every page in the table being a real route.
- The axe sweep now covers `/en/privacy`, with 0 violations.

## Manual checks

| Check | Result |
|---|---|
| `SITE_URL=https://example.co.ke SITE_INDEXABLE=true npm run build` | Pass. Pages are `index, follow` with canonical and `og:image`; `/sw/*` stay `noindex` with an English canonical; sitemap has 8 URLs; `robots.txt` allows and names the sitemap. |
| `SITE_INDEXABLE=true` without `SITE_URL` | Build stops with a clear error. |
| `SITE_URL=http://…` | Build stops (https only). |
| `vite preview`: `/en`, `/en/fleet`, `/sw/privacy` | 200, prerendered HTML with the right `<title>` |
| `vite preview`: `/fleet`, `/en/nope` | 200, app shell (client redirect / not-found page) |
| Chrome, `/en/fleet` then the footer "Privacy notice" link | App starts over the prerendered page with one `#main`, no console errors; title and description update on navigation |
| Chrome, `/en/quote` | One form, privacy link present, no console errors |
| Social card and touch icon | Looked at the images: logo centred on tarmac with the yellow stripe |

## Not verified here

- **Vercel behaviour.** I haven't checked on a real deployment that `cleanUrls`, file-before-rewrite precedence and the `/` redirect work as expected. Check this on the first preview deployment.
- **Link previews.** These need a public URL, so they can't be tested until there is a deployment and a domain.
- **Not-found status.** Unknown addresses return HTTP 200 with the not-found page (a "soft 404"), as before. A true 404 would need per-path redirect rules; I suggest leaving it.
- **Visual check.** I did no visual review of the privacy page on a phone; no screenshot was taken.

## Decisions needed (founder)

1. **Keep-alive (D-22)**, so the free Supabase project does not pause. Options:
   - **(a) Vercel Cron + a small Vercel Function** that makes one read from the database each day. No new account, since the Vercel account is already the founder's. The daily-only limit on Hobby and the free quota need verifying. **Recommended.**
   - **(b) A GitHub Actions scheduled workflow.** Free, but GitHub turns off scheduled workflows after 60 days without repository activity, which is likely after handover.
   - **(c) An external cron service** such as cron-job.org. This means a new third-party account.

   Each option needs a safe read-only endpoint or database function. I'd design that once you choose.
2. **Privacy notice wording**: approval of the draft at `/en/privacy`, or changes to it. Points to check:
   - The quote form says "we ... never share it", while the notice lists Supabase, Gmail, Cloudflare and Vercel as handling the data for us. I suggest changing the form text to "never sell it or share it for marketing". This is approved copy, so I have not changed it.
   - Which region the production Supabase project uses (the notice says data may be stored outside Kenya).
   - Whether the client must register with Kenya's Office of the Data Protection Commissioner. This is for the client or their adviser to confirm; I can't advise on it.
   - Legal review is recommended. This draft is not legal advice.
3. **`public/LOGO`** is the client's original 100 kB logo JPEG. It has no file extension, nothing uses it, and it is published at `/LOGO` on the live site. I suggest moving it to a non-public folder such as `docs/assets/`, keeping it in the repository.

## Still needed from the client or for deployment (unchanged)

- Gmail App Password, then a real email delivery test.
- Production Turnstile keys.
- A check of the production IP header (C-10).
- Domain, then `SITE_URL`.
- Swahili translations.
- Payload figure correction.
- Registered legal name.
- Vector logo, and client sign-off on the logo edit.
- Vercel Web Analytics is enabled at deployment.
