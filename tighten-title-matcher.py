import pathlib,json,re
from song_title_match import score
root=pathlib.Path(__file__).resolve().parent
p=root/'recheck-song-segments.py';s=p.read_text(encoding='utf-8-sig');start=s.index('norm=lambda');end=s.index("records=read_js")
s=s[:start]+"from song_title_match import norm,score as title_score\ndef score(row,vid):return title_score(row,meta.get(vid,{}))\n"+s[end:]
s=s.replace("report['songSegmentCorrections']=fixes;","report.setdefault('songSegmentCorrectionHistory',[]).extend(report.get('songSegmentCorrections',[]));report['songSegmentCorrections']=fixes;")
p.write_text(s,encoding='utf-8')
p=root/'resolve-playlist-tracks.py';s=p.read_text(encoding='utf-8-sig');start=s.index('def match(');end=s.index('for r in records:',start);s=s[:start]+"from song_title_match import score as title_score\ndef match(title,variant,vid):return title_score(dict(title=title,variant=variant),meta.get(vid,{}))\n"+s[end:];s=s.replace('conservative normalized title match and YRF channel required','separate song-title segment, matching version qualifiers and YRF channel required');p.write_text(s,encoding='utf-8')
# Restore references that were already valid after accounting for prefixes/qualifiers.
p=root/'dist/catalogue-data.js';rows=json.loads(p.read_text(encoding='utf-8-sig').split('=',1)[1].strip().rstrip(';'));report=json.loads((root/'playlist-title-resolution.json').read_text(encoding='utf-8'));meta={m['id']:m for m in report['providerChecks']}
for r in rows:
 good=[v for v in r.get('rejectedVideoIds',[]) if score(r,meta.get(v,{})) is not None]
 if good:
  v=good[0];r['playback']=dict(kind='official-video',videoId=v,playlistId=None);r['providerTitle']=meta[v]['providerTitle'];r['providerAuthor']='YRF';r['rejectedVideoIds']=[v for v in r['rejectedVideoIds'] if v not in good];r['playbackReview']='Song-title segment and version qualifiers reviewed separately from the film-name segment. Exact audio edition remains unverified.'
p.write_text('const soundtrackCatalogue='+json.dumps(rows,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')

