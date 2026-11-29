"""Import factual track metadata from linked official soundtrack pages; never lyrics/audio."""
import concurrent.futures,hashlib,html,json,re,urllib.request,datetime
from html.parser import HTMLParser
from pathlib import Path
class Credits(HTMLParser):
 def __init__(self):super().__init__();self.fields={}
 def handle_starttag(self,tag,attrs):
  attrs=dict(attrs)
  if tag=='input' and attrs.get('id') in {'hdnSingers','hdnlyricistname','hnartistname','hdntitle'}:self.fields[attrs['id']]=attrs.get('value','').strip()
def clean(s):return html.unescape(re.sub('<[^>]+>','',s)).strip()
films=json.loads(Path('dist/cinema-data.js').read_text(encoding='utf-8-sig').split('=',1)[1].strip().rstrip(';'))
def ingest(f):
 source=f['source'].replace('/movies/','/music/')
 if 'yashrajfilms.com/music/' not in source:return [],dict(film=f['title'],status='not-imported',reason='No official album page configured')
 try:
  request=urllib.request.Request(source,headers={'User-Agent':'Mozilla/5.0'})
  page=urllib.request.urlopen(request,timeout=25).read().decode()
  records=[]
  for row in re.findall(r'<tr\b[^>]*>(.*?)</tr>',page,re.S|re.I):
   if 'lblsongTitle' not in row:continue
   parser=Credits();parser.feed(row);fields=parser.fields
   title=clean(fields.get('hdntitle',''))
   if not title:continue
   singers=[clean(x) for x in fields.get('hdnSingers','').split(',') if clean(x)]
   composers=[clean(x) for x in fields.get('hnartistname','').split(',') if clean(x)]
   lyricists=[clean(x) for x in fields.get('hdnlyricistname','').split(',') if clean(x)]
   variant=next((v for v in ['Jhankar','Remix','Reprise','Instrumental','Unplugged','Female','Male'] if re.search(r'\b'+v+r'\b',title,re.I)),'Original / unspecified')
   identity='|'.join([f['title'].casefold(),title.casefold(),','.join(singers).casefold()])
   records.append(dict(id='yrf-'+hashlib.sha256(identity.encode()).hexdigest()[:16],title=title,film=f['title'],filmYear=f['year'],recordingYear=None,singers=singers,composers=composers,lyricists=lyricists,category='film',variant=variant,source=source,sourceLabel='Yash Raj Films · official soundtrack',reviewed='2026-11-05',verification='source-listed',playback=dict(kind='studio-playlist' if f.get('playlistId') else 'source-only',playlistId=f.get('playlistId'),videoId=None),language='Hindi film soundtrack',notes='Film year is not a verified recording/reissue date. Track language may need independent review.'))
  print(f['title'],len(records),'tracks',flush=True)
  return records,dict(film=f['title'],source=source,status='imported' if records else 'empty-source',trackCount=len(records))
 except Exception as error:return [],dict(film=f['title'],source=source,status='failed',reason=type(error).__name__)
output=Path('dist/catalogue-data.js')
all_records={};report=[]
if output.exists():
 previous=json.loads(output.read_text(encoding='utf-8-sig').split('=',1)[1].strip().rstrip(';'))
 all_records={record['id']:record for record in previous}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
 for tracks,status in pool.map(ingest,films):
  for track in tracks:
   track['reviewed']=str(datetime.date.today())
   prior=all_records.get(track['id'],{})
   if prior.get('providerTitle') and prior.get('playback',{}).get('videoId'):
    for key in ['playback','albumPlaylistId','providerTitle','providerAuthor','playbackReview','rejectedVideoIds']:
     if key in prior:track[key]=prior[key]
   all_records[track['id']]=track
  report.append(status)
data=list(all_records.values());data.sort(key=lambda r:(r['filmYear'],r['film'],r['title']))
Path('dist/catalogue-data.js').write_text('const soundtrackCatalogue='+json.dumps(data,ensure_ascii=False,indent=2)+';\n',encoding='utf8')
Path('catalogue-import-report.json').write_text(json.dumps(dict(reviewed=str(datetime.date.today()),records=len(data),mergePolicy='Retain previous records when sources fail or omit tracks; review removals manually.',sources=report),ensure_ascii=False,indent=2),encoding='utf8')
print('TOTAL TRACK RECORDS',len(data),'SOUNDTRACKS',sum(s['status']=='imported' for s in report),flush=True)


