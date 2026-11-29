import pathlib,zipfile
root=pathlib.Path(__file__).resolve().parent
destination=root.parent/'SwarSaaz-Website.zip'
files=list((root/'dist').rglob('*'))
files += [p for p in root.iterdir() if p.is_file() and p.suffix in {'.md','.cjs','.py','.json'} and p.name!='next-audit-video-ids.json']
files += [root/'.openai/hosting.json',root/'.gitignore']
with zipfile.ZipFile(destination,'w',zipfile.ZIP_DEFLATED) as archive:
 for p in files:
  if p.is_file():archive.write(p,p.relative_to(root).as_posix())
with zipfile.ZipFile(destination) as archive:
 assert archive.testzip() is None
 assert 'dist/coverage-explorer.js' in archive.namelist()
 assert 'PLAYBACK-AUDIT.md' in archive.namelist()
print(str(destination))

