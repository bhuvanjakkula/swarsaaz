$raw=Get-Content dist/cinema-data.js -Raw
$films=$raw.Substring($raw.IndexOf('=')+1).Trim().TrimEnd(';') | ConvertFrom-Json
$results=$films | ForEach-Object -Parallel {
 $f=$_
 if($f.source -match 'yashrajfilms.com'){
  try{$html=(Invoke-WebRequest -Uri $f.source -TimeoutSec 20).Content;$m=[regex]::Matches($html,"getYoutubeApiUrl\('([^']+)'\)");if($m.Count){$f | Add-Member -NotePropertyName playlistId -NotePropertyValue $m[$m.Count-1].Groups[1].Value -Force}}catch{}
 }elseif($f.source -match 'youtube.com/watch\?v=([^&]+)'){$f | Add-Member -NotePropertyName videoId -NotePropertyValue $Matches[1] -Force}
 if($f.title -eq 'Devdas'){$f | Add-Member -NotePropertyName videoId -NotePropertyValue '8qhkBTGE_Wo' -Force}
 $f
} -ThrottleLimit 4
$ordered=foreach($f in $films){$results | Where-Object title -eq $f.title | Select-Object -First 1}
Set-Content dist/cinema-data.js ('const cinemaFilms='+(ConvertTo-Json -InputObject @($ordered) -Depth 7)+';') -Encoding utf8
Write-Output "Films with official video/playlist: $(@($ordered | Where-Object {$_.playlistId -or $_.videoId}).Count) of $($films.Count)"
