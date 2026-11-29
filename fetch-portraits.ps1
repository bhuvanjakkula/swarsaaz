$ErrorActionPreference = 'Stop'
$profileText = Get-Content -LiteralPath 'dist/artist-data.js' -Raw
$profiles = $profileText.Substring($profileText.IndexOf('=') + 1).Trim().TrimEnd(';') | ConvertFrom-Json
$titleMap = @{'K. K.'='KK (singer)';'Ravi'='Ravi (music director)';'Roshan'='Roshan (music director)';'Zakir Hussain'='Zakir Hussain (musician)';'Laxmikant-Pyarelal'='Laxmikant–Pyarelal';'Shankar-Jaikishan'='Shankar–Jaikishan';'Salim-Sulaiman'='Salim–Sulaiman';'Shiv-Hari'='Shiv–Hari';'Vishal-Shekhar'='Vishal–Shekhar';'Shankar-Ehsaan-Loy'='Shankar–Ehsaan–Loy';'Sachin-Jigar'='Sachin–Jigar';'Sajid-Wajid'='Sajid–Wajid';'Jatin-Lalit'='Jatin–Lalit';'Kalyanji-Anandji'='Kalyanji–Anandji';'Nadeem-Shravan'='Nadeem–Shravan';'Neetu Singh'='Neetu Kapoor';'Rakhee'='Rakhee Gulzar';'Sadhana'='Sadhana Shivdasani'}
$results = $profiles | ForEach-Object -ThrottleLimit 4 -Parallel {
 $p = $_
 $lookup = $using:titleMap
 $title = if ($lookup.ContainsKey($p.name)) {$lookup[$p.name]} else {$p.name}
 try {
  $summary = Invoke-RestMethod -Uri ('https://en.wikipedia.org/api/rest_v1/page/summary/' + [uri]::EscapeDataString($title.Replace(' ','_'))) -TimeoutSec 15
  $original = $summary.originalimage.source
  if ($original -notmatch '/wikipedia/commons/') {throw 'No Commons image'}
  $filename = [uri]::UnescapeDataString((($original -split '\?')[0] -split '/')[-1])
  $metadataUrl = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=extmetadata%7Curl&titles=' + [uri]::EscapeDataString('File:'+$filename)
  $response = Invoke-RestMethod -Uri $metadataUrl -TimeoutSec 15
  $info = $response.query.pages.PSObject.Properties.Value.imageinfo[0].extmetadata
  $license = $info.LicenseShortName.value
  if ($license -notmatch 'CC BY|CC0|Public domain') {throw 'No accepted free license'}
  $author = [System.Net.WebUtility]::HtmlDecode(($info.Artist.value -replace '<[^>]+>','')).Trim()
  $source = 'https://commons.wikimedia.org/wiki/File:' + [uri]::EscapeDataString($filename)
  $licenseUrl = if ($info.LicenseUrl.value -match '^https://') {$info.LicenseUrl.value} else {$source}
  $p.portrait = [pscustomobject]@{url=($summary.thumbnail.source -split '\?')[0];source=$source;author=$author;license=$license;licenseUrl=$licenseUrl;changes='Displayed as a cropped thumbnail; no other changes.'}
 } catch { $p.portrait = $null }
 $p
}
# Restore the curated order after parallel retrieval.
$ordered = foreach ($p in $profiles) { $results | Where-Object name -eq $p.name | Select-Object -First 1 }
$output = 'const artistProfiles=' + (ConvertTo-Json -InputObject @($ordered) -Depth 8) + ';'
Set-Content -LiteralPath 'dist/artist-data.js' -Value $output -Encoding utf8
$photoCount = @($ordered | Where-Object {$null -ne $_.portrait}).Count
Write-Output "Profiles: $($ordered.Count); licensed portraits: $photoCount"

