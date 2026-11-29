import concurrent.futures,html,json,re,urllib.request,urllib.parse
from pathlib import Path
films=json.loads(Path('dist/cinema-data.js').read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))
male='Mohammed Rafi|Kishore Kumar|Mukesh|Manna Dey|Hemant Kumar|Talat Mahmood|Mahendra Kapoor|Yesudas|S. P. Balasubrahmanyam|Kumar Sanu|Udit Narayan|Sonu Nigam|Shaan|Abhijeet Bhattacharya|Sukhwinder Singh|K. K.|Hariharan|Roop Kumar Rathod|Arijit Singh|Mohit Chauhan|Javed Ali|Rahat Fateh Ali Khan|Atif Aslam|Papon|Benny Dayal|Salim Merchant|Shankar Mahadevan|Vishal Dadlani|Armaan Malik|Jubin Nautiyal|Darshan Raval|Babul Supriyo|Shailendra Singh|Nitin Mukesh|Vinod Rathod|Amit Kumar'.split('|')
female='Lata Mangeshkar|Asha Bhosle|Geeta Dutt|Shamshad Begum|Suraiya|Noor Jehan|Suman Kalyanpur|Vani Jairam|Anuradha Paudwal|Alka Yagnik|Kavita Krishnamurthy|Sadhana Sargam|Alisha Chinai|Shreya Ghoshal|Sunidhi Chauhan|Shilpa Rao|Neha Bhasin|Monali Thakur|Shalmali Kholgade|Harshdeep Kaur|Rekha Bhardwaj|Shreya Ghoshal|Palak Muchhal|Neha Kakkar|Asees Kaur|Jonita Gandhi|Ronkini Gupta|Gayatri Iyer|Mahalakshmi Iyer|Sridevi|Parineeti Chopra'.split('|')
composers='Naushad|S. D. Burman|R. D. Burman|Shankar-Jaikishan|Madan Mohan|Roshan|Salil Chowdhury|O. P. Nayyar|Khayyam|Ravi|Laxmikant-Pyarelal|Kalyanji-Anandji|Bappi Lahiri|Rajesh Roshan|Shiv-Hari|Jatin-Lalit|Anu Malik|Nadeem-Shravan|A. R. Rahman|Ismail Darbar|Uttam Singh|Shankar-Ehsaan-Loy|Vishal-Shekhar|Salim-Sulaiman|Pritam|Mithoon|Amit Trivedi|Sachin-Jigar|Sajid-Wajid|Sohail Sen|Vishal Bhardwaj|M. M. Keeravani|Tanishk Bagchi'.split('|')
instrumentalists='Ravi Shankar|Anoushka Shankar|Hariprasad Chaurasia|Shivkumar Sharma|Zakir Hussain|Alla Rakha|Bismillah Khan|Ali Akbar Khan|Amjad Ali Khan|Vilayat Khan|Nikhil Banerjee|Vishwa Mohan Bhatt|L. Subramaniam|L. Shankar|Debashish Bhattacharya|Rakesh Chaurasia'.split('|')
actresses=set('Kajol|Madhuri Dixit|Sridevi|Rani Mukerji|Preity Zinta|Anushka Sharma|Katrina Kaif|Aishwarya Rai|Karisma Kapoor|Deepika Padukone|Vaani Kapoor|Bipasha Basu|Rakhee|Rekha|Jaya Bachchan|Neetu Singh|Sharmila Tagore|Sadhana|Hema Malini|Parveen Babi|Babita|Dimple Kapadia|Ameesha Patel|Kareena Kapoor|Parineeti Chopra|Bhumi Pednekar|Konkona Sen Sharma|Shazahn Padamsee|Gauahar Khan|Minissha Lamba'.split('|'))
profiles={}
def add(name,role):
 p=profiles.setdefault(name,dict(name=name,roles=[],films=[],portrait=None));
 if role not in p['roles']:p['roles'].append(role)
for f in films:
 for n in f['cast']:add(n,'Actresses' if n in actresses else 'Actors')
 for n in f['singers']:add(n,'Female singers' if n in female else 'Male singers')
 for n in f['composers']:add(n,'Composers')
