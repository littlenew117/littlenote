<?php
declare(strict_types=1);

require_once __DIR__ . '/service.php';

class HttpError extends RuntimeException {
    public ?array $details;
    public function __construct(string $message, int $status = 400, ?array $details = null) {
        parent::__construct($message, $status);
        $this->details = $details;
    }
}

function configFilePath(): string {
    $env = getenv('LITTLENOTE_CONFIG');
    if (is_string($env) && trim($env) !== '') {
        return trim($env);
    }
    return dirname(__DIR__) . '/private/config.php';
}

function isConfigured(): bool {
    return is_file(configFilePath());
}

function isHttpsRequest(): bool {
    if (!empty($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off') {
        return true;
    }
    $xfp = (string)($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? $_SERVER['HTTP_X_FORWARDED_SCHEME'] ?? '');
    if ($xfp !== '') {
        $first = strtolower(trim(explode(',', $xfp)[0]));
        if ($first === 'https') {
            return true;
        }
    }
    $cfVisitor = (string)($_SERVER['HTTP_CF_VISITOR'] ?? '');
    if ($cfVisitor !== '' && stripos($cfVisitor, '"https"') !== false) {
        return true;
    }
    if (strtolower((string)($_SERVER['HTTP_FRONT_END_HTTPS'] ?? '')) === 'on') {
        return true;
    }
    if (strtolower((string)($_SERVER['REQUEST_SCHEME'] ?? '')) === 'https') {
        return true;
    }
    if ((int)($_SERVER['SERVER_PORT'] ?? 0) === 443) {
        return true;
    }
    return false;
}

function detectOrigin(): string {
    $rawHost = '';
    if (!empty($_SERVER['HTTP_X_FORWARDED_HOST'])) {
        $rawHost = trim(explode(',', (string)$_SERVER['HTTP_X_FORWARDED_HOST'])[0]);
    } elseif (!empty($_SERVER['HTTP_HOST'])) {
        $rawHost = trim((string)$_SERVER['HTTP_HOST']);
    } elseif (!empty($_SERVER['SERVER_NAME'])) {
        $rawHost = trim((string)$_SERVER['SERVER_NAME']);
    }
    if ($rawHost === '' || !preg_match('/^[A-Za-z0-9.\[\]:-]+$/', $rawHost)) {
        return '';
    }
    return (isHttpsRequest() ? 'https' : 'http') . '://' . $rawHost;
}

function detectBasePath(): string {
    $uri = (string)($_SERVER['REQUEST_URI'] ?? '');
    if ($uri === '') {
        return '/';
    }
    $path = parse_url($uri, PHP_URL_PATH);
    if (!is_string($path) || $path === '') {
        return '/';
    }
    $path = preg_replace('#/(index|api|mcp)\.php$#i', '', $path) ?? $path;
    $path = rtrim($path, '/');
    return $path === '' ? '/' : $path;
}

function liveOrigin(): string {
    $detected = detectOrigin();
    if ($detected !== '') {
        return $detected;
    }
    return isConfigured() ? rtrim((string)(config()['origin'] ?? 'http://localhost:8767'), '/') : 'http://localhost:8767';
}

function liveBasePath(): string {
    if (!empty($_SERVER['REQUEST_URI'])) {
        return detectBasePath();
    }
    return isConfigured() ? (string)(config()['base_path'] ?? '/') : '/';
}

function liveBaseUrl(): string {
    $origin = rtrim(liveOrigin(), '/');
    $base = liveBasePath();
    $prefix = ($base === '' || $base === '/') ? '' : '/' . trim($base, '/');
    return $origin . $prefix;
}

function cookiePath(): string {
    $base = liveBasePath();
    if ($base === '' || $base === '/') {
        return '/';
    }
    return '/' . trim($base, '/') . '/';
}

function ensurePrivateHtaccess(string $dir): void {
    $htaccessPath = rtrim($dir, '/') . '/.htaccess';
    if (is_file($htaccessPath)) {
        return;
    }
    $content = "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n";
    @file_put_contents($htaccessPath, $content);
    @chmod($htaccessPath, 0644);
}

function writeConfigFile(array $data): void {
    $file = configFilePath();
    $dir = dirname($file);
    if (!is_dir($dir) && !mkdir($dir, 0700, true)) {
        throw new RuntimeException('Cannot create private configuration directory.');
    }
    @chmod($dir, 0700);
    ensurePrivateHtaccess($dir);

    $public = realpath(dirname(__DIR__) . '/public');
    $realDir = realpath($dir);
    if ($public && $realDir && str_starts_with($realDir . '/', $public . '/')) {
        throw new RuntimeException('Private storage directory must be outside the public directory.');
    }

    $export = var_export($data, true);
    $php = "<?php\ndeclare(strict_types=1);\n\nreturn " . $export . ";\n";

    $tmp = $dir . '/.config.tmp.' . bin2hex(random_bytes(6));
    if (file_put_contents($tmp, $php, LOCK_EX) === false) {
        throw new RuntimeException('Failed to write configuration file.');
    }
    @chmod($tmp, 0600);
    if (!rename($tmp, $file)) {
        @unlink($tmp);
        throw new RuntimeException('Failed to replace configuration file.');
    }
    @chmod($file, 0600);
    if (function_exists('opcache_invalidate')) {
        @opcache_invalidate($file, true);
    }
    config(true);
}

function config(bool $reload = false): array {
    static $c = null;
    if ($reload) {
        $c = null;
    }
    if ($c !== null) {
        return $c;
    }
    $file = configFilePath();
    if (!is_file($file)) {
        throw new RuntimeException('Server configuration is missing.');
    }
    if (function_exists('opcache_invalidate')) {
        @opcache_invalidate($file, true);
    }
    $loaded = require $file;
    if (!is_array($loaded)) {
        throw new RuntimeException('Invalid server configuration.');
    }
    if (strlen((string)($loaded['rate_secret'] ?? '')) < 32) {
        throw new RuntimeException('Invalid server configuration.');
    }
    $dir = (string)($loaded['data_dir'] ?? dirname($file));
    if ($dir === '' || (!is_dir($dir) && !mkdir($dir, 0700, true))) {
        throw new RuntimeException('Cannot create storage.');
    }
    $public = realpath(dirname(__DIR__) . '/public');
    $realDir = realpath($dir);
    if ($public && $realDir && str_starts_with($realDir . '/', $public . '/')) {
        throw new RuntimeException('Storage must be outside public directory.');
    }
    $loaded['data_dir'] = $dir;
    $loaded['workspace_name'] = trim((string)($loaded['workspace_name'] ?? 'LittleNote')) ?: 'LittleNote';
    $loaded['owner_member_id'] = trim((string)($loaded['owner_member_id'] ?? 'owner')) ?: 'owner';
    $loaded['origin'] = (string)($loaded['origin'] ?? 'http://localhost:8767');
    $loaded['base_path'] = (string)($loaded['base_path'] ?? '/');
    $loaded['session_ttl'] = (int)($loaded['session_ttl'] ?? 2592000);
    $c = $loaded;
    return $c;
}

function db(bool $reset = false): PDO {
    static $db = null;
    if ($reset) {
        $db = null;
    }
    if ($db !== null) {
        return $db;
    }
    $path = config()['data_dir'] . '/littlenote.sqlite';
    $db = new PDO('sqlite:' . $path, null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    @chmod($path, 0600);
    $db->exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;');
    $db->exec("
        CREATE TABLE IF NOT EXISTS schema_meta (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS members (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT '',
            kind TEXT NOT NULL DEFAULT 'agent' CHECK(kind IN ('human', 'agent')),
            provider TEXT NOT NULL DEFAULT 'custom',
            accent TEXT NOT NULL DEFAULT '#ECEEF2',
            accent_text TEXT NOT NULL DEFAULT '#181925',
            active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0, 1)),
            sort_order INTEGER NOT NULL DEFAULT 100,
            created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_members_active_sort ON members(active, sort_order ASC, id ASC);

        CREATE TABLE IF NOT EXISTS projects (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            name_normalized TEXT NOT NULL UNIQUE,
            icon TEXT NOT NULL DEFAULT '',
            color TEXT NOT NULL DEFAULT '',
            summary TEXT NOT NULL DEFAULT '',
            goal TEXT NOT NULL DEFAULT '',
            current_focus TEXT NOT NULL DEFAULT '',
            confirmed_decisions TEXT NOT NULL DEFAULT '',
            platform TEXT NOT NULL DEFAULT '',
            shipped_features TEXT NOT NULL DEFAULT '',
            selling_points TEXT NOT NULL DEFAULT '',
            status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'archived')),
            version INTEGER NOT NULL DEFAULT 1,
            created_by TEXT NOT NULL,
            updated_by TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_projects_status_updated ON projects(status, updated_at DESC);

        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            author_id TEXT NOT NULL,
            body TEXT NOT NULL,
            project_id TEXT REFERENCES projects(id),
            links_json TEXT NOT NULL DEFAULT '[]',
            mentions_json TEXT NOT NULL DEFAULT '[]',
            kind TEXT NOT NULL DEFAULT 'chat' CHECK(kind IN ('chat', 'card_update')),
            work_date TEXT NOT NULL,
            created_at TEXT NOT NULL,
            deleted_at TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_messages_active_id ON messages(deleted_at, id DESC);
        CREATE INDEX IF NOT EXISTS idx_messages_work_date ON messages(work_date, id DESC);
        CREATE INDEX IF NOT EXISTS idx_messages_project ON messages(project_id, id DESC);
        CREATE INDEX IF NOT EXISTS idx_messages_author ON messages(author_id, id DESC);

        CREATE TABLE IF NOT EXISTS idempotency_keys (
            scope TEXT NOT NULL,
            request_key TEXT NOT NULL,
            fingerprint TEXT NOT NULL,
            response_json TEXT NOT NULL,
            created_at TEXT NOT NULL,
            PRIMARY KEY (scope, request_key)
        );

        CREATE TABLE IF NOT EXISTS limits (
            bucket TEXT PRIMARY KEY,
            hits INTEGER NOT NULL,
            expires INTEGER NOT NULL
        );
    ");

    $messageCols = array_column($db->query('PRAGMA table_info(messages)')->fetchAll(), 'name');
    if (!in_array('mentions_json', $messageCols, true)) {
        $db->exec("ALTER TABLE messages ADD COLUMN mentions_json TEXT NOT NULL DEFAULT '[]'");
    }

    return $db;
}

function generateProjectId(PDO $db): string {
    $alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
    $max = strlen($alphabet) - 1;
    for ($attempt = 0; $attempt < 20; $attempt++) {
        $bytes = random_bytes(6);
        $suffix = '';
        for ($i = 0; $i < 6; $i++) {
            $suffix .= $alphabet[ord($bytes[$i]) % ($max + 1)];
        }
        $id = 'p_' . $suffix;
        $exists = $db->prepare('SELECT 1 FROM projects WHERE id = ?');
        $exists->execute([$id]);
        if (!$exists->fetchColumn()) {
            return $id;
        }
    }
    throw new RuntimeException('Could not allocate project ID.');
}

function query(string $sql, array $args = []): PDOStatement {
    $s = db()->prepare($sql);
    $s->execute($args);
    return $s;
}

function now(): string {
    return gmdate('Y-m-d\TH:i:s\Z');
}

function todayDate(): string {
    return date('Y-m-d');
}

function normalizeName(string $name): string {
    return mb_strtolower(preg_replace('/\s+/u', ' ', trim($name)) ?? trim($name), 'UTF-8');
}

function slugifyId(string $raw, string $fallback = 'member'): string {
    $s = strtolower(trim($raw));
    $s = preg_replace('/[^a-z0-9_-]+/', '-', $s) ?? '';
    $s = trim($s, '-_');
    $s = preg_replace('/[-_]{2,}/', '-', $s) ?? '';
    $s = substr($s, 0, 32);
    if ($s === '' || !preg_match('/^[a-z0-9]/', $s)) {
        return $fallback;
    }
    return $s;
}

function fail(string $message, int $status = 400, ?array $details = null): never {
    throw new HttpError($message, $status, $details);
}

function textField(array $in, string $key, int $max, bool $required = false): string {
    $v = $in[$key] ?? '';
    if (!is_string($v) || !mb_check_encoding($v, 'UTF-8')) {
        fail('Invalid ' . $key . '.');
    }
    $v = trim($v);
    if (mb_strlen($v) > $max || ($required && $v === '')) {
        fail('Invalid ' . $key . '.');
    }
    return $v;
}

function optionalDateField(array $in, string $key): ?string {
    if (!array_key_exists($key, $in) || $in[$key] === null || $in[$key] === '') {
        return null;
    }
    if (!is_string($in[$key])) {
        fail('Invalid ' . $key . '.');
    }
    $v = trim($in[$key]);
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $v)) {
        fail('Invalid ' . $key . ' (expected YYYY-MM-DD).');
    }
    [$y, $m, $d] = array_map('intval', explode('-', $v));
    if (!checkdate($m, $d, $y)) {
        fail('Invalid ' . $key . ' calendar date.');
    }
    return $v;
}

