# Twelve Cents

A one-page field guide to Spider-Man, set as a newsprint broadsheet. Named for
the cover price of *Amazing Fantasy* #15, which is where all of this starts.

Open `index.html`. There is no build step.

## What's in it

The origin as it was actually printed (eleven pages, in an anthology that had
already been cancelled), the web-shooters written up as a spec sheet, a sortable
ledger of sixteen rogues with first appearances and cover dates, a chronology of
key issues, the credits, and an ink chart. Footnotes at the bottom, because a
few of the well-known facts are wrong in interesting ways — the responsibility
line is a caption, not something Uncle Ben says.

## How it's built

Plain HTML, one stylesheet, two small scripts. No framework, no bundler, no
dependencies, no images.

- **`index.html`** — all the content. Works completely with JavaScript off.
- **`assets/css/twelve-cents.css`** — the whole design, sectioned by comment.
- **`assets/css/fonts.css`** — self-hosted `@font-face` rules.
- **`assets/js/web-canvas.js`** — the web in the header. Verlet points with
  distance constraints, laid down one strand at a time on load. The pointer
  tugs at nearby strands and they settle back.
- **`assets/js/paper.js`** — edition switch, table sorting, section marking,
  and one reveal. All of it is enhancement; delete the file and the page still
  reads.

Some notes on decisions, in case they're useful:

**The nameplate and the headline are SVG, not styled text.** A masthead has to
fill the measure exactly at every width, and a webfont's real metrics never
match the fallback's. Setting them as `<text>` with `textLength` and
`lengthAdjust="spacingAndGlyphs"` inside a `viewBox` means they scale to the
column and can't overflow, whichever font ends up loading.

**The halftone is an SVG `<pattern>`,** so the dot screen scales with the word
instead of turning into a checkerboard at small sizes. The blue copy sitting a
few units off behind it is a plate out of register, which is what four-colour
newsprint looked like when the press was running fast.

**Fonts are self-hosted** (latin subsets only, ~430 KB) so the page makes no
third-party requests and the type never swaps in late.

**Late edition** is the dark mode. It's a full palette swap, stored in
`localStorage` and applied by an inline script before first paint.

There's a print stylesheet. It prints reasonably, which felt like the least a
newspaper could do.

## Accessibility

Semantic landmarks and headings, a skip link, visible focus rings, `aria-sort`
and a live region on the sortable table, AA contrast throughout both editions,
and `prefers-reduced-motion` honoured — with motion off the web is solved and
drawn once, statically, and nothing else moves.

## Rights

Spider-Man, the *Daily Bugle* and every character named here belong to Marvel
Characters, Inc. This is an unofficial fan page and reproduces no artwork; the
spider mark and the web are drawn from scratch. The code is MIT. The fonts —
Archivo, Newsreader and Courier Prime — are under the SIL Open Font License 1.1.
