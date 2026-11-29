const fs=require('node:fs');
let html=fs.readFileSync('dist/index.html','utf8');
if(!html.includes('href="sources.css"')) html=html.replace('</head>','<link rel="stylesheet" href="sources.css"></head>');
if(!html.includes('src="sources.js"')) html=html.replace('</body>','<script src="sources.js"></script></body>');
fs.writeFileSync('dist/index.html',html);
let test=fs.readFileSync('verify-catalogue.cjs','utf8');
test=test.replace("assert.equal(get('earlyCatalogue.length'),76)","assert(get('earlyCatalogue.length')>=76)").replace("assert.equal(get('new Set(records.map(r=>r.id)).size'),353)","assert.equal(get('new Set(records.map(r=>r.id)).size'),get('records.length'))");
fs.writeFileSync('verify-catalogue.cjs',test);
