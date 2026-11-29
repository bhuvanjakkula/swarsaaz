"""Check public Spotify oEmbed titles; no account or streaming claims."""
import pathlib,json,urllib.request,urllib.parse,urllib.error,concurrent.futures,threading,datetime
ROOT=pathlib.Path(__file__).resolve().parent;raw=(ROOT/'dist/tips-catalogue.js').read_text(encoding='utf-8');rows=json.loads(raw.split('=',1)[1].strip().rstrip(';'));links={};limited=threading.Event()
for r in rows:
 if r.get('spotifyUrl'):links.setdefault(r['spotifyUrl'],[]).append(dict(id=r['id'],title=r['title']))
def check(item):
 url,expected=item;result=dict(url=url,expected=expected,check='metadata only; playback not verified')
 if limited.is_set():return {**result,'httpStatus':None,'error':'Skipped after provider rate-limit response'}
 try:
  with urllib.request.urlopen(urllib.request.Request('https://open.spotify.com/oembed?url='+urllib.parse.quote(url,safe=''),headers={'User-Agent':'SwarSaaz link verification/1.0'}),timeout=20) as response:
   data=json.load(response);result.update(httpStatus=response.status,providerTitle=data.get('title'))
 except urllib.error.HTTPError as error:
  result.update(httpStatus=error.code,error=str(error))
  if error.code==429:limited.set()
 except Exception as error:result.update(httpStatus=None,error=str(error))
 return result
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:results=list(pool.map(check,links.items()))
report=dict(checkedAt=datetime.datetime.now(datetime.timezone.utc).isoformat(),checks=results,limitations='Public metadata title checks do not confirm full playback, subscription entitlement or region availability.')
(ROOT/'spotify-link-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(dict(links=len(results),metadataFound=sum(r.get('httpStatus')==200 for r in results),other=sum(r.get('httpStatus')!=200 for r in results))))

