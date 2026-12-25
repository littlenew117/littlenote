<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit;
}

require dirname(__DIR__) . '/src/bootstrap.php';

if (!isConfigured()) {
    fwrite(STDERR, "LittleNote is not configured yet.\n");
    exit(1);
}

$directory = $argv[1] ?? '';
if (!$directory || !is_dir($directory)) {
    fwrite(STDERR, "Usage: php bin/backup.php /absolute/private/backup-directory\n");
    exit(1);
}

$real = realpath($directory);
$public = realpath(dirname(__DIR__) . '/public');
if (!$real || ($public && str_starts_with($real . '/', $public . '/'))) {
    fwrite(STDERR, "Backup directory must exist and be outside the public web root.\n");
    exit(1);
}

umask(0077);
$path = $real . '/littlenote-backup-' . gmdate('Ymd-His') . '-' . bin2hex(random_bytes(3)) . '.sqlite';
db()->exec('VACUUM INTO ' . db()->quote($path));
chmod($path, 0600);

$check = new PDO('sqlite:' . $path, null, null, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
]);
$ok = $check->query('PRAGMA integrity_check')->fetchColumn() === 'ok';
$check = null;
if (!$ok) {
    @unlink($path);
    fwrite(STDERR, "Backup integrity check failed.\n");
    exit(1);
}

echo "Verified backup: $path\n";
