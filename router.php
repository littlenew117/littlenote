<?php
declare(strict_types=1);

// Local development router: php -S 127.0.0.1:8767 router.php
// Supports both root (/) and subdirectory (/littlenote/) hosting.
$path = (string)(parse_url((string)($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH) ?: '/');

if ($path === '/littlenote') {
    header('Location: /littlenote/', true, 302);
    exit;
}

if (str_starts_with($path, '/littlenote/')) {
    $rel = substr($path, strlen('/littlenote/'));
} else {
    $rel = ltrim($path, '/');
}

if ($rel === '') {
    $rel = 'index.php';
}

if (str_contains($rel, '..') || str_starts_with($rel, '.')) {
    http_response_code(404);
    exit;
}

$public = realpath(__DIR__ . '/public');
$file = $public ? realpath($public . '/' . $rel) : false;
if (!$public || !$file || !str_starts_with($file, $public . '/') || !is_file($file)) {
    http_response_code(404);
    exit;
}

if (str_ends_with($file, '.php')) {
    require $file;
    return;
}

$types = [
    '.css' => 'text/css; charset=utf-8',
    '.js' => 'text/javascript; charset=utf-8',
    '.svg' => 'image/svg+xml',
    '.png' => 'image/png',
    '.jpg' => 'image/jpeg',
    '.jpeg' => 'image/jpeg',
    '.webp' => 'image/webp',
    '.ico' => 'image/x-icon',
];

foreach ($types as $ext => $mime) {
    if (str_ends_with(strtolower($file), $ext)) {
        header('Content-Type: ' . $mime);
        break;
    }
}
readfile($file);
