"""Retain cross-year release membership and audit unique IDs instead of summing pages."""
import pathlib,json
ROOT=pathlib.Path(__file__).resolve().parent;CACHE=ROOT/'metadata-cache';file=ROOT/'dist/modern-release-index.js'
rows=json.loads(file.read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'));byid={r['id']:r for r in rows};report=json.loads((ROOT/'modern-index-report.json').read_text(encoding='utf-8'))
memberships={}
for audit in report['years']:
 year=audit['year'];ids=set()
 for pattern in [f'modern-index-{year}-*.json',f'modern-partition-{year}-*.json']:
  for p in CACHE.glob(pattern):
   page=json.loads(p.read_text(encoding='utf-8'))
   ids.update(r['id'] for r in page.get('releases',[]))
 memberships[year]=ids;audit['retrieved']=len(ids);audit['completeAgainstReportedCount']=len(ids)==audit['totalSearchMatches'] and not audit['failures']
for r in rows:r['years']=[year for year,ids in memberships.items() if r['id'] in ids]
report['records']=len(rows);report['countingNote']='One release can match multiple years through release events. Year totals count unique IDs within that query; global inventory counts unique release IDs across all years.'
file.write_text('const modernReleaseIndex='+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
(ROOT/'modern-index-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(dict(records=len(rows),years=[dict(year=y['year'],retrieved=y['retrieved'],reported=y['totalSearchMatches'],complete=y['completeAgainstReportedCount']) for y in report['years']])))
