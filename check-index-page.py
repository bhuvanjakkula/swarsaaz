import urllib.request,urllib.parse,urllib.error
q='lang:hin AND date:[2022-01-01 TO 2022-12-31]'
url='https://musicbrainz.org/ws/2/release/?query='+urllib.parse.quote(q)+'&fmt=json&limit=100&offset=500'
try:
 with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'SwarSaazPilot/1.0 (Hindi metadata research)'}),timeout=25) as r:print(r.status,r.read(200))
except urllib.error.HTTPError as error:print(error.code,error.read(400).decode(errors='replace'))