for names,role in [(male,'Male singers'),(female,'Female singers'),(composers,'Composers'),(instrumentalists,'Instrumentalists')]:
 for n in names:add(n,role)
for p in profiles.values():p['films']=[f['title'] for f in films if p['name'] in f['cast']+f['singers']+f['composers']]
title_map={'K. K.':'KK (singer)','Ravi':'Ravi (music director)','Roshan':'Roshan (music director)','Zakir Hussain':'Zakir Hussain (musician)','L. Shankar':'L. Shankar','Laxmikant-Pyarelal':'Laxmikant–Pyarelal','Shankar-Jaikishan':'Shankar–Jaikishan','Salim-Sulaiman':'Salim–Sulaiman','Shiv-Hari':'Shiv–Hari','Vishal-Shekhar':'Vishal–Shekhar','Shankar-Ehsaan-Loy':'Shankar–Ehsaan–Loy','Sachin-Jigar':'Sachin–Jigar','Sajid-Wajid':'Sajid–Wajid','Jatin-Lalit':'Jatin–Lalit','Kalyanji-Anandji':'Kalyanji–Anandji','Nadeem-Shravan':'Nadeem–Shravan','R. D. Burman':'R. D. Burman','S. D. Burman':'S. D. Burman','Neetu Singh':'Neetu Kapoor','Rakhee':'Rakhee Gulzar','Sadhana':'Sadhana Shivdasani','Babita':'Babita','Ali Zafar':'Ali Zafar'}
cache_path=Path('artist-portrait-cache.json');cache=json.loads(cache_path.read_text(encoding='utf8')) if cache_path.exists() else {}
def get_json(url):
 req=urllib.request.Request(url,headers={'User-Agent':'SwarSaazDiscoveryPilot/1.0 (portrait attribution lookup)'})
 return json.load(urllib.request.urlopen(req,timeout=16))
def clean(s):return html.unescape(re.sub('<[^>]+>','',s)).strip()
def portrait(p):
 name=p['name']
 if name in cache:p['portrait']=cache[name];return p
 result=None
 try:
  title=title_map.get(name,name).replace(' ','_');summary=get_json('https://en.wikipedia.org/api/rest_v1/page/summary/'+urllib.parse.quote(title))
  original=summary.get('originalimage',{}).get('source','');thumb=summary.get('thumbnail',{}).get('source','')
  if '/wikipedia/commons/' not in original:raise ValueError('No Commons portrait')
  filename=urllib.parse.unquote(original.split('/')[-1]); params=urllib.parse.urlencode(dict(action='query',format='json',prop='imageinfo',iiprop='extmetadata|url',titles='File:'+filename))
  info=get_json('https://commons.wikimedia.org/w/api.php?'+params);page=next(iter(info['query']['pages'].values()));metadata=page['imageinfo'][0]['extmetadata'];license_name=metadata.get('LicenseShortName',{}).get('value','');license_url=metadata.get('LicenseUrl',{}).get('value','')
  if not re.search(r'CC BY|CC0|Public domain',license_name,re.I):raise ValueError('No accepted free license')
  result=dict(url=thumb.split('?')[0],source='https://commons.wikimedia.org/wiki/File:'+urllib.parse.quote(filename),author=clean(metadata.get('Artist',{}).get('value','See source')),license=clean(license_name),licenseUrl=license_url if license_url.startswith('https://') else 'https://commons.wikimedia.org/wiki/File:'+urllib.parse.quote(filename),changes='Displayed as a cropped thumbnail; no other changes.')
 except Exception:pass
 cache[name]=result;p['portrait']=result;print(name,'portrait' if result else 'initials',flush=True);return p
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool: result=list(pool.map(portrait,profiles.values()))
cache_path.write_text(json.dumps(cache,ensure_ascii=False,indent=2),encoding='utf8')
Path('dist/artist-data.js').write_text('const artistProfiles='+json.dumps(result,ensure_ascii=False,indent=2)+';\n',encoding='utf8')
print('PROFILES',len(result),'LICENSED PORTRAITS',sum(bool(p['portrait']) for p in result),flush=True)

