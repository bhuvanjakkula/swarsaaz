# SwarSaaz — स्वरसाज़
हर सुर में एक एहसास · An emotion in every note.

A colourful, responsive Hindi music discovery website with source-linked catalogue records, real studio film artwork, artist directories and provider-controlled listening.

## Current experience
- 1757 song/recording records; versions and overlapping source records are retained. This is not a unique-song count or a complete Hindi catalogue.
- 42 film collections; 183 artist profiles across actors, actresses, male/female singers, instrumentalists and composers.
- Live homepage song suggestions appear while typing in English or Hindi. Selecting an individual video or open recording starts its player directly; missing/playlist-only records show source options. Keyboard Arrow keys and Enter select results. The Songs filter covers the full imported song index. Localhost-restricted embeds have exact-song links to the published site. Hindi/Hinglish aliases, typo tolerance and year/decade filters run locally in the browser.
- 278 individual video-linked records, 111 playlist-only records and 1368 records with no YouTube reference.
- Eight source-attributed public-domain/open-license Indian recordings use native audio/video playback; regional and instrumental entries are labeled.
- 64 label-linked Spotify track references passed metadata checks. Optional embeds may offer previews or depend on account/region; full Spotify playback was not verified.
- Year-by-year coverage explorer (1930 onward), film/song search, reference-status filters, and source-linked JSON review-queue downloads.
- Local favourites, listening journeys, colour palettes and research drafts stay on the visitor's device. Drafts are not shared submissions.
- 2,883 modern release records are a separate source inventory, not extra imported songs. 2632 releases remain pending in that retrieved inventory.

## Playback evidence
325 of 325 active player references have recorded production-browser attempts. Outcomes: 321 playing events, 4 provider errors, 0 media errors, 0 inconclusive. An observation applies to its browser/location/session. Playlist playback does not establish an exact song match. Source URL syntax and metadata checks do not prove streaming.
See PLAYBACK-AUDIT.md, FUNCTIONAL-QA.md and dist/playback-health.json for evidence, tested workflows and remaining gaps. Delayed journey playback responses are cancelled after Pause, Next, queue rebuilding or rapid replay.

## Run and verify
Serve dist with Python's standard HTTP server:
python -m http.server 8787 --bind 127.0.0.1 --directory dist

Run every verify*.cjs script with Node, then python -m unittest test_pending_import.py test_song_title_match.py. No dependency installation is needed for this buildless site. Use node stamp-assets.cjs after changing scripts/styles/data and before packaging so returning visitors receive the changed assets.

## Incremental catalogue maintenance
python import-pending-releases.py --limit 50 resumes the retrieved release inventory in year-balanced batches, preserving stable recording IDs and uncertain credits/languages. It checkpoints after each release, waits between requests, stops on HTTP 429/503 or repeated failures, and leaves failed IDs pending. --cached-only avoids network calls. Reissues older than 2020 are excluded from this modern batch when the source identifies them. Empty source track lists do not imply album completeness.
The latest batch added 102 records from 41 releases. Stop reason: Provider rate limit or temporary outage. See pending-import-report.json.

After metadata changes, run node build-playback-audit.cjs and node prepare-audit-release.cjs. Production session reports are merged with merge-playback-audits.cjs; it checks origin and keeps the latest attempt per active reference. Preserve successful source references and rejected wrong-song IDs; do not assign a film's featured video to every soundtrack row.
The existing daily 10:00 Asia/Calcutta maintenance automation advances this queue and checks official new-release sources. It requires this computer/Codex to be running and provider access; it is not an always-on complete live feed.

## Hosting and assets
The existing owner-private Sites project and URL are retained. .openai/hosting.json declares static dist. Publish exact pushed source and its matching archive with the Sites workflow; preserve privacy.
Film artwork remains linked to official studio/label sources. Sultan deliberately uses the fully clothed official gallery still of Salman Khan and Anushka Sharma. Portraits retain individual Commons credit/license links. No commercial audio or lyrics were ingested.
