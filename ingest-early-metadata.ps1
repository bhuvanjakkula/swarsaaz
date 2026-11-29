# MusicBrainz basic entity/track metadata only; no audio, cover art, tags or ratings.
$ErrorActionPreference='Stop'
$mbAgent='SwarKhojPilot/1.0 (local Hindi catalogue research)'
$query='https://musicbrainz.org/ws/2/release/?query=lang%3Ahin%20AND%20date%3A%5B1930%20TO%201959%5D&fmt=json&limit=10'
$search=Invoke-RestMethod -Uri $query -UserAgent $mbAgent -TimeoutSec 25
$records=@{};$audit=@();$index=0
foreach($release in $search.releases){
 $index++
 Start-Sleep -Milliseconds 1100
 try{
  $detail=Invoke-RestMethod -Uri ('https://musicbrainz.org/ws/2/release/'+$release.id+'?inc=recordings%2Bartist-credits&fmt=json') -UserAgent $mbAgent -TimeoutSec 20
  foreach($medium in $detail.media){foreach($track in $medium.tracks){
   $recording=$track.recording
   if(!$recording.id -or !$recording.title){continue}
   $singers=@($recording.'artist-credit' | ForEach-Object {$_.name} | Where-Object {$_})
   if(!$singers.Count){$singers=@($track.'artist-credit' | ForEach-Object {$_.name} | Where-Object {$_})}
   $source='https://musicbrainz.org/recording/'+$recording.id
   $year=if($detail.date -match '^(\d{4})'){[int]$Matches[1]}else{$null}
   if($records.ContainsKey($recording.id)){continue}
   $records[$recording.id]=[pscustomobject]@{id=('mb-'+$recording.id);title=$recording.title;film=$detail.title;filmYear=$null;releaseYear=$year;recordingYear=$null;singers=$singers;composers=@();lyricists=@();category='unclassified';variant='Release-listed recording';source=$source;sourceLabel='MusicBrainz · community metadata';reviewed='2026-11-05';verification='community-listed';language='Release marked Hindi; track language unverified';playback=@{kind='source-only';playlistId=$null;videoId=$null};notes='Release date and artist credits are community metadata, not independently verified film or vocal credits.';releaseSource=('https://musicbrainz.org/release/'+$detail.id);metadataLicense='CC0 core metadata'}
  }}
  $audit+=[pscustomobject]@{release=$detail.title;id=$detail.id;status='imported'}
  Write-Output "$index/$($search.releases.Count) $($detail.title); $($records.Count) recording records"
 }catch{$audit+=[pscustomobject]@{release=$release.title;id=$release.id;status='failed';reason=$_.Exception.Message};Write-Output "$index/$($search.releases.Count) skipped $($release.title)"}
}
$sorted=@($records.Values | Sort-Object releaseYear,film,title)
Set-Content dist/early-catalogue.js ('const earlyCatalogue='+(ConvertTo-Json -InputObject $sorted -Depth 8)+';') -Encoding utf8
Set-Content early-import-report.json (ConvertTo-Json -InputObject @{query=$query;totalSearchMatches=$search.count;importedRecordings=$sorted.Count;releases=$audit} -Depth 7) -Encoding utf8
Write-Output "Imported $($sorted.Count) distinct MusicBrainz recording IDs from $($audit.Count) releases."

