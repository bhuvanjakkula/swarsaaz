import json,re,urllib.request,concurrent.futures
from pathlib import Path
# Each studio URL is retained as the provenance and destination for its card.
rows=[
('dilwale-dulhania-le-jayenge','Dilwale Dulhania Le Jayenge',1995,'Shah Rukh Khan|Kajol','Jatin-Lalit','Lata Mangeshkar|Kumar Sanu','Tujhe Dekha Toh','romance'),
('veer-zaara','Veer-Zaara',2004,'Shah Rukh Khan|Preity Zinta|Rani Mukerji','Madan Mohan','Lata Mangeshkar|Udit Narayan|Roop Kumar Rathod','Tere Liye','romance'),
('rab-ne-bana-di-jodi','Rab Ne Bana Di Jodi',2008,'Shah Rukh Khan|Anushka Sharma','Salim-Sulaiman','Roop Kumar Rathod|Sukhwinder Singh|Shreya Ghoshal','Tujh Mein Rab Dikhta Hai','romance'),
('dil-to-pagal-hai','Dil To Pagal Hai',1997,'Shah Rukh Khan|Madhuri Dixit|Karisma Kapoor|Akshay Kumar','Uttam Singh','Lata Mangeshkar|Udit Narayan','Dil To Pagal Hai','romance'),
('mohabbatein','Mohabbatein',2000,'Shah Rukh Khan|Amitabh Bachchan|Aishwarya Rai','Jatin-Lalit','Lata Mangeshkar|Udit Narayan','Humko Humise Chura Lo','romance'),
('jab-tak-hai-jaan','Jab Tak Hai Jaan',2012,'Shah Rukh Khan|Katrina Kaif|Anushka Sharma','A. R. Rahman','Shreya Ghoshal|Mohit Chauhan|Harshdeep Kaur','Saans','romance'),
('kabhi-kabhie','Kabhi Kabhie',1976,'Amitabh Bachchan|Rakhee|Shashi Kapoor|Rishi Kapoor|Neetu Singh','Khayyam','Mukesh|Lata Mangeshkar|Kishore Kumar','Kabhi Kabhie Mere Dil Mein','classics'),
('silsila','Silsila',1981,'Amitabh Bachchan|Rekha|Jaya Bachchan','Shiv-Hari','Kishore Kumar|Lata Mangeshkar','Dekha Ek Khwab','classics'),
('chandni','Chandni',1989,'Sridevi|Rishi Kapoor|Vinod Khanna','Shiv-Hari','Lata Mangeshkar|Suresh Wadkar','Tere Mere Honthon Pe','classics'),
('lamhe','Lamhe',1991,'Anil Kapoor|Sridevi','Shiv-Hari','Lata Mangeshkar|Hariharan','Kabhi Main Kahoon','classics'),
('darr','Darr',1993,'Shah Rukh Khan|Juhi Chawla|Sunny Deol','Shiv-Hari','Udit Narayan|Lata Mangeshkar','Jaadu Teri Nazar','classics'),
('hum-tum','Hum Tum',2004,'Saif Ali Khan|Rani Mukerji','Jatin-Lalit','Alka Yagnik|Babul Supriyo|Shaan','Hum Tum','romance'),
('fanaa','Fanaa',2006,'Aamir Khan|Kajol','Jatin-Lalit','Shaan|Kailash Kher|Sonu Nigam|Sunidhi Chauhan','Chand Sifarish','romance'),
('salaam-namaste','Salaam Namaste',2005,'Saif Ali Khan|Preity Zinta','Vishal-Shekhar','Shaan|Gayatri Iyer|Sonu Nigam|Mahalakshmi Iyer','My Dil Goes Mmmm','romance'),
('bunty-aur-babli','Bunty Aur Babli',2005,'Abhishek Bachchan|Rani Mukerji|Amitabh Bachchan','Shankar-Ehsaan-Loy','Alisha Chinai|Shankar Mahadevan|Javed Ali','Kajra Re','celebration'),
('dhoom-2','Dhoom:2',2006,'Hrithik Roshan|Aishwarya Rai|Abhishek Bachchan|Bipasha Basu','Pritam','Sunidhi Chauhan|Vishal Dadlani|Dominique Cerejo','Dhoom Again','celebration'),
('band-baaja-baaraat','Band Baaja Baaraat',2010,'Ranveer Singh|Anushka Sharma','Salim-Sulaiman','Salim Merchant|Sunidhi Chauhan|Benny Dayal','Ainvayi Ainvayi','celebration'),
('ek-tha-tiger','Ek Tha Tiger',2012,'Salman Khan|Katrina Kaif','Sohail Sen|Sajid-Wajid','Mohit Chauhan|K. K.|Palak Muchhal|Shreya Ghoshal','Saiyaara','romance'),
('sultan','Sultan',2016,'Salman Khan|Anushka Sharma','Vishal-Shekhar','Rahat Fateh Ali Khan|Papon|Neha Bhasin','Jag Ghoomeya','romance'),
('befikre','Befikre',2016,'Ranveer Singh|Vaani Kapoor','Vishal-Shekhar','Arijit Singh|Papon|Benny Dayal','Nashe Si Chadh Gayi','celebration'),
('bachna-ae-haseeno','Bachna Ae Haseeno',2008,'Ranbir Kapoor|Deepika Padukone|Bipasha Basu|Minissha Lamba','Vishal-Shekhar','K. K.|Shilpa Rao|Kishore Kumar','Khuda Jaane','romance'),
('pathaan','Pathaan',2023,'Shah Rukh Khan|Deepika Padukone|John Abraham','Vishal-Shekhar','Arijit Singh|Shilpa Rao|Sukriti Kakar','Jhoome Jo Pathaan','celebration'),
('war','War',2019,'Hrithik Roshan|Tiger Shroff|Vaani Kapoor','Vishal-Shekhar','Arijit Singh|Shilpa Rao|Vishal Dadlani|Benny Dayal','Ghungroo','celebration')]
def fetch(row):
 slug,title,year,cast,music,singers,song,mood=row
 source='https://www.yashrajfilms.com/movies/'+slug
 result=dict(title=title,year=year,cast=cast.split('|'),composers=music.split('|'),singers=singers.split('|'),song=song,mood=mood,source=source,art='',credit='Yash Raj Films',verified=False)
 try:
  req=urllib.request.Request(source,headers={'User-Agent':'Mozilla/5.0'})
  html=urllib.request.urlopen(req,timeout=25).read().decode()
  imgs=re.findall(r'(?:src|content)="([^"<>]+\.(?:jpg|jpeg|png|webp)[^"<>]*)"',html,re.I)
  art=next((u for u in imgs if '/movies/' in u.lower() and 'mobile' in u.lower()),next((u for u in imgs if '/movies/' in u.lower()),''))
  result.update(art=art.replace('http:','https:'),verified=bool(art))
  print(title, 'artwork found' if art else 'no artwork')
 except Exception as e: print(title,type(e).__name__)
 return result
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool: films=list(pool.map(fetch,rows))
films.insert(0,dict(title='Devdas',year=2002,cast=['Shah Rukh Khan','Aishwarya Rai','Madhuri Dixit'],composers=['Ismail Darbar'],singers=['Shreya Ghoshal','Udit Narayan','Kavita Krishnamurthy'],song='Silsila Ye Chaahat Ka',mood='romance',source='https://erosnow.com/music/video-mixes/details/1006945/devdas-jukebox',art='https://images004-a.media.erosnow.com/playlist/5/1006945/imgplaylist/6662638/1006945_6662638.jpg',credit='Eros Now',verified=True))
Path('dist/cinema-data.js').write_text('const cinemaFilms='+json.dumps(films,ensure_ascii=False,indent=2)+';\n',encoding='utf8')
print('Saved',len(films),'films;',sum(bool(f['art']) for f in films),'artworks')

