"""Conservative matching for a song title, separate from its film-name segment."""
import re
def norm(s):return re.sub('[^a-z0-9]','',s.lower())
def song_zone(title):
 parts=[p.strip() for p in title.split('|') if p.strip()]
 while parts and norm(parts[0]) in {'audio','lyrical','lyricalvideo','officialaudio','officialvideo'}:parts.pop(0)
 primary=parts[0] if parts else ''
 primary=re.sub(r'^(?:lyrical|audio|official audio|official video)\s*:\s*','',primary,flags=re.I)
 qualifier=parts[1] if len(parts)>1 and norm(parts[1]) in {'instrumental','duet','solo','male','female','maleversion','femaleversion','reprise','remix','jhankar'} else ''
 return primary,primary+' '+qualifier
def score(row,metadata):
 title=metadata.get('providerTitle','');primary,zone=song_zone(title)
 base=re.sub(r'\s*(?:\((?:male|female|duet|solo|instrumental|reprise|remix)\)|[-–]\s*instrumental)\s*$','',row['title'],flags=re.I)
 n=norm(base)
 if metadata.get('author')!='YRF' or len(n)<4 or len(norm(row['title']))<7 or not norm(primary).startswith(n):return None
 if re.search(r'\b(trailer|teaser|promo|making|interview|jukebox|mashup|medley|dialogue|shorts|scene|bts)\b',title,re.I):return None
 required=re.findall(r'\b(male|female|duet|solo|instrumental|reprise|remix)\b',row['title'],re.I)
 if any(word.lower() not in zone.lower() for word in required):return None
 variant=row['variant']
 if variant=='Original / unspecified' and any(re.search(r'\b'+q+r'\b',zone,re.I) and q not in [w.lower() for w in required] for q in ['duet','solo','male','female']):return None
 if variant!='Original / unspecified' and norm(variant) not in norm(zone):return None
 if variant=='Original / unspecified' and re.search(r'\b(remix|reprise|jhankar|unplugged|instrumental|lofi|lo-fi|lo fi|slowed|sped|mix|reverb|female version|male version)\b',title,re.I):return None
 return (5 if re.search(r'\bfull (?:title )?(song|video)\b',title,re.I) else 0)+2


