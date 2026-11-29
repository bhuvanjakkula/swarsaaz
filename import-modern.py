"""Resumable year-balanced MusicBrainz core metadata import, no audio or lyrics."""
import json,time,urllib.request,urllib.parse,pathlib,datetime,sys
ROOT=pathlib.Path(__file__).resolve().parent;CACHE=ROOT/'metadata-cache';CACHE.mkdir(exist_ok=True)
TODAY=datetime.date.today();LIMIT=min(100,max(1,int(sys.argv[1]))) if len(sys.argv)>1 else 20
OFFSET=max(0,int(sys.argv[2])) if len(sys.argv)>2 else 0
if OFFSET>=500:raise ValueError('API search window ends at 500. Import pending release IDs from the partitioned inventory instead of deeper search offsets.')
LIMIT=min(LIMIT,500-OFFSET)
def fetch(url,key):
 p=CACHE/(key+'.json')
 if p.exists():return json.loads(p.read_text(encoding='utf-8'))
 for attempt in range(3):
  time.sleep(1.15 if attempt==0 else attempt*5)
  try:
   req=urllib.request.Request(url,headers={'User-Agent':'SwarSaazPilot/1.0 (Hindi catalogue metadata research; source links retained)'})
   with urllib.request.urlopen(req,timeout=25) as response:data=json.load(response)
   p.write_text(json.dumps(data,ensure_ascii=False),encoding='utf-8');return data
  except Exception:
   if attempt==2:raise
out=ROOT/'dist/modern-catalogue.js';records={};years=[];failures=[]
previousReport=ROOT/'modern-import-report.json'
prior=json.loads(previousReport.read_text(encoding='utf-8')) if previousReport.exists() else {}
priorYears={r['year']:r for r in prior.get('years',[])}
if out.exists():
 raw=out.read_text(encoding='utf-8-sig');records={r['id']:r for r in json.loads(raw.split('=',1)[1].strip().rstrip(';'))}
def save():
 out.write_text('const modernCatalogue='+json.dumps(list(records.values()),ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
 report=dict(checkedAt=str(TODAY),scope='Hindi-tagged releases dated 2020 through today; community metadata, not verified complete Hindi film coverage',perYearLimit=LIMIT,perYearOffset=OFFSET,recordCount=len(records),years=years,failures=failures)
 (ROOT/'modern-import-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
for year in range(2020,TODAY.year+1):
 end=str(TODAY) if year==TODAY.year else str(year)+'-12-31'
 query='lang:hin AND date:['+str(year)+'-01-01 TO '+end+']'
 priorYear=priorYears.get(year,{})
 audit=dict(year=year,query=query,totalSearchMatches=None,processedReleases=list(priorYear.get('processedReleases',[])),excludedOlderAlbums=list(priorYear.get('excludedOlderAlbums',[])),remainingSearchMatches=None);years.append(audit)
 try:
  page=fetch('https://musicbrainz.org/ws/2/release/?query='+urllib.parse.quote(query)+'&fmt=json&limit='+str(LIMIT)+'&offset='+str(OFFSET),f'modern-search-{year}-{LIMIT}-{end}-{OFFSET}')
  audit['totalSearchMatches']=page['count']
  for release in page.get('releases',[])[:LIMIT]:
   try:
    d=fetch('https://musicbrainz.org/ws/2/release/'+release['id']+'?inc=recordings%2Bartist-credits%2Brelease-groups&fmt=json','modern-release-'+release['id'])
    first=d.get('release-group',{}).get('first-release-date','')
    if first and first[:4].isdigit() and int(first[:4])<2020:
     if not any(r['id']==d['id'] for r in audit['excludedOlderAlbums']):audit['excludedOlderAlbums'].append(dict(id=d['id'],title=d['title'],firstReleaseDate=first))
     continue
    for medium in d.get('media',[]):
     for track in medium.get('tracks',[]):
      r=track.get('recording',{});rid=r.get('id')
      if not rid or not r.get('title'):continue
      key='mb-'+rid
      if key in records:continue
      records[key]=dict(id=key,title=r['title'],film=d['title'],filmYear=None,releaseYear=year,recordingYear=None,singers=[a['name'] for a in r.get('artist-credit',track.get('artist-credit',[])) if isinstance(a,dict) and a.get('name')],composers=[],lyricists=[],category='unclassified',variant='Release-listed recording',source='https://musicbrainz.org/recording/'+rid,sourceLabel='MusicBrainz · community metadata',reviewed=str(TODAY),verification='community-listed',language='Release marked Hindi; track language unverified',playback=dict(kind='source-only',videoId=None,playlistId=None),notes='Community release metadata; album title is not verified as a film title, artists are performer credits, and release year is not a verified recording year. Older release groups are excluded when their first-release date is known.',releaseSource='https://musicbrainz.org/release/'+d['id'],releaseGroupFirstDate=first or None,metadataLicense='CC0 core metadata')
    if not any(r['id']==d['id'] for r in audit['processedReleases']):audit['processedReleases'].append(dict(id=d['id'],title=d['title']))
   except Exception as error:failures.append(dict(year=year,id=release['id'],reason=str(error)))
   save();print(f'{year}: {len(audit["processedReleases"])} releases; {len(records)} retained records',flush=True)
  audit['remainingSearchMatches']=max(0,page['count']-len({r['id'] for r in audit['processedReleases']+audit['excludedOlderAlbums']}))
 except Exception as error:failures.append(dict(year=year,reason=str(error)))
 save()

