# Lattice homepage — design

Replaces the current placeholder (a calligraphy image) on nox-decima.dev with a one-screen
homepage. Approved mock-up: https://claude.ai/artifact/8tq6GvVPSeMds7c8oykS84 (v8).

## Scope

One page. No blog, no other sections. Hosted on GitHub Pages as plain static files, no build step.

## Content

- **Nav:** nox mark + "nox" (links to top), `github` → https://github.com/NoxDecima,
  `mail` → mailto:info@nox-decima.dev, live clock "awake/asleep · HH:MM CET" (Europe/Amsterdam;
  awake 08:00–01:00).
- **Eyebrow:** `◦ FREELANCE · AI · BACKEND · DATA`
- **Headline:** `custom / data & AI / pipelines.` (last line in the blue→violet gradient)
- **Body:** "Freelance AI, backend and data engineer. I design and build custom infrastructure for
  AI and data work, from pipelines and models to the services and workflows that tie them into
  systems your team can rely on."
- **CTA:** `get in touch` (mailto) and `→ see my work on github`.
- **Meta line:** `◦ freelance AI engineering` · `◦ based in the Netherlands` · `◦ remote across the EU`
- **Legal strip** (bottom edge, always visible): `© 2026 Nox Industries` · `KvK 42002594` ·
  `BTW NL005425820B15` · `info@nox-decima.dev` · `legal notice ↗`.
- **Legal notice** (opens over the page): trade name Nox Industries; owner Sven Berberich;
  Zeeburgerkade 1284, 1019 VK Amsterdam, The Netherlands; info@nox-decima.dev; KvK 42002594;
  BTW-id NL005425820B15; one line: no cookies, no analytics, no third-party requests.
  This covers Art. 3:15d BW (Dutch implementation of the EU E-Commerce Directive, Art. 5).

## Visual

- Nox Noir palette and type from the mock-up: Inter (body), JetBrains Mono (display, UI).
- Background: the Lattice study from "Nox Hero Studies", alone — 72×80 hex pillars, edge fade
  into fog, pointer swell, violet writes, the mark forming every 13 s, bloom post-process.
  No study switcher, no readout.
- Desktop: field shifted right, copy bottom-left. Phone (≤860px): field in the upper half, copy
  below, legal strip wraps.

## Implementation decisions

- **Files:** `index.html` (markup), `style.css`, `lattice.js` (WebGL 2 field + clock),
  `fonts/*.woff2`, `favicon.svg` (the mark). Delete `nox.png` and the old styles; `CNAME` stays.
- **Lattice code:** ported from the mock-up, with code only the other studies used removed
  (glow sprites, line programs, Descent/Phosphor/Latent).
- **Fonts self-hosted** (Inter 400/500, JetBrains Mono 400/500/600, latin subset). No request to
  Google: under GDPR, loading Google Fonts discloses visitor IPs (LG München, 2022).
- **Legal notice uses the native HTML `popover` attribute** (`<button popovertarget>`), so it
  opens without JavaScript. No further fallback: popover is supported in all current browsers
  (Baseline 2024).
- **Fallbacks:** no WebGL 2 → plain dark background, page fully usable, no error message.
  `prefers-reduced-motion` → one still frame. Page text is in HTML, so it reads without JS.
- **Meta:** `<title>nox · custom data & AI pipelines</title>`, a meta description, favicon.

## Verification

Serve locally (`python3 -m http.server`) and check in a browser at desktop and phone widths:
the field renders and reacts to the pointer, the legal notice opens and closes, mail and github
links point to the right targets, no console errors, no requests to third-party hosts.
