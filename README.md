# My Buzz Word Bingo

My Buzz Word Bingo is a browser-based bingo card for technical and team
vocabulary. The current version runs entirely in the browser: it loads a
versioned list of 500 words and phrases, randomly picks 25 distinct entries,
and displays them in a responsive 5 × 5 card. Select a square to mark it.
Completing a row, column, or diagonal announces **BINGO** with a flashing
overlay that can be dismissed. The page follows the device's light or dark
theme and supports keyboard interaction and reduced-motion preferences.

The X share control prepares a post with a link to the game. The Instagram
control copies the same post text and opens Instagram so it can be pasted into
a post. The game itself needs no account, server, or external data source.

## View the website

GitHub Pages URL: <https://ozbob.github.io/MyBuzzWordBingo/>

The Pages deployment workflow publishes the site from the `main` branch.
Changes on a feature branch appear on the website after they are merged and
the Pages deployment completes.

## Roadmap

### Phase 1: Static GitHub Pages bingo — implemented

- Show a randomly generated 5 × 5 card with no free square, drawn without
  replacement from the local 500-term list in `words.js`.
- Let players toggle squares and announce completed rows, columns, and
  diagonals with a dismissible BINGO overlay.
- Adapt to system light/dark mode, small screens, keyboard use, and reduced
  motion.
- Provide X and Instagram sharing controls.
- Deploy the static site to GitHub Pages.

### Phase 2: Editable word list — planned

- Let players paste, edit, and validate up to 500 terms.
- Normalize and deduplicate entries, and require at least 25 distinct terms
  before generating a card.
- Use the player's edited list to create a fresh random card.

### Phase 3: Website and role-based terms — planned

- Accept a website and a role or presenter topic as inputs.
- Identify a relevant knowledge domain and derive a bingo vocabulary for it.
- Assess consent, site access restrictions, privacy, CORS, and any backend or
  service needed before implementation.

### Phase 4: Shareable cards — planned

- Create a QR code and URL that share the selected word list.
- Let each recipient generate their own fresh random card from the shared list.
- Evaluate URL and QR-code size limits and a privacy-conscious storage option
  if a list cannot fit in the URL.

## Development

Run the focused card and word-list tests with:

```sh
node --test test.js
```

## Word-list provenance

The versioned 500-term vocabulary in `words.js` was curated for technical
teams using terminology from the following public references, reviewed on
2026-12-18:

- [GitHub Copilot](https://github.com/features/copilot)
- [Copilot Fusion](https://docs.github.com/en/copilot/concepts/models/copilot-fusion)
- [GitHub Copilot documentation](https://docs.github.com/en/copilot)
- [GitHub Changelog](https://github.blog/changelog/)

The list was normalized case-insensitively and deduplicated. Broader software
engineering, delivery, security, and collaboration terms supplement the
source material so Phase 1 contains exactly 500 distinct playable entries.
