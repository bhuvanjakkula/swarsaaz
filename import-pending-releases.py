"""Resume the modern release inventory, retaining stable recording IDs and source evidence."""
import argparse,datetime,json,pathlib,time,urllib.request,urllib.error
ROOT=pathlib.Path(__file__).resolve().parent
TODAY=datetime.date.today()
def load_js(path):
 return json.loads(path.read_text(encoding='utf-8-sig').split('=',1)[1].strip().rstrip(';'))
def queue(rows):
 buckets={}
 for row in rows:
  if row['status']=='track import pending':buckets.setdefault(row['year'],[]).append(row)
 result=[]
 for i in range(max(map(len,buckets.values()),default=0)):
  for year in sorted(buckets):
   if i<len(buckets[year]):result.append(buckets[year][i])
 return result
def extract(data,year):
 first=data.get('release-group',{}).get('first-release-date','')
 if first[:4].isdigit() and int(first[:4])<2020:return [],True
 result=[]
 for medium in data.get('media',[]):
  for track in medium.get('tracks',[]):
   r=track.get('recording',{});rid=r.get('id')
   if not rid or not r.get('title'):continue
   result.append(dict(id='mb-'+rid,title=r['title'],film=data['title'],filmYear=None,releaseYear=year,recordingYear=None,singers=[a['name'] for a in r.get('artist-credit',track.get('artist-credit',[])) if isinstance(a,dict) and a.get('name')],composers=[],lyricists=[],category='unclassified',variant='Release-listed recording',source='https://musicbrainz.org/recording/'+rid,sourceLabel='MusicBrainz · community metadata',reviewed=str(TODAY),verification='community-listed',language='Release marked Hindi; track language unverified',playback=dict(kind='source-only',videoId=None,playlistId=None),notes='Release inventory import. Album title is not independently verified as a film title. Performer credits, track language and original recording year need review. No playback reference has been inferred from a search result.',releaseSource='https://musicbrainz.org/release/'+data['id'],releaseGroupFirstDate=first or None,metadataLicense='CC0 core metadata'))
 return result,False
def main():
 parser=argparse.ArgumentParser();parser.add_argument('--limit',type=int,default=50);parser.add_argument('--cached-only',action='store_true');args=parser.parse_args()
 if not 1<=args.limit<=200:parser.error('Use a bounded batch of 1–200 releases.')
 inventory=load_js(ROOT/'dist/modern-release-index.js');records={r['id']:r for r in load_js(ROOT/'dist/modern-catalogue.js')}
 report=json.loads((ROOT/'modern-import-report.json').read_text(encoding='utf-8'))
 years={r['year']:r for r in report['years']};cache=ROOT/'metadata-cache';cache.mkdir(exist_ok=True)
 audit=dict(checkedAt=str(TODAY),scope='Pending IDs from the retrieved modern inventory; not complete Hindi film coverage',beforeRecords=len(records),processed=[],failures=[],skippedUncached=0)
 def save():
  (ROOT/'dist/modern-catalogue.js').write_text('const modernCatalogue='+json.dumps(list(records.values()),ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
  (ROOT/'dist/modern-release-index.js').write_text('const modernReleaseIndex='+json.dumps(inventory,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
  report['recordCount']=len(records);report['checkedAt']=str(TODAY)
  for y in report['years']:
   total=y.get('totalSearchMatches')
   if total is not None:y['remainingSearchMatches']=max(0,total-len({r['id'] for r in y['processedReleases']+y['excludedOlderAlbums']}))
  for p in [ROOT/'modern-import-report.json',ROOT/'dist/modern-import-report.json']:p.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
  audit['afterRecords']=len(records);audit['remainingPendingReleases']=sum(r['status']=='track import pending' for r in inventory)
  for p in [ROOT/'pending-import-report.json',ROOT/'dist/pending-import-report.json']:p.write_text(json.dumps(audit,ensure_ascii=False,indent=2),encoding='utf-8')
 attempted=0;consecutive_errors=0
 for row in queue(inventory):
  p=cache/('modern-release-'+row['id']+'.json')
  if args.cached_only and not p.exists():audit['skippedUncached']+=1;continue
  if attempted>=args.limit:break
  attempted+=1
  try:
   if p.exists():data=json.loads(p.read_text(encoding='utf-8'))
   else:
    time.sleep(1.2)
    req=urllib.request.Request('https://musicbrainz.org/ws/2/release/'+row['id']+'?inc=recordings%2Bartist-credits%2Brelease-groups&fmt=json',headers={'User-Agent':'SwarSaaz/1.0 (source-linked Hindi metadata research; no audio)'})
    with urllib.request.urlopen(req,timeout=25) as response:data=json.load(response)
    p.write_text(json.dumps(data,ensure_ascii=False),encoding='utf-8')
   if data.get('id')!=row['id']:raise ValueError('Source release ID mismatch')
   date=data.get('date','');year=int(date[:4]) if date[:4].isdigit() else row['year']
   if year<2020 or year>TODAY.year:raise ValueError('Release date outside modern scope')
   tracks,excluded=extract(data,year);new=0
   for track in tracks:
    if track['id'] not in records:records[track['id']]=track;new+=1
   row['status']='older album excluded' if excluded else 'tracklist imported';row['importedTrackCount']=len(tracks);row['importReviewed']=str(TODAY)
   for y in row.get('years',[row['year']]):
    yr=years.get(y)
    if yr:
     field='excludedOlderAlbums' if excluded else 'processedReleases'
     if not any(r['id']==row['id'] for r in yr[field]):yr[field].append(dict(id=row['id'],title=data['title']))
   audit['processed'].append(dict(id=row['id'],title=data['title'],year=year,sourceTracks=len(tracks),newRecords=new,status=row['status']))
   consecutive_errors=0
   print(str(len(audit['processed']))+' releases; '+str(len(records))+' retained recordings',flush=True)
  except Exception as error:
   audit['failures'].append(dict(id=row['id'],reason=str(error)));consecutive_errors+=1
   print('Source request failed: '+str(error),flush=True)
   if isinstance(error,urllib.error.HTTPError) and error.code in (429,503):audit['stoppedReason']='Provider rate limit or temporary outage';save();break
   if consecutive_errors>=3:audit['stoppedReason']='Three consecutive source failures';save();break
  save()
 save()
if __name__=='__main__':main()

