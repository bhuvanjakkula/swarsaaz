"""Resumable CC0 core metadata import. No audio, lyrics, tags or ratings."""
import json, time, urllib.request, pathlib, datetime
ROOT=pathlib.Path(__file__).resolve().parent
CACHE=ROOT/'metadata-cache'; CACHE.mkdir(exist_ok=True)
AGENT='SwarSaazPilot/1.0 (Hindi music metadata research; MusicBrainz source links retained)'
def fetch(url,key):
    path=CACHE/(key+'.json')
    if path.exists(): return json.loads(path.read_text(encoding='utf-8'))
    for attempt in range(3):
        time.sleep(1.15 if not attempt else 5*attempt)
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':AGENT}),timeout=25) as response:
                result=json.load(response)
            path.write_text(json.dumps(result,ensure_ascii=False),encoding='utf-8')
            return result
        except Exception:
            if attempt==2: raise
raw=(ROOT/'dist/early-catalogue.js').read_text(encoding='utf-8-sig').strip()
records={r['id']:r for r in json.loads(raw[raw.index('=')+1:].rstrip(';'))}
audit=[]; failures=[]; total=None
for offset in range(0,100,10):
    url='https://musicbrainz.org/ws/2/release/?query=lang%3Ahin%20AND%20date%3A%5B1930%20TO%201959%5D&fmt=json&limit=10&offset='+str(offset)
    try: page=fetch(url,'early-search-'+str(offset));total=page['count']
    except Exception as error: failures.append({'offset':offset,'error':str(error)});continue
    for release in page.get('releases',[]):
        try:
            detail=fetch('https://musicbrainz.org/ws/2/release/'+release['id']+'?inc=recordings%2Bartist-credits&fmt=json','release-'+release['id'])
            for medium in detail.get('media',[]):
                for track in medium.get('tracks',[]):
                    r=track.get('recording',{}); rid=r.get('id')
                    if not rid or not r.get('title'): continue
                    key='mb-'+rid
                    if key in records: continue
                    date=detail.get('date',''); year=int(date[:4]) if date[:4].isdigit() else None
                    records[key]=dict(id=key,title=r['title'],film=detail['title'],filmYear=None,releaseYear=year,recordingYear=None,singers=[a['name'] for a in r.get('artist-credit',track.get('artist-credit',[])) if isinstance(a,dict) and a.get('name')],composers=[],lyricists=[],category='unclassified',variant='Release-listed recording',source='https://musicbrainz.org/recording/'+rid,sourceLabel='MusicBrainz · community metadata',reviewed=str(datetime.date.today()),verification='community-listed',language='Release marked Hindi; track language unverified',playback=dict(kind='source-only',playlistId=None,videoId=None),notes='Release date and performer credits are community metadata, not independently verified film or vocal credits. Release language does not establish track language.',releaseSource='https://musicbrainz.org/release/'+detail['id'],metadataLicense='CC0 core metadata')
            audit.append(dict(id=detail['id'],title=detail['title'],status='imported'))
        except Exception as error: failures.append(dict(id=release['id'],error=str(error)))
        print(str(len(audit))+' releases processed; '+str(len(records))+' retained recording IDs',flush=True)
    ordered=sorted(records.values(),key=lambda r:(r.get('releaseYear') or 9999,r['film'],r['title']))
    (ROOT/'dist/early-catalogue.js').write_text('const earlyCatalogue='+json.dumps(ordered,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
    (ROOT/'early-import-report.json').write_text(json.dumps(dict(query='lang:hin AND date:[1930 TO 1959]',totalSearchMatches=total,importedRecordings=len(records),releases=audit,failures=failures,checkedAt=str(datetime.date.today()),scope='First 100 search matches; historical release-language metadata, not verified complete Hindi film coverage'),ensure_ascii=False,indent=2),encoding='utf-8')
    if offset+10>=total: break

