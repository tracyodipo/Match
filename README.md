# Philanthropy Connect

Grant and donor matching for nonprofits, schools and researchers. A static site built
with Vite and plain JavaScript, hosted on Netlify. There is no server, database, login
or API key.

## Local development

```bash
npm install
npm run dev          # → http://localhost:5173
npm run build        # static site in dist/
npm run preview      # serve dist/ locally
```

Netlify runs `npm run build` and publishes `dist/` on every push to `main`.

## How pages are built

`scripts/site-plugin.js` is a Vite plugin. It renders every page to full HTML from the
JSON in `data/`, using `index.html` as the template, then writes `sitemap.xml`,
`robots.txt` and `404.html`. `src/main.js` adds search, voice, filters and the other
tools on top of that HTML.

| Path | Page |
|---|---|
| `/`, `/opportunities/`, `/why-you-might-match/` | Home and searchable listings |
| `/opportunities/<title>/` | One per open opportunity |
| `/causes/`, `/causes/<slug>/` | One per cause in `causes.json` |
| `/questions/`, `/<category>/<question>/` | Funding questions (`src/lib/content.js`) |
| `/shortlist/`, `/letter-of-inquiry/` | Applicant tools |
| `/submit-request/` | Share Feedback or a Testimonial (Netlify Forms) |
| `/pricing/` | Free and Pro plans |

Cause pages with no open listing or update carry `noindex` and are left out of the
sitemap until they have something to show.

**Site address:** `SITE_URL` in `src/lib/site.js` drives canonical links, the sitemap,
`robots.txt` and structured data. The domain is `https://philanthropyconnect.org`;
`netlify.toml` sends the `www`, `http` and `netlify.app` addresses to it.

**Rebuilds:** pages are rendered at build time. The browser hides anything that has
expired since, but search engines see the last build, so rebuild at least weekly (any
push to `main`, or a Netlify build hook).

## Philanthropy Connect Pro

Settings are in `src/lib/site.js`: the Stripe Payment Links (monthly, annual, team) and the access code hash.
Each Payment Link must redirect to `https://philanthropyconnect.org/?pro=activated`. Set
`STRIPE_PORTAL_URL` to the Stripe customer portal login link so members can manage billing.

The free limits (3 saved grants, 1 letter per session, no export) are enforced in the
browser only (`src/lib/pro.js`). They are a gentle gate, not security.

## Telling search engines about changes

After a deploy has finished, run `npm run build` and then `npm run indexnow`. It sends the
sitemap URLs to IndexNow; `npm run indexnow -- /pricing/` sends only the paths you name.
HTTP 200 or 202 means the list was received. Google does not use IndexNow.

## Data

| File | Contents |
|---|---|
| `opportunities.json` | Open funding sources only. One record per line. |
| `signals.json` | Funder updates: open calls and announced future windows |
| `matches.json` | Funder and opportunity pairs (kept for the scheduled update; not shown on the site) |
| `causes.json` | Cause areas (`slug`, `name`, `featured`) |
| `archive.json` | Records removed from the site, with the reason. Not imported by anything. |

`opportunities.json` fields: `id`, `title`, `org`, `cause`, `type`, `amount` (largest
award to one applicant, or `null`), `location`, `url`, `desc`, `deadline`
(`YYYY-MM-DD`, `"Rolling deadline"` or `null`), plus:

| Field | Meaning |
|---|---|
| `eligibility` | Applicant types the funder says it accepts: `501(c)(3)`, `Fiscal Sponsor`, `Researcher`, `Higher Education`, `School`, `Government`, `Tribal`, `Community Group`, `For-profit`, `Social Enterprise`. `[]` if not stated. |
| `notEligible` | Optional. Types the funder rules out. |
| `unsolicitedLoi` | `true` if you can apply or inquire without an invitation, `false` if not, `null` if unknown |
| `lastVerified` | `YYYY-MM` when a person or the update task last checked the funder's page. Omit if not checked. |

`signals.json` records carry `eligibility`, `unsolicitedLoi` and `lastVerified` too.

Rules:

- Every `cause` must be a slug in `causes.json`.
- List only real funding sources, not organizations raising money for themselves.
- Never estimate a deadline, amount or eligibility. Leave it empty.
- "Why You Might Match" and "Are You Ready to Apply?" are generated from these fields
  alone, so what is not in the data is not claimed.

## Privacy

Payments happen on Stripe's pages; the site never sees card details.

Shortlists and closed-grant flags stay in the visitor's browser (`localStorage`). The
letter builder runs entirely in the browser. Report buttons open the visitor's
email app. The feedback form is sent to Netlify Forms, where the site owner reads it. Voice search uses the browser's speech service, which may send
audio to the browser vendor. Cloudflare Web Analytics is cookieless.
