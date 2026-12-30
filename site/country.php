<?php
// Answers with the country and the town of the visitor's IP address, for the start page:
// {"country":"DE","at":[50.93,6.95]} or null where the table knows nothing. The town is a good guess, never an address.
// The lookup happens here, in the files next to this one. The address is not stored, logged or passed on.
header('Content-Type: application/json');
header('Cache-Control: private, no-store');
header('X-Robots-Tag: noindex');

function place_of($ip) {
  $none = ['country' => null, 'at' => null];
  $raw = @inet_pton($ip);
  if ($raw === false) return $none;
  // An IPv4 address written as IPv6 (::ffff:1.2.3.4)
  if (strlen($raw) === 16 && substr($raw, 0, 12) === str_repeat("\0", 10) . "\xff\xff") $raw = substr($raw, 12);
  $n = strlen($raw) === 4 ? 4 : 6;
  $file = __DIR__ . ($n === 4 ? '/ip/ipv4.bin' : '/ip/ipv6.bin');
  $f = @fopen($file, 'rb');
  if (!$f) return $none;
  $key = substr($raw, 0, $n); $low = 0; $high = intdiv(filesize($file), $n + 3) - 1; $found = 0;
  while ($low <= $high) {
    $mid = ($low + $high) >> 1;
    fseek($f, $mid * ($n + 3)); $row = fread($f, $n + 3);
    if (strcmp(substr($row, 0, $n), $key) <= 0) { $found = unpack('N', "\0" . substr($row, $n))[1]; $low = $mid + 1; } else $high = $mid - 1;
  }
  fclose($f);
  $f = $found ? @fopen(__DIR__ . '/ip/towns.bin', 'rb') : false;
  if (!$f) return $none;
  fseek($f, $found * 6); $t = fread($f, 6); fclose($f);
  $p = unpack('ny/nx', substr($t, 2));
  return ['country' => substr($t, 0, 2), 'at' => $p['y'] ? [round($p['y'] / 364 - 90, 3), round($p['x'] / 182 - 180, 3)] : null];
}
// Behind a proxy or CDN the visitor is the first address in this list. Faking it only changes the faker's own page.
$first = trim(explode(',', $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '')[0]);
$public = filter_var($first, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE);
echo json_encode(place_of($public ?: ($_SERVER['REMOTE_ADDR'] ?? '')));
