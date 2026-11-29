"""Use smaller date queries for years above the API's 500-result search window."""
import pathlib,json,datetime,time,urllib.request,urllib.parse
ROOT=pathlib.Path(__file__).resolve().parent;CACHE=ROOT/'metadata-cache';TODAY=datetime.date.today()
file=ROOT/'dist/modern-release-index.js';raw=file.read_text(encoding='utf-8');records={r['id']:r for r in json.loads(raw.split('=',1)[1].strip().rstrip(';'))}
report=json.loads((ROOT/'modern-index-report.json').read_text(encoding='utf-8'))
imported=json.loads((ROOT/'modern-import-report.json').read_text(encoding='utf-8'));processed={r['id'] for y in imported['years'] for r in y['processedReleases']};excluded={r['id'] for y in imported['years'] for r in y['excludedOlderAlbums']}
def fetch(url,key):
 p=CACHE/(key+'.json')
 if p.exists():return json.loads(p.read_text(encoding='utf-8'))
 for attempt in range(3):
  time.sleep(1.15 if attempt==0 else attempt*5)
  try:
   with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'SwarSaazPilot/1.0 (Hindi catalogue metadata research)'}),timeout=25) as response:data=json.load(response)
   p.write_text(json.dumps(data,ensure_ascii=False),encoding='utf-8');return data
  except Exception:
   if attempt==2:raise
for audit in report['years']:
 if not audit['failures'] and audit['retrieved']==audit['totalSearchMatches']:continue
 year=audit['year'];audit['previousErrors']=audit['failures'];audit['failures']=[];audit['partitions']=[]
 for start,end in [(f'{year}-01-01',f'{year}-06-30'),(f'{year}-07-01',f'{year}-12-31')]:
  query=f'lang:hin AND date:[{start} TO {end}]';offset=0;part=dict(query=query,retrieved=0,total=None);audit['partitions'].append(part)
  while True:
   try:
    url='https://musicbrainz.org/ws/2/release/?query='+urllib.parse.quote(query)+'&fmt=json&limit=100&offset='+str(offset)
    page=fetch(url,f'modern-partition-{start}-{end}-{offset}');part['total']=page['count']
    if page['count']>500:raise ValueError('Date partition exceeds 500 results; requires smaller intervals')
    for r in page.get('releases',[]):
     records[r['id']]=dict(id=r['id'],title=r['title'],year=year,date=r.get('date'),artists=[a['name'] for a in r.get('artist-credit',[]) if isinstance(a,dict) and a.get('name')],source='https://musicbrainz.org/release/'+r['id'],status='tracklist imported' if r['id'] in processed else 'older album excluded' if r['id'] in excluded else 'track import pending',language='Release marked Hindi; tracks unverified',verification='community-listed',metadataLicense='CC0 core metadata')
    part['retrieved']+=len(page.get('releases',[]));print(f'{start} to {end}: {part["retrieved"]}/{part["total"]}',flush=True)
    offset+=100
    if offset>=page['count'] or not page.get('releases'):break
   except Exception as error:audit['failures'].append(dict(query=query,offset=offset,error=str(error)));break
 audit['retrieved']=len([r for r in records.values() if r['year']==year])
 audit['completeAgainstReportedCount']=audit['retrieved']==audit['totalSearchMatches'] and not audit['failures']
 file.write_text('const modernReleaseIndex='+json.dumps(list(records.values()),ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8');report['records']=len(records);report['checkedAt']=str(TODAY)
 (ROOT/'modern-index-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')

