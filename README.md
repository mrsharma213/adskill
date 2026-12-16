# tw.nik.co

One page for the DTC ad creative engine, the free Moby by Triple Whale skill from the Triple Whale webinar with Maxx on Wednesday, December 16, 2026, 1 to 2pm ET.

The page is a static Next.js route. The signup form is a server route that writes to the same Sailthru list as [nik.co/subscribe](https://nik.co/subscribe).

## Run

```bash
npm install
npm test
npm run build
npm run dev
```

## Signup

The form asks for an email and an X handle. On submit the server:

1. Looks the email up in Sailthru. If it is already on the `Sharma` list, it does not subscribe again.
2. If it is not on the list, it adds `Sharma` the same way `nik-sharma-site` does (`lists.Sharma = 1`, `source = sunday-field-notes`).
3. Writes the lead on that Sailthru profile as custom vars: `x_handle`, `lead_source` (`triple-whale-webinar-2026-12-16`), and `lead_timestamp`. Sailthru merges vars, so an existing subscriber keeps their original `source` and `signup_timestamp`.
4. Returns the download, the copy button, and the calendar links.

Opted-out or hard-bounced addresses are not written and do not get the file. A honeypot field and a short in-memory rate limit sit in front of Sailthru.

The skill file is `public/dtc-ad-creative-engine/SKILL.md`. The link is rendered only after a successful submit. The file is still a static URL, so the gate is the path on the page, not a lock.

`lead_source` is a separate var from `source`. On nik.co, `source` means the Sunday letter (`sunday-field-notes`) and is what the welcome logic expects. The webinar id lives in `lead_source` so that value is not overwritten.

The lead lives on the Sailthru profile, in the custom vars above. Sailthru supports those fields, so this app does not also write the Neon `publisher_subscribers` table (that table has no X handle column).

## Env vars for Vercel

Set these on the adskill project. Copy the values from the `nik-sharma-site` Vercel project. Same names. Do not commit them.

| Name | Required | Where the value comes from |
| --- | --- | --- |
| `SAILTHRU_API_KEY` | Yes | The same variable on the `nik-sharma-site` Vercel project. |
| `SAILTHRU_API_SECRET` | Yes | The same variable on the `nik-sharma-site` Vercel project. |
| `SAILTHRU_NEWSLETTER_LIST` | Yes | The same variable on the `nik-sharma-site` Vercel project. The live subscribe route only runs when this is exactly `Sharma`. |
| `NEWSLETTER_SIGNUP_ENABLED` | No | The same variable on `nik-sharma-site`, if it is set. Leave it unset, or set anything other than `false`. `false` turns signup off. |

Scope them to Production unless you mean to write preview signups into the real Sharma list. Whitespace around the key and secret is trimmed, matching `confirmNewsletter` in `nik-sharma-site`.

No `DATABASE_URL`. The Sunday list is Sailthru.

## Share image and video

`public/share/adskill.png` is the 1200 by 630 share image (paper, the headline, masthead, the webinar date and the top of SKILL.md).

The page also advertises `https://tw.nik.co/share/adskill.mp4` (`og:video`, video/mp4, 1200 by 630). That file is not in the repo. Drop it at `public/share/adskill.mp4` when it is ready. Until then the video tags point at a URL that 404s.

## Tokens

Colors are the live nik.co app shell, read from the deployed CSS on December 16, 2026: paper `#f4f1ec`, ink `#20201e`, muted `#6d6a65`, line `#d8d3cc`, violet `#5e50c3`. Violet is only on the submit and download buttons. `#171719` in that CSS is the dark theme background, not the light text color, so the page uses the light ink.

Headlines use Inter Display Bold, the wordmark uses Inter Display Black, and the body uses Inter. Those are the families served on nik.co.
