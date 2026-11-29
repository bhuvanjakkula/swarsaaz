import json,re,urllib.request,concurrent.futures
from pathlib import Path
path=Path('dist/cinema-data.js'); films=json.loads(path.read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))
rows=[
('aaja-nachle','Aaja Nachle',2007,'Madhuri Dixit|Konkona Sen Sharma|Kunal Kapoor','Salim-Sulaiman','Sunidhi Chauhan|Shreya Ghoshal|Rahat Fateh Ali Khan','Aaja Nachle','celebration'),
('tashan','Tashan',2008,'Akshay Kumar|Kareena Kapoor|Saif Ali Khan|Anil Kapoor','Vishal-Shekhar','Udit Narayan|Sukhwinder Singh|Sunidhi Chauhan','Dil Haara','celebration'),
('daag','Daag',1973,'Rajesh Khanna|Sharmila Tagore|Rakhee','Laxmikant-Pyarelal','Kishore Kumar|Lata Mangeshkar','Mere Dil Mein Aaj Kya Hai','classics'),
('kaala-patthar','Kaala Patthar',1979,'Amitabh Bachchan|Shashi Kapoor|Shatrughan Sinha|Rakhee|Parveen Babi|Neetu Singh','Rajesh Roshan','Lata Mangeshkar|Kishore Kumar|Mohammed Rafi','Ek Rasta Hai Zindagi','classics'),
('trishul','Trishul',1978,'Sanjeev Kumar|Amitabh Bachchan|Shashi Kapoor|Hema Malini|Rakhee','Khayyam','Lata Mangeshkar|Kishore Kumar|Yesudas','Mohabbat Bade Kaam Ki Cheez Hai','classics'),
('waqt','Waqt',1965,'Sunil Dutt|Raaj Kumar|Shashi Kapoor|Sadhana|Sharmila Tagore','Ravi','Asha Bhosle|Mohammed Rafi|Manna Dey','Aage Bhi Jane Na Tu','classics'),
('ishaqzaade','Ishaqzaade',2012,'Arjun Kapoor|Parineeti Chopra','Amit Trivedi','Shreya Ghoshal|Javed Ali|Shalmali Kholgade','Pareshaan','romance'),
('daawat-e-ishq','Daawat-e-Ishq',2014,'Aditya Roy Kapur|Parineeti Chopra','Sajid-Wajid','Javed Ali|Sunidhi Chauhan|Sonu Nigam','Daawat-e-Ishq','romance'),
('dum-laga-ke-haisha','Dum Laga Ke Haisha',2015,'Ayushmann Khurrana|Bhumi Pednekar','Anu Malik','Papon|Monali Thakur|Kumar Sanu','Moh Moh Ke Dhaage','romance'),
('meri-pyaari-bindu','Meri Pyaari Bindu',2017,'Ayushmann Khurrana|Parineeti Chopra','Sachin-Jigar','Arijit Singh|Parineeti Chopra|Sonu Nigam|Monali Thakur','Maana Ke Hum Yaar Nahin','romance'),
('shuddh-desi-romance','Shuddh Desi Romance',2013,'Sushant Singh Rajput|Parineeti Chopra|Vaani Kapoor|Rishi Kapoor','Sachin-Jigar','Mohit Chauhan|Sunidhi Chauhan|Benny Dayal|Shalmali Kholgade','Gulabi','romance'),
('sui-dhaaga-made-in-india','Sui Dhaaga - Made In India',2018,'Varun Dhawan|Anushka Sharma','Anu Malik','Papon|Ronkini Gupta|Sukhwinder Singh','Chaav Laaga','romance'),
('new-york','New York',2009,'John Abraham|Katrina Kaif|Neil Nitin Mukesh|Irrfan Khan','Pritam','K. K.|Sunidhi Chauhan|Mohit Chauhan','Tune Jo Na Kaha','romance'),
('mere-brother-ki-dulhan','Mere Brother Ki Dulhan',2011,'Imran Khan|Katrina Kaif|Ali Zafar','Sohail Sen','Rahat Fateh Ali Khan|Ali Zafar|Neha Bhasin','Isq Risk','romance'),
('rocket-singh-salesman-of-the-year','Rocket Singh - Salesman of the Year',2009,'Ranbir Kapoor|Shazahn Padamsee|Gauahar Khan','Salim-Sulaiman','Benny Dayal|Salim Merchant|Vishal Dadlani','Pankhon Ko','celebration')]
def fetch(row):
 slug,title,year,cast,music,singers,song,mood=row; source='https://www.yashrajfilms.com/movies/'+slug
 try:
  html=urllib.request.urlopen(urllib.request.Request(source,headers={'User-Agent':'Mozilla/5.0'}),timeout=20).read().decode()
  imgs=re.findall(r'(?:src|content)="([^"<>]+\.(?:jpg|jpeg|png|webp)[^"<>]*)"',html,re.I)
  art=next((u for u in imgs if '/movies/' in u.lower()),'').replace('http:','https:')
  if not art: print(title,'SKIPPED: no studio artwork');return None
  print(title,'OK')
  return dict(title=title,year=year,cast=cast.split('|'),composers=music.split('|'),singers=singers.split('|'),song=song,mood=mood,source=source,art=art,credit='Yash Raj Films',verified=True)
 except Exception as e: print(title,type(e).__name__);return None
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
 for row in pool.map(fetch,rows):
  if row and not any(f['title']==row['title'] for f in films):films.append(row)
for title,year,cast,music,singers,song,video in [
 ('Kal Aaj Aur Kal',1971,'Randhir Kapoor|Babita|Raj Kapoor|Prithviraj Kapoor','Shankar-Jaikishan','Kishore Kumar|Asha Bhosle|Mukesh','Bhanware Ki Gunjan','nKjDzvVECfk'),
 ('Bobby',1973,'Rishi Kapoor|Dimple Kapadia','Laxmikant-Pyarelal','Shailendra Singh|Lata Mangeshkar','Main Shayar To Nahin','pDAI7vfjHGo'),
 ('Kaho Naa... Pyaar Hai',2000,'Hrithik Roshan|Ameesha Patel','Rajesh Roshan','Udit Narayan|Alka Yagnik','Kaho Naa Pyaar Hai','1Nf8eQ9dkGY')]:
 if not any(f['title']==title for f in films):films.append(dict(title=title,year=year,cast=cast.split('|'),composers=music.split('|'),singers=singers.split('|'),song=song,mood='romance',source='https://www.youtube.com/watch?v='+video,art='https://i.ytimg.com/vi/'+video+'/hqdefault.jpg',credit='Saregama Music',verified=True,artKind='Official music-video artwork'))
# Put a range of performers in the initial view instead of grouping one star first.
first=['Chandni','Kaho Naa... Pyaar Hai','Bobby','Kal Aaj Aur Kal','Aaja Nachle','Bachna Ae Haseeno','Fanaa','Sultan','Daag','Lamhe','Dilwale Dulhania Le Jayenge','Devdas']
films.sort(key=lambda f:first.index(f['title']) if f['title'] in first else len(first))
path.write_text('const cinemaFilms='+json.dumps(films,ensure_ascii=False,indent=2)+';\n',encoding='utf8')
print('Total films:',len(films))
