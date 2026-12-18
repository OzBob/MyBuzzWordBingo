# MyBuzzWordBingo
personalised team buzz word bingo, common lexicon imported from your website, current presenter topic, and their role(s)

## Implementation plan

This repository currently contains a plan, not a playable application.

### Phase 1: GitHub Pages bingo

1. Build a static, client-side page using HTML, CSS and JavaScript. Publish it
   with GitHub Pages, using relative asset paths so it works under the
   repository's `/MyBuzzWordBingo/` path. No server or credentials are needed
   to play.
2. Create a versioned static list of 500 distinct technical words or short
   phrases. Analyse the [GitHub Copilot page](https://github.com/features/copilot),
   [Copilot Fusion documentation](https://docs.github.com/en/copilot/concepts/models/copilot-fusion),
   and [Copilot documentation](https://docs.github.com/en/copilot), including
   recent Copilot entries in the [GitHub Changelog](https://github.blog/changelog/).
   Record the source URLs and access dates, extract and count candidate terms,
   normalize case and variants, and review the ranked results for relevance and
   duplicates. Supplement and document the selection if the sources do not
   yield 500 suitable terms. Commit the resulting list; do not fetch or analyse
   the sources in the player's browser.
3. On page load, randomly select 25 different entries without replacement and
   display them in a responsive 5 × 5 grid, with no free square. Each square
   is a button that toggles a green tick overlay without obscuring its text.
   Expose its selected state to assistive technology and support keyboard use.
4. After each toggle, check all five rows, five columns and two diagonals. When
   a new complete line appears, show a sheet-wide **BINGO** overlay, flashing
   for 10 seconds and then remaining visible until clicked or keyboard-dismissed.
   Dismissal must not immediately reopen the overlay for the same completed
   line; completing another line can announce bingo again. Respect reduced-motion
   preferences while keeping the message visible.
5. Verify the list has exactly 500 unique usable entries; card generation has
   25 unique entries; every line direction wins; incomplete lines do not; and
   toggling, dismissal, the 10-second transition and subsequent wins work.
   Also check keyboard and mobile use and the deployed GitHub Pages URL.

The versioned player data in `words.js` contains 500 unique, locally loaded
terms. Selection references: [GitHub Copilot](https://github.com/features/copilot),
[Copilot Fusion documentation](https://docs.github.com/en/copilot/concepts/models/copilot-fusion),
[GitHub Copilot documentation](https://docs.github.com/en/copilot), and
[GitHub Changelog](https://github.blog/changelog/) (reviewed 2026-12-18).

### Future phases

- **Editable list:** let players paste and edit up to 500 terms, validate and
  deduplicate them, and require at least 25 distinct entries to generate a card.
- **Website and role analysis:** accept a website and role, choose a knowledge
  domain and derive 500 relevant terms. Investigate consent, access restrictions,
  CORS, privacy and any backend or service needed before designing this feature.
- **Share by QR code:** encode a URL that shares the current list while letting
  each recipient generate a fresh random card. Investigate URL/QR size limits
  for 500 terms and a privacy-conscious storage alternative if needed.
