# Enkel lokal webbserver för att förhandsgranska sajten (kräver bara Windows PowerShell).
# Kör: powershell -ExecutionPolicy Bypass -File tools\serve.ps1   → öppna http://localhost:8080
param([int]$Port = 8080)

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$types = @{
  ".html" = "text/html; charset=utf-8"; ".css" = "text/css; charset=utf-8"; ".js" = "text/javascript; charset=utf-8"
  ".svg" = "image/svg+xml"; ".png" = "image/png"; ".jpg" = "image/jpeg"; ".jpeg" = "image/jpeg"; ".webp" = "image/webp"
  ".ico" = "image/x-icon"; ".json" = "application/json"; ".woff2" = "font/woff2"
  ".mp4" = "video/mp4"; ".webm" = "video/webm"
}
# Video skickas i bitar (HTTP Range) så att servern inte låses av en stor fil
# och hinner svara på bilder m.m. medan filmen laddas.
$chunk = 1MB

$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Serving $root on http://localhost:$Port/"

while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart("/")
  if ($path -eq "") { $path = "index.html" }
  $file = [System.IO.Path]::GetFullPath((Join-Path $root $path))
  $res = $ctx.Response
  # Ingen cache under utveckling, så att ändringar syns direkt vid omladdning.
  $res.AddHeader("Cache-Control", "no-store")
  if ($file.StartsWith($root.Path) -and (Test-Path $file -PathType Leaf)) {
    $ext = [System.IO.Path]::GetExtension($file).ToLower()
    $res.ContentType = if ($types.ContainsKey($ext)) { $types[$ext] } else { "application/octet-stream" }
    $range = $ctx.Request.Headers["Range"]
    if ($range -and $range -match '^bytes=(\d*)-(\d*)$') {
      $fs = [System.IO.File]::OpenRead($file)
      try {
        $total = $fs.Length
        if ($matches[1] -eq "") { $start = [Math]::Max(0, $total - [long]$matches[2]); $end = $total - 1 }
        else {
          $start = [long]$matches[1]
          $end = if ($matches[2] -eq "") { [Math]::Min($total - 1, $start + $chunk - 1) } else { [Math]::Min($total - 1, [long]$matches[2]) }
        }
        if ($start -ge $total) {
          $res.StatusCode = 416
          $res.AddHeader("Content-Range", "bytes */$total")
        } else {
          $len = $end - $start + 1
          $buf = New-Object byte[] $len
          $fs.Seek($start, 'Begin') | Out-Null
          $read = 0; while ($read -lt $len) { $n = $fs.Read($buf, $read, $len - $read); if ($n -le 0) { break }; $read += $n }
          $res.StatusCode = 206
          $res.AddHeader("Accept-Ranges", "bytes")
          $res.AddHeader("Content-Range", "bytes $start-$end/$total")
          $res.ContentLength64 = $len
          $res.OutputStream.Write($buf, 0, $len)
        }
      } finally { $fs.Dispose() }
    } else {
      $bytes = [System.IO.File]::ReadAllBytes($file)
      $res.AddHeader("Accept-Ranges", "bytes")
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    }
  } else {
    $res.StatusCode = 404
  }
  $res.Close()
  Write-Host "$($res.StatusCode) /$path"
}
