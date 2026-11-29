import unittest,json,pathlib
from song_title_match import score
class SongTitleMatchTest(unittest.TestCase):
 def match(self,song,title,variant='Original / unspecified'):return score(dict(title=song,variant=variant),dict(providerTitle=title,author='YRF'))
 def test_film_title_is_not_song_title(self):
  self.assertIsNone(self.match('Bachna Ae Haseeno','Khuda Jaane | Full Song | Bachna Ae Haseeno'))
  self.assertIsNotNone(self.match('Bachna Ae Haseeno','Bachna Ae Haseeno Title Song | Ranbir'))
 def test_metadata_prefixes_and_versions(self):
  self.assertIsNotNone(self.match('Mashallah','Lyrical: Mashallah Full Song with Lyrics | Ek Tha Tiger'))
  self.assertIsNotNone(self.match('Nachle (Reprise)','Nachle Reprise Song | Aaja Nachle','Reprise'))
  self.assertIsNotNone(self.match('The Dance Of Envy - Instrumental','The Dance Of Envy | Instrumental | Dil To Pagal Hai','Instrumental'))
 def test_no_lofi_or_wrong_version(self):
  self.assertIsNone(self.match('Ishaqzaade','Ishaqzaade | LoFi Mix by Jus Keys'))
  self.assertIsNone(self.match('Maana Ke Hum Yaar Nahin','Maana Ke Hum Yaar Nahin | Duet | Full Song'))
  self.assertIsNone(self.match('Maana Ke Hum Yaar Nahin (Duet)','Maana Ke Hum Yaar Nahin | Full Song | Meri Pyaari Bindu'))
  self.assertIsNotNone(self.match('Maana Ke Hum Yaar Nahin (Duet)','Maana Ke Hum Yaar Nahin | Duet | Full Song'))
 def test_current_resolved_catalogue(self):
  root=pathlib.Path(__file__).resolve().parent
  rows=json.loads((root/'dist/catalogue-data.js').read_text(encoding='utf-8-sig').split('=',1)[1].strip().rstrip(';'))
  metadata={r['id']:r for r in json.loads((root/'playlist-title-resolution.json').read_text(encoding='utf-8'))['providerChecks']}
  for row in rows:
   if row.get('albumPlaylistId') and row['playback'].get('videoId'):
    self.assertIsNotNone(score(row,metadata[row['playback']['videoId']]),row['title'])
if __name__=='__main__':unittest.main()



