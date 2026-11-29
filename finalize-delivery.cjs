const fs=require('node:fs');const h=JSON.parse(fs.readFileSync('dist/playback-health.json','utf8')),p=JSON.parse(fs.readFileSync('pending-import-report.json','utf8'));const counts=h.browser.results.reduce((a,r)=>(a[r.status]=(a[r.status]||0)+1,a),{});const s=h.structure;const filmRows=JSON.parse(fs.readFileSync('dist/cinema-data.js','utf8').split('=').slice(1).join('=').trim().replace(/;$/,''));const featuredFilmCount=filmRows.filter(f=>f.videoId&&(f.playbackReview||'').includes('Featured song')).length;
fs.writeFileSync('README.md',`# SwarSaaz — स्वरसाज़
हर सुर में एक एहसास · An emotion in every note.

A colourful, responsive Hindi music discovery website with source-linked catalogue records, real studio film artwork, artist directories and provider-controlled listening.

## Current experience
- ${s.recordCount} song/recording records; versions and overlapping source records are retained. This is not a unique-song count or a complete Hindi catalogue.
- 42 film collections; 183 artist profiles across actors, actresses, male/female singers, instrumentalists and composers.
- Live homepage song suggestions appear while typing in English or Hindi. Selecting an individual video or open recording starts its player directly; missing/playlist-only records show source options. Keyboard Arrow keys and Enter select results. The Songs filter covers the full imported song index. Localhost-restricted embeds have exact-song links to the published site. Hindi/Hinglish aliases, typo tolerance and year/decade filters run locally in the browser.
- ${s.videoLinked} individual video-linked records, ${s.playlistLinked} playlist-only records and ${s.metadataOnly} records with no YouTube reference.
- Eight source-attributed public-domain/open-license Indian recordings use native audio/video playback; regional and instrumental entries are labeled.
- 64 label-linked Spotify track references passed metadata checks. Optional embeds may offer previews or depend on account/region; full Spotify playback was not verified.
- Year-by-year coverage explorer (1930 onward), film/song search, reference-status filters, and source-linked JSON review-queue downloads.
- Local favourites, listening journeys, colour palettes and research drafts stay on the visitor's device. Drafts are not shared submissions.
- 2,883 modern release records are a separate source inventory, not extra imported songs. ${p.remainingPendingReleases} releases remain pending in that retrieved inventory.

## Playback evidence
${h.browser.results.length} of ${h.coverage.currentUniquePlayerReferences} active player references have recorded production-browser attempts. Outcomes: ${counts.playing||0} playing events, ${counts['provider-error']||0} provider errors, ${counts['media-error']||0} media errors, ${counts.inconclusive||0} inconclusive. An observation applies to its browser/location/session. Playlist playback does not establish an exact song match. Source URL syntax and metadata checks do not prove streaming.
See PLAYBACK-AUDIT.md, FUNCTIONAL-QA.md and dist/playback-health.json for evidence, tested workflows and remaining gaps. Delayed journey playback responses are cancelled after Pause, Next, queue rebuilding or rapid replay.

## Run and verify
Serve dist with Python's standard HTTP server:
python -m http.server 8787 --bind 127.0.0.1 --directory dist

Run every verify*.cjs script with Node, then python -m unittest test_pending_import.py test_song_title_match.py. No dependency installation is needed for this buildless site. Use node stamp-assets.cjs after changing scripts/styles/data and before packaging so returning visitors receive the changed assets.

## Incremental catalogue maintenance
python import-pending-releases.py --limit 50 resumes the retrieved release inventory in year-balanced batches, preserving stable recording IDs and uncertain credits/languages. It checkpoints after each release, waits between requests, stops on HTTP 429/503 or repeated failures, and leaves failed IDs pending. --cached-only avoids network calls. Reissues older than 2020 are excluded from this modern batch when the source identifies them. Empty source track lists do not imply album completeness.
The latest batch added ${p.afterRecords-p.beforeRecords} records from ${p.processed.length} releases. Stop reason: ${p.stoppedReason||'Batch limit reached'}. See pending-import-report.json.

After metadata changes, run node build-playback-audit.cjs and node prepare-audit-release.cjs. Production session reports are merged with merge-playback-audits.cjs; it checks origin and keeps the latest attempt per active reference. Preserve successful source references and rejected wrong-song IDs; do not assign a film's featured video to every soundtrack row.
The existing daily 10:00 Asia/Calcutta maintenance automation advances this queue and checks official new-release sources. It requires this computer/Codex to be running and provider access; it is not an always-on complete live feed.

## Hosting and assets
The existing owner-private Sites project and URL are retained. .openai/hosting.json declares static dist. Publish exact pushed source and its matching archive with the Sites workflow; preserve privacy.
Film artwork remains linked to official studio/label sources. Sultan deliberately uses the fully clothed official gallery still of Salman Khan and Anushka Sharma. Portraits retain individual Commons credit/license links. No commercial audio or lyrics were ingested.
`);
fs.writeFileSync('PLAYBACK-AUDIT.md',`# SwarSaaz playback audit
Compiled: ${h.checkedAt}

## Scope and evidence
All ${s.recordCount} current records have nonempty titles, stable unique record IDs and syntactically valid HTTPS source links. ${s.structuralIssues.length} structural issues were found. Metadata-source pages were not all independently live HTTP-tested.
There are ${s.possibleCrossSourceDuplicates.length} possible title/film duplicate groups; distinct source/recording IDs are retained for review rather than silently deleting versions.

Current player inventory: ${s.videos.length} unique videos + ${s.playlists.length} playlists + ${s.native.length} native recordings = ${h.coverage.currentUniquePlayerReferences} references.
Production attempts cover ${h.browser.results.length}; ${h.coverage.pendingReferences?.length??h.coverage.pendingIndividualVideos.length} references have no recorded attempt. Latest outcomes per tested reference: ${JSON.stringify(counts)}. Inconclusive buffering/timeouts are not confirmed missing videos.
Reports retain provider IDs, expected titles, timestamps, actual titles when supplied, error codes and test origin. No claim of universal or future availability is made.

## Repairs
- Detached Khal Nayak Hai Tu from the video titled Khal Nayak Hoon Main; the source record remains.
- Removed unavailable Devdas video and linked the official Eros album page. The modal makes no embedded-player claim.
- Corrected Hum Yaar Hai Tumhare, retaining the source-title alias.
- Resolved ${h.resolution.resolved} official soundtrack rows to title-matched individual YRF videos in their associated film playlists.
- ${featuredFilmCount} film cards now start at their named featured song. Ten title-track references and two affected film cards were corrected after separating song-title text from film-name text. LoFi/mix alternatives are excluded from original-song matches.
- Preserved Jhankar, Reprise and other source version labels.
- Importers preserve per-track audited links and no longer copy a featured film video onto every album track.
- Three previously observed embedding errors have label-linked Spotify alternatives: Ek Dilruba Hai, Meri Mehbooba and Chunnari Chunnari. Spotify metadata/title checks and a rendered fallback player were verified; full Spotify streaming was not.
- Status messages use actual YouTube playing/error events; playlist-only and metadata-only rows are explicit.

## Remaining work
${s.metadataOnly} records have no YouTube reference; ${s.playlistLinked} records have film playlists without verified exact-song playback. Community track language, original film dates and credits remain uncertain where labeled. A complete Hindi film/song register requires more source coverage and track-level reconciliation. The retrieved modern inventory still has ${p.remainingPendingReleases} pending releases, and its coverage reports document query gaps.
The latest public metadata import stopped on: ${p.stoppedReason||'Batch limit'}. Failures stay pending for a later run.

## Reproduce
Use audit.html on the production site for real player checks. audit?pending=1 checks new/inconclusive individual videos. Download its results, merge only production-origin reports with node merge-playback-audits.cjs <report1> <report2>, then run node prepare-audit-release.cjs. Metadata checks are separate from browser playback and must never replace actual observations.
`);
console.log(JSON.stringify({records:s.recordCount,outcomes:counts,pendingReleases:p.remainingPendingReleases}));





