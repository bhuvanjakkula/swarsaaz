"""Import factual titles and provider links from Tips' public paginated track directory."""
import re,html,json,urllib.request,time,pathlib,datetime,hashlib
ROOT=pathlib.Path(__file__).resolve().parent;rows={};audit=[]
for page in range(1,6):
 url='https://tipsforbrands.in/see-more-tracks?page='+str(page)
 try:
  if page==1 and (ROOT/'tips-tracks.html').exists():text=(ROOT/'tips-tracks.html').read_text(encoding='utf-8-sig')
  else:
   time.sleep(1.2)
   with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'SwarSaaz metadata research'}),timeout=35) as response:text=response.read().decode('utf-8')
  count=0
  for chunk in text.split('<div class="track-row-card">')[1:]:
   title=re.search(r'<h3 class="track-name">(.*?)</h3>',chunk,re.S)
   if not title:continue
   title=html.unescape(re.sub('<[^>]+>','',title[1])).strip()
   video=re.search(r"openVideoModalTrack\('youtube', '([A-Za-z0-9_-]{11})'\)",chunk)
   spotify=re.search(r"openVideoModalTrack\('spotify', '([A-Za-z0-9]+)'\)",chunk)
   key='tips-'+hashlib.sha256((title+'|'+(video[1] if video else '')).encode()).hexdigest()[:16]
   film=re.search(r'\(From ["“](.*?)["”]\)',title)
   rows[key]=dict(id=key,title=title,film=film[1] if film else 'Tips catalogue · album pending',filmYear=None,releaseYear=None,recordingYear=None,singers=[],composers=[],lyricists=[],category='unclassified',variant='Label-listed track',source=url,sourceLabel='Tips Music · official licensing track directory',reviewed=str(datetime.date.today()),verification='source-listed',language='Track language requires review',playback=dict(kind='official-video' if video else 'source-only',videoId=video[1] if video else None,playlistId=None),spotifyUrl='https://open.spotify.com/track/'+spotify[1] if spotify else None,notes='Title and provider reference listed by Tips Music. Release year, language and individual credits are not supplied by this directory and have not been guessed. Provider controls embedding and availability. A licensing listing does not itself grant streaming or reuse permission.')
   if title=='Khal Nayak Hai Tu' and video and video[1]=='JWRYPAiq780':
    rows[key]['rejectedVideoId']=video[1]
    rows[key]['playback']=dict(kind='source-only',videoId=None,playlistId=None)
    rows[key]['notes']+=' Audited mismatch: the directory video is Khal Nayak Hoon Main. Do not attach it to Khal Nayak Hai Tu.'
   if title=='Hum Pyaar Hai Tumhare' and video and video[1]=='0OLJaYETWoA':
    rows[key]['sourceTitle']=title;rows[key]['title']='Hum Yaar Hai Tumhare'
   count+=1
  audit.append(dict(page=page,source=url,status='imported',records=count));print(f'Tips page {page}: {count} records',flush=True)
 except Exception as error:audit.append(dict(page=page,source=url,status='failed',reason=str(error)))
out=ROOT/'dist/tips-catalogue.js'
if out.exists():
 old=json.loads(out.read_text(encoding='utf-8-sig').split('=',1)[1].strip().rstrip(';'));rows={**{r['id']:r for r in old},**rows}
out.write_text('const tipsCatalogue='+json.dumps(list(rows.values()),ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
(ROOT/'tips-import-report.json').write_text(json.dumps(dict(checkedAt=str(datetime.date.today()),records=len(rows),scope='Five public directory pages; not the complete Tips commercial catalogue; dates/language/credits require further review',pages=audit),ensure_ascii=False,indent=2),encoding='utf-8')

