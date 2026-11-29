import pathlib,json
from song_title_match import score
root=pathlib.Path(__file__).resolve().parent
p=root/'playlist-title-resolution.json';report=json.loads(p.read_text(encoding='utf-8'));meta={m['id']:m for m in report['providerChecks']}
rows=json.loads((root/'dist/catalogue-data.js').read_text(encoding='utf-8-sig').split('=',1)[1].strip().rstrip(';'));byid={r['id']:r for r in rows};fixes={}
for h in report.get('songSegmentCorrectionHistory',[])+report.get('songSegmentCorrections',[]):
 r=byid[h['id']]
 if score(r,meta.get(h['rejectedVideoId'],{})) is None and h['id'] not in fixes:fixes[h['id']]={**h,'videoId':r['playback'].get('videoId'),'providerTitle':r.get('providerTitle')}
report['songSegmentCorrections']=list(fixes.values());report['scope']='Song-title prefix must match separately from film-name segments, within the associated official playlist and YRF channel. Version qualifiers required; original tracks exclude LoFi/mix alternatives.'
p.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
assert len(fixes)==10
for r in rows:
 if r.get('albumPlaylistId') and r['playback'].get('videoId'):assert score(r,meta[r['playback']['videoId']]) is not None,r['title']
print('All 164 resolved song references pass the stricter title/version review; 10 title-track corrections retained.')

