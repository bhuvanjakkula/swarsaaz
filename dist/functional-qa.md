# SwarSaaz functional check summary
Checked 7 November 2026. Evidence applies to the tested build, browser and session.

| Segment | Result | Evidence |
| --- | --- | --- |
| Branding and navigation | Passed | SwarSaaz / स्वरसाज़ and the requested tagline render; section navigation and collection expansion work. |
| Live homepage song search | Fixed and passed | Typing shows song-only suggestions without submitting; partial, Hindi and unspaced titles are supported. Selecting a verified song opens its player directly. Arrow keys/Enter, no-match and metadata-only states were tested. |
| Hindi and typo search | Passed | लता मंगेशकर returns Lata and credited recordings; Hrithk Roshan returns Hrithik and related films. |
| Artist directories | Passed | All six role tabs render correct counts: actors 36, actresses 30, male singers 39, female singers 32, instrumentalists 16, composers 33. Roles overlap. |
| Catalogue filters | Passed | Exact year, source and reset tested live; 2025 MusicBrainz filter returned 111 records, reset returned all 1,757. Automated checks cover versions, dates and empty results. |
| Expandable collections | Passed | Song rows expand from 30 to 60; artist cards from 12 to 24; film cards from 8 to 16. |
| Saved songs | Passed | Save state survives reload. The temporary change was reversed and the original count restored. |
| Colour palettes | Passed | Palette changes survive reload. The original Festival setting was restored. |
| Memory radio | Passed | Instrumental queue builds; real audio advances; Next plays Sitar, Pause stops it. |
| Loading / pause race | Fixed | A deferred play response previously overwrote Pause. Request cancellation now protects Pause, Next, queue rebuilding and rapid replay; regression checks pass. |
| Coverage explorer | Passed | Year/film/status filters work; an exported queue was downloaded and verified to contain nine source-linked Sultan records for 2016. |
| Modern release index | Passed | Year/status filters tested; 2024 pending filter returned 327 release records. Releases remain separate from song records. |
| Research draft validation | Automated checks passed | Title, year, source URL and local draft validation tested. Drafts remain local and are not shared submissions. |
| YouTube / native players | Audited | All 325 active references have browser observations: 321 playing events, four provider embedding errors, zero inconclusive and zero untested. Includes individual videos, playlists and native recordings; a playlist event does not verify every song in it. |
| Spotify | Limited | 64 label-linked track URLs passed metadata checks. The Ek Dilruba Hai embed rendered the correct title/artists. Full-song playback, subscription and regional entitlement were not verified. |
| Other music platforms | Reference links | Directory/source links are provided; no complete JioSaavn, Apple Music, Saregama or T-Series catalogue/account API is connected. |
| Future updates | Configured | Daily local maintenance advances a checkpointed backlog. Codex/computer must be running and provider access must work. |

## Provider blocks
Ek Dilruba Hai, Meri Mehbooba, Chunnari Chunnari and Choomantar reported YouTube embedding disabled in the recorded sessions. Correct external YouTube/source links remain available; the first three also have label-linked optional Spotify players. A valid link does not guarantee full streaming.

## Catalogue scope
There are 1,757 source-linked records, including versions and cross-source entries. Of these, 278 have individual YouTube references, 111 have film-playlist references only, and 1,368 have no YouTube reference. This is not a gap-free register of all Hindi songs and not every record has a verified player.
All 1,435 known video entries reported by the observed film playlists returned metadata. 166 soundtrack rows now have conservative song-title/version matches. The 2,883-release modern inventory still has 2,632 pending imports; the latest batch stopped on an HTTP 503 and retained its progress.

## Validation
All 15 JavaScript verification suites and six Python tests pass. Actual browser checks cover the workflows above; they are not a guarantee that every external service, account or future session will work.
Playback observations span 6–7 November 2026 and retain individual timestamps in playback-health.json.


Search update: the top box previously had no live input handler. It now uses the complete song catalogue, deduplicates equivalent suggestions and labels listening availability. The Songs filter includes extended catalogue and recent-release records. Tum Hi Ho was blocked by YouTube on localhost but played on the published site; local players offer an exact-song published-site link. Native keyboard selection played the full 39-second Carnatic Flute recording locally.
