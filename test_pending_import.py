import importlib.util,unittest
spec=importlib.util.spec_from_file_location('pending','import-pending-releases.py');mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
class PendingImportTest(unittest.TestCase):
 def test_resume_balances_years(self):
  rows=[dict(id='a',year=2020,status='tracklist imported'),dict(id='b',year=2020,status='track import pending'),dict(id='c',year=2020,status='track import pending'),dict(id='d',year=2021,status='track import pending')]
  self.assertEqual([r['id'] for r in mod.queue(rows)],['b','d','c'])
 def test_extract_preserves_uncertainty(self):
  data={'id':'release','title':'Album','release-group':{'first-release-date':'2021'},'media':[{'tracks':[{'recording':{'id':'recording','title':'A song','artist-credit':[{'name':'A voice'}]}}]}]}
  rows,excluded=mod.extract(data,2021)
  self.assertFalse(excluded);self.assertEqual(rows[0]['source'],'https://musicbrainz.org/recording/recording');self.assertIsNone(rows[0]['filmYear']);self.assertIsNone(rows[0]['playback']['videoId']);self.assertEqual(rows[0]['singers'],['A voice'])
  data['release-group']['first-release-date']='1999';self.assertEqual(mod.extract(data,2021),([],True))
if __name__=='__main__':unittest.main()

