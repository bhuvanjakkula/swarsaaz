"""Index every paginated result of the bounded modern Hindi-release query, not audio or tracks."""
import pathlib,json,urllib.request,urllib.parse,time,datetime
ROOT=pathlib.Path(__file__).resolve().parent;CACHE=ROOT/'metadata-cache';TODAY=datetime.date.today();records={};audit=[]
imported=json.loads((ROOT/'modern-import-report.json').read_text(encoding='utf-8'))
processed={r['id'] for y in imported['years'] for r in y['processedReleases']}
excluded={r['id'] for y in imported['years'] for r in y['excludedOlderAlbums']}
def fetch(url,key):
 p=CACHE/(key+'.json')
 if p.exists():return json.loads(p.read_text(encoding='utf-8'))
 for attempt in range(3):
  time.sleep(1.15 if attempt==0 else 5*attempt)
  try:
   with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'SwarSaazPilot/1.0 (Hindi catalogue metadata research; source links retained)'}),timeout=25) as response:data=json.load(response)
   p.write_text(json.dumps(data,ensure_ascii=False),encoding='utf-8');return data
  except Exception:
   if attempt==2:raise
def save():
 (ROOT/'dist/modern-release-index.js').write_text('const modernReleaseIndex='+json.dumps(list(records.values()),ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
 (ROOT/'modern-index-report.json').write_text(json.dumps(dict(checkedAt=str(TODAY),records=len(records),years=audit,scope='All retrieved search pages for Hindi-tagged release dates 2020 through today; not an exhaustive Hindi song or original-recording register'),ensure_ascii=False,indent=2),encoding='utf-8')
for year in range(2020,TODAY.year+1):
 end=str(TODAY) if year==TODAY.year else str(year)+'-12-31';q=f'lang:hin AND date:[{year}-01-01 TO {end}]';offset=0
 status=dict(year=year,totalSearchMatches=None,retrieved=0,failures=[]);audit.append(status)
 while True:
  if offset>=500:
   status['failures'].append(dict(offset=offset,error='API search window is limited to 500 results; run complete-modern-index.py for smaller date partitions'));save();break
  try:
   page=fetch('https://musicbrainz.org/ws/2/release/?query='+urllib.parse.quote(q)+'&fmt=json&limit=100&offset='+str(offset),f'modern-index-{year}-{end}-{offset}');status['totalSearchMatches']=page['count']
   for r in page.get('releases',[]):
    records[r['id']]=dict(id=r['id'],title=r['title'],year=year,date=r.get('date'),artists=[a['name'] for a in r.get('artist-credit',[]) if isinstance(a,dict) and a.get('name')],source='https://musicbrainz.org/release/'+r['id'],status='tracklist imported' if r['id'] in processed else 'older album excluded' if r['id'] in excluded else 'track import pending',language='Release marked Hindi; tracks unverified',verification='community-listed',metadataLicense='CC0 core metadata')
   status['retrieved']+=len(page.get('releases',[]));print(f'{year}: indexed {status["retrieved"]}/{page["count"]} release matches',flush=True);save()
   offset+=100
   if offset>=page['count'] or not page.get('releases'):break
  except Exception as error:status['failures'].append(dict(offset=offset,error=str(error)));save();break
 save()

