# SwarSaaz playback audit
Compiled: 2026-11-07T16:39:33.365Z

## Scope and evidence
All 1757 current records have nonempty titles, stable unique record IDs and syntactically valid HTTPS source links. 0 structural issues were found. Metadata-source pages were not all independently live HTTP-tested.
There are 8 possible title/film duplicate groups; distinct source/recording IDs are retained for review rather than silently deleting versions.

Current player inventory: 281 unique videos + 36 playlists + 8 native recordings = 325 references.
Production attempts cover 325; 0 references have no recorded attempt. Latest outcomes per tested reference: {"playing":321,"provider-error":4}. Inconclusive buffering/timeouts are not confirmed missing videos.
Reports retain provider IDs, expected titles, timestamps, actual titles when supplied, error codes and test origin. No claim of universal or future availability is made.

## Repairs
- Detached Khal Nayak Hai Tu from the video titled Khal Nayak Hoon Main; the source record remains.
- Removed unavailable Devdas video and linked the official Eros album page. The modal makes no embedded-player claim.
- Corrected Hum Yaar Hai Tumhare, retaining the source-title alias.
- Resolved 166 official soundtrack rows to title-matched individual YRF videos in their associated film playlists.
- 25 film cards now start at their named featured song. Ten title-track references and two affected film cards were corrected after separating song-title text from film-name text. LoFi/mix alternatives are excluded from original-song matches.
- Preserved Jhankar, Reprise and other source version labels.
- Importers preserve per-track audited links and no longer copy a featured film video onto every album track.
- Three previously observed embedding errors have label-linked Spotify alternatives: Ek Dilruba Hai, Meri Mehbooba and Chunnari Chunnari. Spotify metadata/title checks and a rendered fallback player were verified; full Spotify streaming was not.
- Status messages use actual YouTube playing/error events; playlist-only and metadata-only rows are explicit.

## Remaining work
1368 records have no YouTube reference; 111 records have film playlists without verified exact-song playback. Community track language, original film dates and credits remain uncertain where labeled. A complete Hindi film/song register requires more source coverage and track-level reconciliation. The retrieved modern inventory still has 2632 pending releases, and its coverage reports document query gaps.
The latest public metadata import stopped on: Provider rate limit or temporary outage. Failures stay pending for a later run.

## Reproduce
Use audit.html on the production site for real player checks. audit?pending=1 checks new/inconclusive individual videos. Download its results, merge only production-origin reports with node merge-playback-audits.cjs <report1> <report2>, then run node prepare-audit-release.cjs. Metadata checks are separate from browser playback and must never replace actual observations.
