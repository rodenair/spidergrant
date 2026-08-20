# Parker Access Co.

A single-page site for a rope access and façade contractor in Queens. The
company is fictional — it's Spider-Man, running a business — but everything
structurally is what a real trade services company needs: services with
prices, a process, a coverage table, proof, a working estimator, a survey
form and a footer with licence numbers on it.

Open `index.html`. There is no build step.

## Why it's built this way

The brief was a website that doesn't read as machine-generated. The failure
mode isn't ugliness, it's genericness — a hero that could sit above any
product, three identical feature cards, and copy that never commits to a
number. So the whole page is organised around one rule: **say specific
things, and build the specific thing that says them.**

In practice that meant:

**Publish real numbers.** Prices by building height, drop counts, response
times per neighbourhood, wind limits, insurance figures, booking lead times
by season. A site that names a price is a site somebody had to think about.

**Say what you don't do.** There's a black box in the services section
listing the work we turn away, and the FAQ admits we can't file your FISP
report because we're not the engineer. Refusals are the least fakeable thing
on a business site.

**Let the tool actually work.** The estimator on the pricing section runs the
same arithmetic the survey sheet does — a drop is one full-height descent, a
clean is priced per storey-drop with an efficiency curve because you only rig
once — and its output lands inside the published price bands. Ask it about
repairs and it refuses to give a number, which is the honest answer.

**One custom drawing, not stock photography.** The hero is a technical
elevation of a rigged tower: window grid, dimension line, annotated anchors,
exclusion zone, scale bar. It's generated to exact coordinates rather than
drawn by eye, and the Open Graph card reuses the same SVG so the two can
never drift apart. There are no photographs anywhere, which is a deliberate
choice — see *Swapping in real content* below.

**A device that belongs to this business.** A rope runs down the left margin
of the page with a numbered anchor at every section, and a descender that
rides down it as you scroll. It's a rope access company. On any other site
it would be decoration; here it's the product.

**Type as a system, not a font pairing.** Three cuts of one superfamily —
IBM Plex Sans Condensed for display, Plex Sans for reading, Plex Mono for
every number and technical label. Numbers are tabular throughout. Self-hosted
latin subsets, so no third-party requests and no late swap.

**A voice with a point of view.** Plain, blunt, occasionally dry. The
testimonial section includes a one-star review, with the owner's reply
underneath.

## Files

- `index.html` — the whole page. Complete and usable with JavaScript off.
- `assets/css/site.css` — the design, sectioned by comment.
- `assets/css/fonts.css` — self-hosted `@font-face` rules.
- `assets/js/site.js` — mobile nav, the rope, the estimator, form validation,
  section marking, one reveal. All enhancement; nothing here is load-bearing.
- `assets/img/og.png` — 1200×630 share card, rendered from the site's own SVG.
- `attempts/01-twelve-cents/` — an earlier attempt at the same brief, done as
  an editorial newsprint piece. Kept for comparison.

## Swapping in real content

For an actual client, three things change and nothing else has to:

1. **Photographs.** This build uses none, because generated or stock imagery
   is the single loudest tell. A real contractor has photographs of their own
   crews on real buildings, and those go in the hero and the crew section,
   replacing the elevation drawing and the monogram tiles. Keep the drawing
   as a supporting diagram — it explains the method better than a photo does.
2. **The numbers.** Prices, response times, insurance values, licence numbers
   and the estimator's rate constants are all invented and all in obvious
   places. The estimator's model is documented in a comment above it.
3. **The JSON-LD block** in `<head>`, which describes the business to search
   engines and needs real address, hours and service data.

## Checks it passes

One `<h1>`, no skipped heading levels, a real `<label for>` on every control,
one each of the banner/main/footer/nav landmarks, `aria-invalid` and per-field
messages on the form with focus moved to the first bad field, `aria-expanded`
on the mobile menu with Escape to close, a `<title>` on the drawing, AA
contrast throughout including the reds on the dark bands, and
`prefers-reduced-motion` honoured — the rope stops riding and nothing fades
in. Tested at thirteen viewport widths from 320 px up.

## Rights

Parker Access Co. is fictional. Spider-Man and related characters are the
property of Marvel Characters, Inc.; this is an unofficial design exercise
and reproduces no artwork. Phone numbers, licence numbers, prices and reviews
are invented, and the form sends nothing anywhere. IBM Plex is licensed under
the SIL Open Font License 1.1. The code is MIT.
