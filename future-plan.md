# Future plan

The static bingo page now supports an editable default list of 500 terms,
local card regeneration, and sharing the default GitHub Pages URL. Custom
terms and marked squares are not stored or included in current share links.

Before implementing each phase below, use a high-effort model to produce a
detailed plan, including architecture, hosting options and costs, privacy,
failure handling, accessibility, and acceptance tests. These are future
capabilities, not services to provision now.

## Phase A: My bingo, with no storage

- Accept a website URL plus a role, presenter topic, or knowledge domain.
- Plan Python-assisted web search, permitted website downloads, text
  extraction, and keyword identification to produce a relevant vocabulary.
- Normalize and deduplicate candidate words and phrases; let the player
  review and edit up to 500 entries before generating a card.
- Assess robots.txt, site terms, consent, copyright, rate limits, CORS,
  unsafe URLs, and untrusted downloaded content before fetching anything.
- Decide where Python runs: evaluate local tooling versus an ephemeral
  service alongside the GitHub Pages frontend. Pages alone cannot run a
  Python backend or bypass browser cross-origin restrictions.
- Keep submitted URLs, source content, generated lists, and game state out
  of persistent storage and logs; define transient processing and cleanup.
- Preserve manual editing when search, downloads, or extraction fail.

## Phase B: Shared bingo, with temporary storage

- Share a reviewed vocabulary using a short URL and QR code; recipients
  generate their own random cards from the same list.
- Plan a small API and temporary datastore, hosting and cost limits,
  unguessable share identifiers, expiry/TTL enforcement, deletion, and cleanup
  (including logs and backups). Do not assume GitHub Pages supplies storage.
- Define retention duration, size limits, access controls, abuse prevention,
  and clear consent before uploading a custom vocabulary.
- Provide understandable expired/missing-link states and failure recovery.
- Decide explicitly whether sharing covers vocabulary only or also live
  multiplayer state; synchronized games are not yet a confirmed requirement.
- Keep default-page social sharing separate from opt-in custom-list sharing.
