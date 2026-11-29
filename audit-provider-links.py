"""Public provider metadata/header checks. Never extract audio/video."""
import json,pathlib,urllib.request,urllib.parse,urllib.error,concurrent.futures,datetime,sys
sys.stdout.reconfigure(encoding='utf-8',errors='replace')
ROOT=pathlib.Path(__file__).resolve().parent;data=json.loads((ROOT/'playback-audit-input.json').read_text(encoding='utf-8'))
def check(item):
 kind,row=item;url=('https://www.youtube.com/oembed?url='+urllib.parse.quote('https://www.youtube.com/'+('watch?v='+row['id'] if kind=='video' else 'playlist?list='+row['id']),safe='')+'&format=json') if kind!='native' else row['url']
 result={**row,'kind':kind}
 try:
  req=urllib.request.Request(url,headers={'User-Agent':'SwarSaaz link verification/1.0'},method='HEAD' if kind=='native' else 'GET')
  with urllib.request.urlopen(req,timeout=18) as response:
   result['httpStatus']=response.status
   if kind=='native':result['contentType']=response.headers.get('Content-Type');result['check']='headers received; browser playback unverified'
   else:
    metadata=json.load(response);result['providerTitle']=metadata.get('title');result['author']=metadata.get('author_name');result['authorUrl']=metadata.get('author_url');result['check']='provider metadata found; browser playback unverified'
 except urllib.error.HTTPError as error:result.update(httpStatus=error.code,check='provider metadata/header request failed; not proof of removal',error=str(error))
 except Exception as error:result.update(httpStatus=None,check='request inconclusive',error=str(error))
 print(kind+' '+row.get('id',row.get('title',''))+' '+str(result['httpStatus'])+' '+str(result.get('providerTitle','')),flush=True);return result
jobs=[('video',r) for r in data['videos']]+[('playlist',r) for r in data['playlists']]+[('native',r) for r in data['native']]
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:results=list(pool.map(check,jobs))
report=dict(checkedAt=datetime.datetime.now(datetime.timezone.utc).isoformat(),records=data['recordCount'],structuralIssues=data['structuralIssues'],metadataOnly=data['metadataOnly'],videoLinked=data['videoLinked'],playlistLinked=data['playlistLinked'],duplicateGroups=data['possibleCrossSourceDuplicates'],checks=results,limitations='oEmbed metadata and HTTP headers do not prove playback. A failed request is not proof of removal. Only player events can confirm playing in the current browser session.')
(ROOT/'provider-link-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
(ROOT/'dist/provider-link-audit.json').write_text(json.dumps(report,ensure_ascii=False),encoding='utf-8')

