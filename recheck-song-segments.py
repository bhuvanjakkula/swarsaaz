"""Recheck cached matches using song-title segments, never the film-name segment."""
import pathlib,json,re,datetime
ROOT=pathlib.Path(__file__).resolve().parent
def read_js(name):return json.loads((ROOT/name).read_text(encoding='utf-8-sig').split('=',1)[1].strip().rstrip(';'))
report=json.loads((ROOT/'playlist-title-resolution.json').read_text(encoding='utf-8'));meta={r['id']:r for r in report['providerChecks']}
browser=json.loads((ROOT/'production-browser-playback-audit.json').read_text(encoding='utf-8'));playlists={r['id']:r.get('playlistVideoIds',[]) for r in browser['results'] if r['kind']=='playlist'}
from song_title_match import norm,score as title_score
def score(row,vid):return title_score(row,meta.get(vid,{}))
records=read_js('dist/catalogue-data.js');fixes=[]
for row in records:
 playlist=row.get('albumPlaylistId');old=row['playback'].get('videoId')
 if not playlist or not old or score(row,old) is not None:continue
 candidates=[(s,vid) for vid in playlists.get(playlist,[]) if (s:=score(row,vid)) is not None]
 if candidates:
  _,vid=max(candidates,key=lambda x:x[0]);m=meta[vid];row['playback']=dict(kind='official-video',videoId=vid,playlistId=None);row['providerTitle']=m['providerTitle'];row['providerAuthor']=m['author']
 else:
  vid=None;row['playback']=dict(kind='film-playlist',videoId=None,playlistId=playlist);row.pop('providerTitle',None);row.pop('providerAuthor',None)
 row.setdefault('rejectedVideoIds',[]).append(old)
 row['playbackReview']='Song-title segment reviewed separately from the film-name segment; associated official playlist and YRF channel required. Exact audio edition remains unverified.' if vid else 'Individual video rejected: the film-name segment was mistaken for a song-title match. Only the film playlist remains.'
 fixes.append(dict(id=row['id'],title=row['title'],film=row['film'],rejectedVideoId=old,videoId=vid,providerTitle=row.get('providerTitle')))
films=read_js('dist/cinema-data.js');film_fixes=[]
for f in films:
 for fix in fixes:
  if norm(f['title'])==norm(fix['film']) and norm(f['song'])==norm(fix['title']) and f.get('videoId')==fix['rejectedVideoId']:
   if fix['videoId']:f['videoId']=fix['videoId']
   else:f.pop('videoId',None)
   f['playbackReview']='Featured song reference corrected after separating song and film title segments.';film_fixes.append(f['title'])
(ROOT/'dist/catalogue-data.js').write_text('const soundtrackCatalogue='+json.dumps(records,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
(ROOT/'dist/cinema-data.js').write_text('const cinemaFilms='+json.dumps(films,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
report['resolved']=[dict(id=r['id'],title=r['title'],film=r['film'],videoId=r['playback']['videoId'],providerTitle=r['providerTitle']) for r in records if r.get('albumPlaylistId') and r['playback'].get('videoId')]
report.setdefault('songSegmentCorrectionHistory',[]).extend(report.get('songSegmentCorrections',[]));report['songSegmentCorrections']=fixes;report['scope']='All entries reported by each observed playlist; title must begin the song-title segment, excluding separate film-name segments; YRF channel and version qualifiers reviewed.'
report['checkedAt']=datetime.datetime.now(datetime.timezone.utc).isoformat()
(ROOT/'playlist-title-resolution.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(dict(corrections=fixes,filmCorrections=film_fixes,resolved=len(report['resolved'])),ensure_ascii=True,indent=2))


