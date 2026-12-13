# Book of Code

A complete, searchable book app adapted from [trimstray’s The Book of Secret Knowledge](https://github.com/trimstray/the-book-of-secret-knowledge), with uniform illustrated visuals, full chapter reading pages, source examples, global study links, a reading list, and personal effectiveness ratings.

**Intended Pages address (deployment not yet enabled):** https://ionity-global-pty-ltd.github.io/Book-of-Code/

## Study the book

Search by tool, topic, command, or natural-language intent such as “how do I monitor a network?”. Local concept expansion ranks matches without sending searches anywhere; it is not an LLM. Filter by chapter, topic, and safety guidance. Click a resource title for study guidance, source examples where available, a shareable link, and your own effectiveness rating. Every original chapter remains available as a standalone, indexable HTML page, including all original shell code blocks. The complete original Markdown is downloadable.

Use the A–Z, 0–9, or `#` filters to browse resource names, and the numbered controls to turn catalogue pages. Filters and page numbers are included in the address so a view can be shared. The chapter index groups the original book into 15 chapter folders, with previous/next chapter links; original examples are preserved rather than rewritten. The starter examples search for networking, containers, and shell resources.

Reading lists and ratings stay in this browser’s local storage. They are not synced or sent to a server. Storage errors are displayed; the app remains usable without persistence.

**Optional AI:** “Ask AI” uses GitHub Models (`openai/gpt-4.1-mini`). Supply a GitHub token with `models:read` access and explicitly consent to sending your question and up to eight matching excerpts to GitHub’s inference service. The token remains in memory and is cleared when the dialog closes. Never commit it. Availability depends on access, quotas, and browser CORS; failures are shown, not replaced with fake answers. Responses are unverified study suggestions with matched source links.

## Ratings and safety

Importance is a transparent, topic-based study heuristic: 5/5 for foundational categories (shells, editors, version control, networking, monitoring, containers, manuals), 3/5 otherwise. Effectiveness starts **unrated** and is a personal 1–5 assessment, not an invented performance benchmark. Safety flags are conservative text heuristics, not security certification. All tools need review; security and shell examples require an authorized, isolated lab. Never blindly execute commands from the book. Upstream links may be outdated; inclusion does not establish current maintenance.

## Local development

Requires Node.js 22.12+.

```sh
npm ci
npm run build
npm run dev
```

Build first to create the catalogue used by the development server. `npm run build` creates `dist/`, all 15 chapter pages, `sitemap.xml`, and `robots.txt`. `npm test` verifies catalogue completeness and search behavior. `npm run test:browser` runs browser checks after `npx playwright install chromium`.

## Hosting and indexing

The app is static and needs no backend. Publish the output of `npm run build` to GitHub Pages under `/Book-of-Code/`. This session was denied permission to register an automatic Pages deployment workflow, so no deployment workflow is included and the intended website address is not claimed live.

The build publishes an HTML chapter index and chapter pages with canonical URLs, social metadata, a sitemap, and robots.txt. Search-engine discovery is supported, but actual inclusion is controlled by search engines and requires deployment; no submission or indexing is implied. URLs assume the intended Pages address above. Resource deep links use `?resource=<id>`; filtered and numbered catalogue views use query parameters. Original source and the JSON catalogue are published with the site.

## Source provenance and updates

The full source is pinned to commit `7d37069a361d3fd9f214480755f7969744e866fa`. `data/upstream.md` is the unabridged source; `data/upstream-LICENSE.md` preserves its **MIT License, Copyright (c) 2017 trimstray**. Attribution accompanies every chapter and the catalogue. Original images are preserved in chapter rendering. The Ionity Global logo is from the [Ionity Global assets repository](https://github.com/Ionity-Global/ionity-assets-ionity-global-jwva), with its repository license in `assets/ionity-assets-LICENSE.txt`; the library SVG illustrations and icons are original and self-hosted. Remote source images and optional Google Fonts may contact their publishers; core browsing does not require them.

To update, fetch upstream README and license together, update `revision` in `scripts/catalog.mjs`, then run tests and build. Do not remove attribution or imply historical tool links are verified safe. App code is MIT licensed; third-party linked resources retain their own licenses.
