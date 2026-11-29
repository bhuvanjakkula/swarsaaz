$ErrorActionPreference='Stop'
$raw=Get-Content dist/artist-data.js -Raw
$profiles=$raw.Substring($raw.IndexOf('=')+1).Trim().TrimEnd(';') | ConvertFrom-Json
$aliases=@{'K. K.'='KK (singer)';'Ravi'='Ravi (music director)';'Roshan'='Roshan (music director)';'Zakir Hussain'='Zakir Hussain (musician)';'Laxmikant-Pyarelal'='Laxmikant–Pyarelal';'Shankar-Jaikishan'='Shankar–Jaikishan';'Salim-Sulaiman'='Salim–Sulaiman';'Shiv-Hari'='Shiv–Hari';'Vishal-Shekhar'='Vishal–Shekhar';'Shankar-Ehsaan-Loy'='Shankar–Ehsaan–Loy';'Sachin-Jigar'='Sachin–Jigar';'Sajid-Wajid'='Sajid–Wajid';'Jatin-Lalit'='Jatin–Lalit';'Kalyanji-Anandji'='Kalyanji–Anandji';'Nadeem-Shravan'='Nadeem–Shravan';'Neetu Singh'='Neetu Kapoor';'Rakhee'='Rakhee Gulzar';'Sadhana'='Sadhana Shivdasani'}
$aliases['Imran Khan']='Imran Khan (actor)'
($profiles | Where-Object name -eq 'Imran Khan').portrait=$null
$targets=@($profiles | Where-Object {!$_.portrait})
for($start=0;$start -lt $targets.Count;$start+=25){
 $chunk=@($targets[$start..([Math]::Min($start+24,$targets.Count-1))])
 $titles=@($chunk | ForEach-Object {if($aliases.ContainsKey($_.name)){$aliases[$_.name]}else{$_.name}})
 try {
  $url='https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=original%7Cthumbnail&pithumbsize=360&titles='+[uri]::EscapeDataString(($titles -join '|'))
  $answer=Invoke-RestMethod $url -TimeoutSec 25
  $pages=@($answer.query.pages.PSObject.Properties.Value)
  $imageMap=@{}
  foreach($p in $chunk){
   $title=if($aliases.ContainsKey($p.name)){$aliases[$p.name]}else{$p.name}
   foreach($redirect in $answer.query.redirects){if($redirect.from -eq $title){$title=$redirect.to}}
   $page=$pages | Where-Object {$_.title -eq $title} | Select-Object -First 1
   if($page.original.source -match '/wikipedia/commons/'){
    $file=[uri]::UnescapeDataString((($page.original.source -split '\?')[0] -split '/')[-1])
    $imageMap[$p.name]=@{file=$file;url=($page.thumbnail.source -split '\?')[0]}
   }
  }
  if($imageMap.Count){
   $fileTitles=@($imageMap.Values | ForEach-Object {'File:'+$_.file})
   $commonsUrl='https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=extmetadata%7Curl&titles='+[uri]::EscapeDataString(($fileTitles -join '|'))
   $commons=Invoke-RestMethod $commonsUrl -TimeoutSec 25
   foreach($p in $chunk){
    if(!$imageMap.ContainsKey($p.name)){continue}
    $image=$imageMap[$p.name]
    $page=$commons.query.pages.PSObject.Properties.Value | Where-Object {$_.title -eq ('File:'+$image.file.Replace('_',' '))} | Select-Object -First 1
    if(!$page){$page=$commons.query.pages.PSObject.Properties.Value | Where-Object {$_.title.Replace(' ','_') -eq ('File:'+$image.file.Replace(' ','_'))} | Select-Object -First 1}
    $info=$page.imageinfo[0].extmetadata
    $license=$info.LicenseShortName.value
    if($license -notmatch 'CC BY|CC0|Public domain|GODL-India'){continue}
    $source='https://commons.wikimedia.org/wiki/File:'+[uri]::EscapeDataString($image.file)
    $licenseUrl=if($info.LicenseUrl.value -match '^https://'){$info.LicenseUrl.value}elseif($license -match 'GODL'){'https://data.gov.in/Godl'}else{$source}
    $author=[System.Net.WebUtility]::HtmlDecode(($info.Artist.value -replace '<[^>]+>','')).Trim()
    $p.portrait=[pscustomobject]@{url=$image.url;source=$source;author=$author;license=$license;licenseUrl=$licenseUrl;changes='Displayed as a cropped thumbnail; no other changes.'}
   }
  }
  Write-Output "Batch $start checked; portrait total $(@($profiles | Where-Object portrait).Count)"
 }catch{Write-Output "Batch $start failed: $($_.Exception.Message)"}
}
Set-Content dist/artist-data.js ('const artistProfiles='+(ConvertTo-Json -InputObject @($profiles) -Depth 8)+';') -Encoding utf8
Write-Output "Final: $($profiles.Count) profiles; $(@($profiles | Where-Object portrait).Count) licensed portraits"