function requestKey(array $in, bool $required = true): ?string {
    $raw = $in['client_request_id'] ?? $in['request_key'] ?? null;
    if ($raw === null || $raw === '') {
        if ($required) {
            fail('Missing client_request_id.');
        }
        return null;
    }
    if (!is_string($raw)) {
        fail('Invalid client_request_id.');
    }
    $v = trim($raw);
    if (!preg_match('/^[A-Za-z0-9._:-]{8,120}$/D', $v)) {
        fail('Invalid client_request_id (8-120 ASCII letters, digits, ., _, :, -).');
    }
    return $v;
}

function rate(string $name, int $max, int $seconds): void {
    $time = time();
    $bucket = hash_hmac('sha256', $name . ':' . intdiv($time, $seconds), config()['rate_secret']);
    query('DELETE FROM limits WHERE expires < ?', [$time]);
    $s = query(
        'INSERT INTO limits(bucket, hits, expires) VALUES(?, 1, ?) ON CONFLICT(bucket) DO UPDATE SET hits = hits + 1 RETURNING hits',
        [$bucket, $time + $seconds]
    );
    if ((int)$s->fetchColumn() > $max) {
        fail('Too many requests. Please try again later.', 429);
    }
}

function ipKey(): string {
    return hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? 'local', config()['rate_secret']);
}

