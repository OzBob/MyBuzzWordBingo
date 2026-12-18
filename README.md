# My Buzz Word Bingo

My Buzz Word Bingo is a browser-based bingo card for technical and team
vocabulary. The current version runs entirely in the browser: it loads a
versioned list of 500 words and phrases, randomly picks 25 distinct entries,
and displays them in a responsive 5 × 5 card. Select a square to mark it.
Completing a row, column, or diagonal announces **BINGO** with a flashing
overlay that can be dismissed. The page follows the device's light or dark
theme and supports keyboard interaction and reduced-motion preferences.

The textarea below the card starts with all 500 default entries. Edit or
paste one word or phrase per line, then select **Generate** to draw a fresh
card and clear all marks. Lists must contain 25 to 500 distinct entries after
whitespace normalization and case-insensitive deduplication. Invalid lists
leave the current card unchanged. Generate is disabled while fewer than 25
distinct entries are present. Edits and game state are not stored and
are lost on reload.

Email, Facebook, and X share controls prepare a message or share dialog.
Instagram copies the post text and opens Instagram for manual pasting and
posting; it does not support a prefilled web post composer. If clipboard
access is unavailable, a prompt lets you copy the text manually. Every share
uses the clean GitHub Pages URL and the default 500-term base, never your
edited list, marked squares, or current card. The game itself needs no
account, server, or external data source.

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
- Provide email, Facebook, X, and Instagram sharing controls.
- Deploy the static site to GitHub Pages.

### Phase 2: Editable word list — implemented

- Let players paste, edit, and validate up to 500 terms.
- Normalize and deduplicate entries, and require at least 25 distinct terms
  before generating a card.
- Use the player's edited list to create a fresh random card.

Remaining features are outlined in [future-plan.md](future-plan.md): Phase A
adds website/role-based vocabulary generation with no storage; Phase B adds
opt-in sharing with temporary storage. Each phase needs detailed architecture,
hosting, and Python-assisted research/extraction planning before implementation.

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
