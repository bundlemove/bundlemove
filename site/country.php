<?php
// Answers with the country of the visitor's IP address, for the map: {"country":"DE"} or {"country":null}.
// The lookup happens here, in the files next to this one. The address is not stored, logged or passed on.
header('Content-Type: application/json');
header('Cache-Control: private, no-store');
header('X-Robots-Tag: noindex');

function country_of($ip) {
  $raw = @inet_pton($ip);
  if ($raw === false) return null;
  // An IPv4 address written as IPv6 (::ffff:1.2.3.4)
  if (strlen($raw) === 16 && substr($raw, 0, 12) === str_repeat("\0", 10) . "\xff\xff") $raw = substr($raw, 12);
  $n = strlen($raw) === 4 ? 4 : 8;
  $file = __DIR__ . ($n === 4 ? '/ip/ipv4.bin' : '/ip/ipv6.bin');
  $f = @fopen($file, 'rb');
  if (!$f) return null;
  $key = substr($raw, 0, $n); $low = 0; $high = intdiv(filesize($file), $n + 2) - 1; $found = null;
  while ($low <= $high) {
    $mid = ($low + $high) >> 1;
    fseek($f, $mid * ($n + 2)); $row = fread($f, $n + 2);
    if (strcmp(substr($row, 0, $n), $key) <= 0) { $found = substr($row, $n); $low = $mid + 1; } else $high = $mid - 1;
  }
  fclose($f);
  return $found && ctype_alpha($found) ? $found : null;
}
// Behind a proxy or CDN the visitor is the first address in this list. Faking it only changes the faker's own map.
$first = trim(explode(',', $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '')[0]);
$public = filter_var($first, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE);
echo json_encode(['country' => country_of($public ?: ($_SERVER['REMOTE_ADDR'] ?? ''))]);
