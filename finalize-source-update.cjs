const fs=require('node:fs');
const report=JSON.parse(fs.readFileSync('early-import-report.json','utf8'));
const total=277+report.importedRecordings+18;
let readme=fs.readFileSync('README.md','utf8').replace(/371 song\/recording catalogue records, including 355 added source-linked records; 624 cross-entity search entries/,`${total} song/recording catalogue records, including ${total-16} added source-linked records; ${total+253} cross-entity search entries`);
readme+=`\nSource-access expansion (6 November 2026): reviewed nine labels, archives and platforms. ${report.releases.length} historical MusicBrainz releases processed from ${report.totalSearchMatches} search matches, retaining ${report.importedRecordings} distinct recording IDs (${report.failures.length} failed requests). These are release-language community records, not independently verified Hindi film songs. See SOURCE-ACCESS.md and early-import-report.json. The new Music sources section distinguishes imports from directory/reference/external links. Python expansion is cached and resumable; soundtrack refreshes preserve previous records on source failures.\n`;
fs.writeFileSync('README.md',readme);
fs.copyFileSync('early-import-report.json','dist/early-import-report.json');
console.log(JSON.stringify({totalCatalogueRecords:total,searchEntityRecords:total+253,processedReleases:report.releases.length,searchMatches:report.totalSearchMatches,failures:report.failures.length}));
