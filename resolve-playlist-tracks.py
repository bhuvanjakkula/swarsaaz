"""Resolve conservative title matches within official film playlists, without media extraction."""
import pathlib,json,urllib.request,urllib.parse,urllib.error,concurrent.futures,threading,re,datetime
ROOT=pathlib.Path(__file__).resolve().parent;CACHE=ROOT/'metadata-cache';CACHE.mkdir(exist_ok=True)
browser=json.loads((ROOT/'production-browser-playback-audit.json').read_text(encoding='utf-8'));baseline=json.loads((ROOT/'provider-link-audit.json').read_text(encoding='utf-8'));known={r['id']:r for r in baseline['checks'] if r['kind']=='video' and r.get('providerTitle')}
playlists={r['id']:r.get('playlistVideoIds',[]) for r in browser['results'] if r['kind']=='playlist'}
ids=list(dict.fromkeys(v for values in playlists.values() for v in values));limited=threading.Event()
def metadata(vid):
 if vid in known:return known[vid]
 p=CACHE/('youtube-oembed-'+vid+'.json')
 if p.exists():return json.loads(p.read_text(encoding='utf-8'))
 result=dict(id=vid)
 if limited.is_set():return {**result,'error':'Skipped after rate limit'}
 try:
  url='https://www.youtube.com/oembed?url='+urllib.parse.quote('https://www.youtube.com/watch?v='+vid,safe='')+'&format=json'
  with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'SwarSaaz title verification/1.0'}),timeout=15) as response:
   d=json.load(response);result.update(httpStatus=response.status,providerTitle=d.get('title'),author=d.get('author_name'),authorUrl=d.get('author_url'))
  p.write_text(json.dumps(result,ensure_ascii=False),encoding='utf-8')
 except urllib.error.HTTPError as error:
  result.update(httpStatus=error.code,error=str(error))
  if error.code==429:limited.set()
 except Exception as error:result['error']=str(error)
 return result
print('Checking '+str(len(ids))+' unique videos from all entries reported by each observed film playlist',flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:results=list(pool.map(metadata,ids))
meta={r['id']:r for r in results};path=ROOT/'dist/catalogue-data.js';raw=path.read_text(encoding='utf-8');records=json.loads(raw.split('=',1)[1].strip().rstrip(';'));changes=[]
norm=lambda s:re.sub('[^a-z0-9]','',s.lower())
excluded=re.compile(r'\b(trailer|teaser|promo|making|interview|jukebox|mashup|medley|dialogue|shorts)\b',re.I)
from song_title_match import score as title_score
def match(title,variant,vid):return title_score(dict(title=title,variant=variant),meta.get(vid,{}))
for r in records:
 playlist=r['playback'].get('playlistId')
 if not playlist:continue
 candidates=[(score,vid) for vid in playlists.get(playlist,[]) if (score:=match(r['title'],r['variant'],vid)) is not None]
 if not candidates:continue
 _,vid=max(candidates,key=lambda item:item[0]);m=meta[vid]
 r['albumPlaylistId']=playlist;r['playback']=dict(kind='official-video',videoId=vid,playlistId=None);r['providerTitle']=m['providerTitle'];r['providerAuthor']=m['author'];r['playbackReview']='Title matched to a YRF-uploaded video listed in the associated official film playlist. Recording duration and exact audio edition have not been independently fingerprinted.'
 changes.append(dict(id=r['id'],title=r['title'],film=r['film'],videoId=vid,providerTitle=m['providerTitle']))
path.write_text('const soundtrackCatalogue='+json.dumps(records,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
previous_path=ROOT/'playlist-title-resolution.json'
previous=json.loads(previous_path.read_text(encoding='utf-8')) if previous_path.exists() else {}
report=dict(checkedAt=datetime.datetime.now(datetime.timezone.utc).isoformat(),scope='All video IDs reported by each observed film playlist; separate song-title segment, matching version qualifiers and YRF channel required',providerChecks=results,resolved=[dict(id=r['id'],title=r['title'],film=r['film'],videoId=r['playback']['videoId'],providerTitle=r['providerTitle']) for r in records if r.get('albumPlaylistId') and r['playback'].get('videoId')],newlyResolved=changes,songSegmentCorrections=previous.get('songSegmentCorrections',[]),songSegmentCorrectionHistory=previous.get('songSegmentCorrectionHistory',[]),remainingPlaylistRecords=sum(bool(r['playback'].get('playlistId')) for r in records))
(ROOT/'playlist-title-resolution.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(dict(videosChecked=len(results),resolved=len(changes),remaining=report['remainingPlaylistRecords'])),flush=True)