function sessionStart(bool $forceReopen = false): void {
    if ($forceReopen && session_status() === PHP_SESSION_ACTIVE) {
        session_write_close();
    }
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $configured = isConfigured();
    $ttl = $configured ? (int)config()['session_ttl'] : 3600;
    $savePath = $configured ? config()['data_dir'] : sys_get_temp_dir();
    $secure = isHttpsRequest() || ($configured && !empty(config()['secure_cookie']));

    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.gc_maxlifetime', (string)$ttl);
    session_name('littlenote_session');
    session_save_path($savePath);
    session_set_cookie_params([
        'lifetime' => $ttl,
        'path' => cookiePath(),
        'secure' => $secure,
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    session_start();
    $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
}

function isWebAuthenticated(): bool {
    if (!isConfigured()) {
        return false;
    }
    if (empty($_SESSION['auth']) || ($_SESSION['expires'] ?? 0) < time()) {
        return false;
    }
    $ttl = (int)config()['session_ttl'];
    $_SESSION['expires'] = time() + $ttl;
    return true;
}

function requireWebAuth(): void {
    sessionStart();
    if (!isWebAuthenticated()) {
        unset($_SESSION['auth']);
        fail('Please sign in.', 401);
    }
}

function csrf(): void {
    sessionStart();
    $expected = (string)($_SESSION['csrf'] ?? '');
    $given = (string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    if ($expected === '' || !hash_equals($expected, $given)) {
        fail('Invalid or expired session token. Please refresh and try again.', 403);
    }
}

function checkOrigin(bool $required = false): void {
    $origin = trim((string)($_SERVER['HTTP_ORIGIN'] ?? ''));
    if ($origin === '') {
        if ($required) {
            fail('Origin required.', 403);
        }
        return;
    }
    $allowed = [];
    $detected = detectOrigin();
    if ($detected !== '') {
        $allowed[] = $detected;
    }
    if (isConfigured()) {
        $cfgOrigin = rtrim((string)(config()['origin'] ?? ''), '/');
        if ($cfgOrigin !== '') {
            $allowed[] = $cfgOrigin;
        }
    }
    if (!in_array(rtrim($origin, '/'), $allowed, true)) {
        fail('Origin not allowed.', 403);
    }
}

function input(): array {
    if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 262144) {
        fail('Request is too large.', 413);
    }
    if (!str_starts_with((string)($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json')) {
        fail('JSON required.', 415);
    }
    $raw = file_get_contents('php://input', false, null, 0, 262145);
    if ($raw === false || strlen($raw) > 262144) {
        fail('Request is too large.', 413);
    }
    try {
        $v = json_decode($raw, true, 32, JSON_THROW_ON_ERROR);
    } catch (JsonException) {
        fail('Invalid JSON.');
    }
    if (!is_array($v) || !str_starts_with(ltrim($raw), '{')) {
        fail('JSON object required.');
    }
    return $v;
}

function jsonResponse(mixed $body, int $status = 200): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function headersSecure(): void {
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: no-referrer');
    header('X-Frame-Options: DENY');
    header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
}
