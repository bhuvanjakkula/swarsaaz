# Source access audit · 6 November 2026

This is an access audit, not a claim that all Hindi music websites or films have been catalogued.

| Source | Observed access | Data in this project |
| --- | --- | --- |
| Yash Raj Films official music directory | Readable public directory | 277 factual track records from 34 linked soundtrack pages; further albums pending |
| MusicBrainz public API | Available with meaningful User-Agent and at most one request per second | Historical release-language query; CC0 core recording/title/credit metadata only |
| Tips Music public licensing track directory | Five pages readable | 96 titles/provider references, plus six records reviewed against official legacy album pages; unknown dates/language/credits remain pending |
| Hindi Film Geet Kosh | FAQ readable | Reference link only; no bulk database copied; archive acknowledges historical gaps |
| T-Series official music directory | Readable | Source directory link; album-level import pending |
| Saregama Hindi film catalogue | Search-indexed page; direct fetch returned 403 | External link only; no access restriction bypass |
| JioSaavn | Research tool could not open official domain | External link only; no unofficial API used |
| YouTube Music | Unsupported-browser response | External link only; separate existing official YouTube embeds remain provider-controlled |
| Spotify | Research retrieval returned 500 | External link only; no connected account or catalogue API |
| Apple Music | Research retrieval unavailable | External link only; no connected account or catalogue API |

`expand-early.py` imports the first 100 search matches for `lang:hin AND date:[1930 TO 1959]`, stopping at the returned count. Search indexes can change. This query is not the set of all Hindi film releases. A Hindi language tag belongs to a release, not necessarily every recording. Compilation titles are not asserted to be film titles. Release dates are not recording or film dates. Performer credits are not independently verified singer credits.

Successful responses are cached locally in ignored `metadata-cache/`. Rerunning resumes from cached responses and merges stable recording IDs into the existing dataset. Failed requests are retried at most three times, then logged. Reports are written after every completed page. Keep the previous dataset if an entire request page fails. The old PowerShell first-page importer is retained for provenance; use the resumable Python importer for expansion rather than replacing the growing dataset with the first page.

Review `early-import-report.json` for the actual successful releases, failures and retained record count. `dist/sources.js` distinguishes imported data, readable directories, reference archives and external services. Metadata access never establishes streaming permission. No music audio, lyrics, ratings or tags are collected by this importer.

Primary documentation: https://musicbrainz.org/doc/MusicBrainz_API and https://musicbrainz.org/doc/About/Data_License . Commercial API use requires an appropriate MusicBrainz arrangement; this private pilot is not monetized.
