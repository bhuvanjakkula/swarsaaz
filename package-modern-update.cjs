const fs=require('node:fs');
fs.copyFileSync('modern-index-report.json','dist/modern-index-report.json');
const report=JSON.parse(fs.readFileSync('modern-index-report.json','utf8'));
const notes=`\nModern release inventory: ${report.records} distinct source-linked releases are listed separately from the 1,655 song/recording records. Some releases match multiple years. Search pagination returned overlapping IDs and reported totals exceed unique retrieved IDs for several years; the JSON report explicitly records those gaps. Years above the 500-result search window were queried in smaller date ranges. Run index-modern-releases.py, complete-modern-index.py and reconcile-modern-index.py in sequence before refreshing the deployed index/report.\n`;
fs.appendFileSync('README.md',notes);fs.appendFileSync('MODERN-CATALOGUE.md',notes);
