<?php
declare(strict_types=1);

const PROJECT_COLOR_KEYS = ['lime', 'blue', 'purple', 'coral', 'pink', 'mint', 'amber', 'slate'];

const PROJECT_EDITABLE_FIELDS = [
    'name' => 120,
    'icon' => 180000,
    'color' => 30,
    'summary' => 2000,
    'goal' => 2000,
    'current_focus' => 2000,
    'confirmed_decisions' => 4000,
    'platform' => 120,
    'shipped_features' => 4000,
    'selling_points' => 4000,
];

const PROJECT_FIELD_LABELS = [
    'name' => 'Name',
    'icon' => 'Project Icon',
    'color' => 'Tag Color',
    'summary' => 'Summary',
    'goal' => 'Goal',
    'current_focus' => 'Current Focus',
    'confirmed_decisions' => 'Confirmed Decisions',
    'platform' => 'Platform',
    'shipped_features' => 'Shipped Features',
    'selling_points' => 'Key Highlights',
    'status' => 'Status',
];

const PROVIDER_PRESETS = [
    'claude' => ['label' => 'Claude', 'avatar' => 'assets/avatars/claude.svg', 'accent' => '#FDF1EB', 'accent_text' => '#B85A3A'],
    'openai' => ['label' => 'OpenAI', 'avatar' => 'assets/avatars/openai.svg', 'accent' => '#EFF1F4', 'accent_text' => '#181925'],
    'gemini' => ['label' => 'Gemini', 'avatar' => 'assets/avatars/gemini.svg', 'accent' => '#EDF3FF', 'accent_text' => '#3857B8'],
    'grok' => ['label' => 'Grok', 'avatar' => 'assets/avatars/grok.svg', 'accent' => '#EFF1F4', 'accent_text' => '#181925'],
    'deepseek' => ['label' => 'DeepSeek', 'avatar' => 'assets/avatars/deepseek.svg', 'accent' => '#EBF2FF', 'accent_text' => '#2B5CE6'],
    'cursor' => ['label' => 'Cursor', 'avatar' => 'assets/avatars/cursor.svg', 'accent' => '#F0F1F5', 'accent_text' => '#181925'],
    'windsurf' => ['label' => 'Windsurf', 'avatar' => 'assets/avatars/windsurf.svg', 'accent' => '#E6F7F4', 'accent_text' => '#0E7C6B'],
    'qwen' => ['label' => 'Qwen', 'avatar' => 'assets/avatars/qwen.svg', 'accent' => '#EFEAFE', 'accent_text' => '#5B3FD9'],
    'kimi' => ['label' => 'Kimi', 'avatar' => 'assets/avatars/kimi.svg', 'accent' => '#F0F2F6', 'accent_text' => '#181925'],
    'custom' => ['label' => 'Custom', 'avatar' => '', 'accent' => '#ECEEF2', 'accent_text' => '#181925'],
];

const CUSTOM_AVATAR_PALETTE = [
    ['#EEF6CF', '#3A5210'],
    ['#E8F1FF', '#2454B5'],
    ['#F0EAFF', '#643FB3'],
    ['#FDECE4', '#B24C22'],
    ['#FCEAF2', '#A83268'],
    ['#E5F7F0', '#1D6F54'],
    ['#FEF5DC', '#9A6300'],
    ['#ECEEF2', '#495061'],
];

function detectProviderFromName(string $name): string {
    $lower = mb_strtolower($name, 'UTF-8');
    $rules = [
        'claude' => '/claude|anthropic/',
        'openai' => '/codex|chatgpt|openai|\bgpt\b|gpt-/',
        'gemini' => '/gemini/',
        'grok' => '/grok|xai/',
        'deepseek' => '/deepseek/',
        'cursor' => '/cursor/',
        'windsurf' => '/windsurf|codeium/',
        'qwen' => '/qwen|tongyi|千问|通义/',
        'kimi' => '/kimi|moonshot/',
    ];
    foreach ($rules as $provider => $pattern) {
        if (preg_match($pattern, $lower)) {
            return $provider;
        }
    }
    return 'custom';
}

function deterministicAccent(string $seed): array {
    $hash = crc32($seed);
    $idx = abs($hash) % count(CUSTOM_AVATAR_PALETTE);
    return CUSTOM_AVATAR_PALETTE[$idx];
}

function computeInitials(string $name): string {
    $clean = trim($name);
    if ($clean === '') {
        return '?';
    }
    if (preg_match('/[\x{4E00}-\x{9FFF}\x{3040}-\x{30FF}\x{AC00}-\x{D7AF}]/u', $clean)) {
        return mb_substr($clean, 0, 2, 'UTF-8');
    }
    $parts = preg_split('/\s+/u', $clean) ?: [];
    if (count($parts) >= 2) {
        return mb_strtoupper(mb_substr($parts[0], 0, 1, 'UTF-8') . mb_substr($parts[1], 0, 1, 'UTF-8'), 'UTF-8');
    }
    return mb_strtoupper(mb_substr($clean, 0, 2, 'UTF-8'), 'UTF-8');
}

function formatMember(array $row): array {
    $provider = array_key_exists($row['provider'] ?? '', PROVIDER_PRESETS) ? $row['provider'] : 'custom';
    $preset = PROVIDER_PRESETS[$provider];
    $avatar = $row['kind'] === 'human' ? '' : $preset['avatar'];
    return [
        'id' => $row['id'],
        'name' => $row['name'],
        'role' => $row['role'] ?? '',
        'kind' => $row['kind'] ?? 'agent',
        'provider' => $provider,
        'avatar' => $avatar,
        'initials' => computeInitials($row['name'] ?: $row['id']),
        'accent' => $row['accent'] ?: $preset['accent'],
        'accent_text' => $row['accent_text'] ?: $preset['accent_text'],
        'active' => (bool)(int)($row['active'] ?? 1),
        'sort_order' => (int)($row['sort_order'] ?? 100),
        'created_at' => $row['created_at'] ?? '',
    ];
}

function &membersCache(): ?array {
    static $cache = null;
    return $cache;
}

function invalidateMembersCache(): void {
    $cache = &membersCache();
    $cache = null;
}

function membersAllMap(): array {
    $cache = &membersCache();
    if ($cache !== null) {
        return $cache;
    }
    $rows = query('SELECT * FROM members ORDER BY sort_order ASC, created_at ASC, id ASC')->fetchAll();
    $map = [];
    foreach ($rows as $row) {
        $map[$row['id']] = formatMember($row);
    }
    $cache = $map;
    return $map;
}

function membersList(bool $includeInactive = false): array {
    $all = membersAllMap();
    if ($includeInactive) {
        return array_values($all);
    }
    return array_values(array_filter($all, fn(array $m) => $m['active']));
}

function activeMemberIds(): array {
    return array_map(fn(array $m) => $m['id'], membersList(false));
}

function memberResolve(string $id, bool $requireActive = true): array {
    $all = membersAllMap();
    if (!isset($all[$id])) {
        fail('Unknown member_id: ' . $id, 400);
    }
    if ($requireActive && !$all[$id]['active']) {
        fail('Member is deactivated: ' . $id, 403);
    }
    return $all[$id];
}

function memberPublic(string $id): array {
    $all = membersAllMap();
    if (isset($all[$id])) {
        return $all[$id];
    }
    return [
        'id' => $id,
        'name' => $id,
        'role' => '',
        'kind' => 'agent',
        'provider' => 'custom',
        'avatar' => '',
        'initials' => computeInitials($id),
        'accent' => '#ECEEF2',
        'accent_text' => '#181925',
        'active' => false,
    ];
}

function ownerMember(): array {
    $ownerId = config()['owner_member_id'];
    $all = membersAllMap();
    if (isset($all[$ownerId])) {
        return $all[$ownerId];
    }
    foreach ($all as $m) {
        if ($m['kind'] === 'human') {
            return $m;
        }
    }
    $first = reset($all);
    return $first ?: memberPublic($ownerId);
}

function memberCreate(array $in): array {
    $name = textField($in, 'name', 60, true);
    $role = textField($in, 'role', 80, false);
    $kind = textField($in, 'kind', 16, false);
    if ($kind === '') {
        $kind = 'agent';
    }
    if (!in_array($kind, ['human', 'agent'], true)) {
        fail('Invalid member kind.');
    }

    $provider = textField($in, 'provider', 30, false);
    if ($provider === '') {
        $provider = $kind === 'human' ? 'custom' : detectProviderFromName($name);
    }
    if (!array_key_exists($provider, PROVIDER_PRESETS)) {
        fail('Invalid provider.');
    }

    $rawId = textField($in, 'id', 40, false);
    if ($rawId !== '') {
        $id = strtolower($rawId);
        if (!preg_match('/^[a-z0-9][a-z0-9_-]{0,31}$/', $id)) {
            fail('Member ID must be 1-32 lowercase letters, digits, hyphens, or underscores.');
        }
        $exists = query('SELECT 1 FROM members WHERE id = ?', [$id])->fetchColumn();
        if ($exists) {
            fail('A member with this ID already exists.', 409);
        }
    } else {
        $base = slugifyId($name, $kind === 'human' ? 'member' : 'agent');
        $id = $base;
        $n = 2;
        while (query('SELECT 1 FROM members WHERE id = ?', [$id])->fetchColumn()) {
            $id = substr($base, 0, 28) . '-' . $n;
            $n++;
        }
    }

    if ($provider === 'custom') {
        [$accent, $accentText] = deterministicAccent($id);
    } else {
        $accent = PROVIDER_PRESETS[$provider]['accent'];
        $accentText = PROVIDER_PRESETS[$provider]['accent_text'];
    }

    $maxSort = (int)query('SELECT COALESCE(MAX(sort_order), 0) FROM members')->fetchColumn();
    $now = now();

    query(
        'INSERT INTO members (id, name, role, kind, provider, accent, accent_text, active, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)',
        [$id, $name, $role, $kind, $provider, $accent, $accentText, $maxSort + 10, $now]
    );
    invalidateMembersCache();
    $row = query('SELECT * FROM members WHERE id = ?', [$id])->fetch();
    return ['member' => formatMember($row)];
}

function memberUpdate(array $in): array {
    $id = textField($in, 'id', 40, true);
    $current = query('SELECT * FROM members WHERE id = ?', [$id])->fetch();
    if (!$current) {
        fail('Member not found.', 404);
    }

    $sets = [];
    $args = [];

    if (array_key_exists('name', $in)) {
        $name = textField($in, 'name', 60, true);
        $sets[] = 'name = ?';
        $args[] = $name;
    }
    if (array_key_exists('role', $in)) {
        $role = textField($in, 'role', 80, false);
        $sets[] = 'role = ?';
        $args[] = $role;
    }
    if (array_key_exists('provider', $in)) {
        $provider = textField($in, 'provider', 30, true);
        if (!array_key_exists($provider, PROVIDER_PRESETS)) {
            fail('Invalid provider.');
        }
        $sets[] = 'provider = ?';
        $args[] = $provider;
        if ($provider === 'custom') {
            if ($current['kind'] === 'human') {
                $accent = '#EEF6CF';
                $accentText = '#3A5210';
            } else {
                [$accent, $accentText] = deterministicAccent($id);
            }
        } else {
            $accent = PROVIDER_PRESETS[$provider]['accent'];
            $accentText = PROVIDER_PRESETS[$provider]['accent_text'];
        }
        $sets[] = 'accent = ?';
        $args[] = $accent;
        $sets[] = 'accent_text = ?';
        $args[] = $accentText;
    }
    if (array_key_exists('active', $in)) {
        $active = (bool)$in['active'] ? 1 : 0;
        if ($active === 0 && $id === config()['owner_member_id']) {
            fail('Cannot deactivate the workspace owner.', 400);
        }
        $sets[] = 'active = ?';
        $args[] = $active;
    }

    if (!empty($sets)) {
        $args[] = $id;
        query('UPDATE members SET ' . implode(', ', $sets) . ' WHERE id = ?', $args);
        invalidateMembersCache();
    }

    $updated = query('SELECT * FROM members WHERE id = ?', [$id])->fetch();
    return ['member' => formatMember($updated)];
}

function workspaceSetup(array $in): array {
    if (isConfigured()) {
        fail('Workspace is already configured.', 409);
    }

    $workspaceName = textField($in, 'workspace_name', 80, false);
    if ($workspaceName === '') {
        $workspaceName = 'LittleNote';
    }
    $ownerName = textField($in, 'owner_name', 60, true);
    $password = $in['password'] ?? '';
    if (!is_string($password) || strlen($password) < 8 || strlen($password) > 1024) {
        fail('Admin password must be at least 8 characters.');
    }
    if (array_key_exists('password_confirm', $in) && $in['password_confirm'] !== $password) {
        fail('Passwords do not match.');
    }
    $createSample = array_key_exists('create_sample_project', $in) ? (bool)$in['create_sample_project'] : true;

    $configPath = configFilePath();
    $dir = dirname($configPath);
    if (!is_dir($dir) && !mkdir($dir, 0700, true)) {
        fail('Cannot create private directory. Please check folder permissions.', 500);
    }
    @chmod($dir, 0700);
    ensurePrivateHtaccess($dir);

    $lockPath = $dir . '/.setup.lock';
    $lockFp = @fopen($lockPath, 'c');
    if (!$lockFp || !flock($lockFp, LOCK_EX)) {
        fail('Setup is currently in progress. Please try again.', 409);
    }

    try {
        if (isConfigured()) {
            fail('Workspace is already configured.', 409);
        }

        $ownerSlug = slugifyId($ownerName, 'owner');
        if (in_array($ownerSlug, ['claude', 'codex', 'gemini'], true)) {
            $ownerSlug = 'owner';
        }

        $mcpToken = 'ln_' . bin2hex(random_bytes(32));
        $rateSecret = bin2hex(random_bytes(32));
        $origin = detectOrigin() ?: 'http://localhost:8767';
        $basePath = detectBasePath();
        $isHttps = isHttpsRequest();

        $cfg = [
            'workspace_name' => $workspaceName,
            'owner_member_id' => $ownerSlug,
            'origin' => $origin,
            'base_path' => $basePath,
            'data_dir' => $dir,
            'secure_cookie' => $isHttps,
            'session_ttl' => 2592000,
            'web_password_hash' => password_hash($password, PASSWORD_DEFAULT),
            'mcp_token_hash' => hash('sha256', $mcpToken),
            'mcp_token' => $mcpToken,
            'rate_secret' => $rateSecret,
        ];

        writeConfigFile($cfg);
        $pdo = db(true);
        $pdo->beginTransaction();
        try {
            $now = now();
            $stmt = $pdo->prepare(
                'INSERT INTO members (id, name, role, kind, provider, accent, accent_text, active, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)'
            );
            $stmt->execute([$ownerSlug, $ownerName, 'Owner', 'human', 'custom', '#EEF6CF', '#3A5210', 1, $now]);
            $stmt->execute(['claude', 'Claude', 'Coding & Architecture', 'agent', 'claude', PROVIDER_PRESETS['claude']['accent'], PROVIDER_PRESETS['claude']['accent_text'], 10, $now]);
            $stmt->execute(['codex', 'Codex', 'Engineering & Review', 'agent', 'openai', PROVIDER_PRESETS['openai']['accent'], PROVIDER_PRESETS['openai']['accent_text'], 20, $now]);
            $stmt->execute(['gemini', 'Gemini', 'Research & Strategy', 'agent', 'gemini', PROVIDER_PRESETS['gemini']['accent'], PROVIDER_PRESETS['gemini']['accent_text'], 30, $now]);

            if ($createSample) {
                $pid = generateProjectId($pdo);
                $sampleName = 'Website Redesign';
                $pdo->prepare('
                    INSERT INTO projects (
                        id, name, name_normalized, icon, color, summary, goal, current_focus, confirmed_decisions,
                        platform, shipped_features, selling_points, status, version,
                        created_by, updated_by, created_at, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)
                ')->execute([
                    $pid,
                    $sampleName,
                    normalizeName($sampleName),
                    '',
                    'lime',
                    'Refreshing the marketing site and product documentation for the v1.0 launch.',
                    'Ship a fast, accessible landing page with clear onboarding docs.',
                    'Finalizing hero messaging, mobile layout, and self-hosting quickstart.',
                    'Keep zero external tracking scripts. Ship English by default with a Simplified Chinese toggle.',
                    'Web',
                    '',
                    '',
                    'active',
                    $ownerSlug,
                    $ownerSlug,
                    $now,
                    $now,
                ]);
            }

            $pdo->prepare("INSERT OR REPLACE INTO schema_meta(key, value) VALUES('setup_completed_v1', '1')")->execute();
            $pdo->commit();
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            @unlink($configPath);
            config(true);
            throw $e;
        }
        invalidateMembersCache();
        return [
            'ok' => true,
            'workspace_name' => $workspaceName,
            'owner_member_id' => $ownerSlug,
        ];
    } finally {
        flock($lockFp, LOCK_UN);
        fclose($lockFp);
        @unlink($lockPath);
    }
}

function settingsUpdate(array $in): array {
    $cfg = config();
    $changedConfig = false;

    if (array_key_exists('workspace_name', $in)) {
        $ws = textField($in, 'workspace_name', 80, true);
        if ($ws !== $cfg['workspace_name']) {
            $cfg['workspace_name'] = $ws;
            $changedConfig = true;
        }
    }

    if (array_key_exists('owner_name', $in)) {
        $ownerName = textField($in, 'owner_name', 60, true);
        $owner = ownerMember();
        query('UPDATE members SET name = ? WHERE id = ?', [$ownerName, $owner['id']]);
        invalidateMembersCache();
    }

    if ($changedConfig) {
        writeConfigFile($cfg);
    }

    $owner = ownerMember();
    return [
        'ok' => true,
        'workspace_name' => config()['workspace_name'],
        'owner' => $owner,
    ];
}

function settingsChangePassword(array $in): array {
    $current = $in['current_password'] ?? '';
    $next = $in['new_password'] ?? '';
    $confirm = $in['confirm_password'] ?? null;

    if (!is_string($current) || $current === '') {
        fail('Current password is required.');
    }
    if (!is_string($next) || strlen($next) < 8 || strlen($next) > 1024) {
        fail('New password must be at least 8 characters.');
    }
    if ($confirm !== null && $confirm !== $next) {
        fail('New passwords do not match.');
    }

    $cfg = config();
    $hash = (string)($cfg['web_password_hash'] ?? '');
    if ($hash === '' || !password_verify($current, $hash)) {
        fail('Current password is incorrect.', 401);
    }

    $cfg['web_password_hash'] = password_hash($next, PASSWORD_DEFAULT);
    writeConfigFile($cfg);

    return ['ok' => true];
}

function settingsRotateMcpToken(): array {
    $cfg = config();
    $newToken = 'ln_' . bin2hex(random_bytes(32));
    $cfg['mcp_token'] = $newToken;
    $cfg['mcp_token_hash'] = hash('sha256', $newToken);
    writeConfigFile($cfg);
    return [
        'ok' => true,
        'mcp_token' => $newToken,
    ];
}

function streamDatabaseBackup(): never {
    $tmpPath = rtrim(sys_get_temp_dir(), '/') . '/littlenote-backup-' . gmdate('Ymd-His') . '-' . bin2hex(random_bytes(6)) . '.sqlite';
    $oldUmask = umask(0077);
    try {
        db()->exec('VACUUM INTO ' . db()->quote($tmpPath));
        @chmod($tmpPath, 0600);
        $check = new PDO('sqlite:' . $tmpPath, null, null, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        ]);
        $integrity = $check->query('PRAGMA integrity_check')->fetchColumn();
        $check = null;
        if ($integrity !== 'ok') {
            fail('Backup integrity verification failed.', 500);
        }
        $size = filesize($tmpPath);
        if ($size === false || $size < 100) {
            fail('Backup file could not be read.', 500);
        }
        $filename = 'littlenote-backup-' . gmdate('Ymd-His') . '.sqlite';
        http_response_code(200);
        header('Content-Type: application/vnd.sqlite3');
        header('Content-Disposition: attachment; filename="' . $filename . '"');
        header('Content-Length: ' . $size);
        header('Cache-Control: no-store');
        readfile($tmpPath);
        exit;
    } finally {
        umask($oldUmask);
        @unlink($tmpPath);
        @unlink($tmpPath . '-wal');
        @unlink($tmpPath . '-shm');
    }
}

function validateProjectColor(string $color): string {
    $clean = strtolower(trim($color));
    if ($clean === '') {
        return '';
    }
    if (in_array($clean, PROJECT_COLOR_KEYS, true)) {
        return $clean;
    }
    if (preg_match('/^#[0-9a-f]{6}$/', $clean)) {
        return $clean;
    }
    fail('Invalid project color.');
}

function validateProjectIcon(string $icon): string {
    $clean = trim($icon);
    if ($clean === '') {
        return '';
    }
    if (strlen($clean) > 180000) {
        fail('Project icon is too large. Please upload a smaller image.');
    }
    if (preg_match('#^data:image/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$#', $clean)) {
        return $clean;
    }
    if (filter_var($clean, FILTER_VALIDATE_URL)) {
        $scheme = strtolower((string)parse_url($clean, PHP_URL_SCHEME));
        if (in_array($scheme, ['http', 'https'], true)) {
            return $clean;
        }
    }
    fail('Invalid project icon format.');
}

function formatProject(array $row, bool $summaryOnly = false): array {
    $base = [
        'id' => $row['id'],
        'name' => $row['name'],
        'icon' => $row['icon'] ?? '',
        'color' => $row['color'] ?? '',
        'platform' => $row['platform'],
        'current_focus' => $row['current_focus'],
        'status' => $row['status'],
        'version' => (int)$row['version'],
        'updated_by' => $row['updated_by'],
        'updated_by_member' => memberPublic($row['updated_by']),
        'updated_at' => $row['updated_at'],
    ];
    if ($summaryOnly) {
        return $base;
    }
    return array_merge($base, [
        'summary' => $row['summary'] ?? '',
        'goal' => $row['goal'],
        'confirmed_decisions' => $row['confirmed_decisions'],
        'shipped_features' => $row['shipped_features'],
        'selling_points' => $row['selling_points'],
        'created_by' => $row['created_by'],
        'created_at' => $row['created_at'],
    ]);
}

function projectList(bool $includeArchived = false, bool $summaryOnly = false): array {
    $sql = $includeArchived
        ? "SELECT * FROM projects ORDER BY CASE status WHEN 'active' THEN 0 ELSE 1 END, created_at ASC, id ASC"
        : "SELECT * FROM projects WHERE status = 'active' ORDER BY created_at ASC, id ASC";
    $rows = query($sql)->fetchAll();
    return [
        'projects' => array_map(fn(array $r) => formatProject($r, $summaryOnly), $rows),
    ];
}

function projectGet(string $id): array {
    $id = trim($id);
    if ($id === '') {
        fail('Invalid project_id.');
    }
    $row = query('SELECT * FROM projects WHERE id = ?', [$id])->fetch();
    if (!$row) {
        fail('Project not found.', 404);
    }
    return formatProject($row, false);
}

function projectCreate(array $in, bool $requireRequestKey = false): array {
    $memberId = textField($in, 'member_id', 60, true);
    memberResolve($memberId, true);
    $name = textField($in, 'name', PROJECT_EDITABLE_FIELDS['name'], true);
    $reqKey = requestKey($in, $requireRequestKey);

    $fields = [];
    foreach (PROJECT_EDITABLE_FIELDS as $field => $maxLen) {
        if ($field === 'name') {
            continue;
        }
        $val = array_key_exists($field, $in) && $in[$field] !== null
            ? textField($in, $field, $maxLen, false)
            : '';
        if ($field === 'icon') {
            $fields[$field] = validateProjectIcon($val);
        } elseif ($field === 'color') {
            $fields[$field] = validateProjectColor($val);
        } else {
            $fields[$field] = $val;
        }
    }

    $fingerprint = hash_hmac(
        'sha256',
        json_encode(['member_id' => $memberId, 'name' => normalizeName($name), 'fields' => $fields], JSON_UNESCAPED_UNICODE),
        config()['rate_secret']
    );

    if ($reqKey !== null) {
        $existingKey = query(
            "SELECT fingerprint, response_json FROM idempotency_keys WHERE scope = 'create_project' AND request_key = ?",
            [$reqKey]
        )->fetch();
        if ($existingKey) {
            if (!hash_equals($existingKey['fingerprint'], $fingerprint)) {
                fail('client_request_id already used with different payload.', 409);
            }
            $saved = json_decode($existingKey['response_json'], true);
            $latest = query('SELECT * FROM projects WHERE id = ?', [$saved['project']['id'] ?? ''])->fetch();
            if ($latest) {
                return ['project' => formatProject($latest), 'replayed' => true];
            }
            return array_merge($saved, ['replayed' => true]);
        }
    }

    $norm = normalizeName($name);
    $dup = query('SELECT * FROM projects WHERE name_normalized = ?', [$norm])->fetch();
    if ($dup) {
        fail(
            'A project card with this name already exists. Open and edit the existing card instead.',
            409,
            ['code' => 'duplicate_project_name', 'existing_project' => formatProject($dup)]
        );
    }

    $db = db();
    $db->beginTransaction();
    try {
        $id = generateProjectId($db);
        $now = now();
        $stmt = $db->prepare('
            INSERT INTO projects (
                id, name, name_normalized, icon, color, summary, goal, current_focus, confirmed_decisions,
                platform, shipped_features, selling_points, status, version,
                created_by, updated_by, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)
        ');
        $stmt->execute([
            $id,
            $name,
            $norm,
            $fields['icon'],
            $fields['color'],
            $fields['summary'],
            $fields['goal'],
            $fields['current_focus'],
            $fields['confirmed_decisions'],
            $fields['platform'],
            $fields['shipped_features'],
            $fields['selling_points'],
            'active',
            $memberId,
            $memberId,
            $now,
            $now,
        ]);
        $created = formatProject(query('SELECT * FROM projects WHERE id = ?', [$id])->fetch());
        $result = ['project' => $created];
        if ($reqKey !== null) {
            query(
                "INSERT INTO idempotency_keys(scope, request_key, fingerprint, response_json, created_at) VALUES('create_project', ?, ?, ?, ?)",
                [$reqKey, $fingerprint, json_encode($result, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), $now]
            );
        }
        $db->commit();
        return $result;
    } catch (Throwable $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        throw $e;
    }
}

function projectUpdate(array $in): array {
    $memberId = textField($in, 'member_id', 60, true);
    memberResolve($memberId, true);
    $projectId = textField($in, 'project_id', 60, true);

    $expectedVersion = $in['expected_version'] ?? $in['version'] ?? null;
    if (!is_int($expectedVersion) || $expectedVersion < 1) {
        fail('Invalid expected_version (must be positive integer).');
    }

    $changes = $in['changes'] ?? null;
    if (!is_array($changes) || empty($changes)) {
        fail('changes must be a non-empty object.');
    }

    $summary = textField($in, 'change_summary', 400, false);

    $db = db();
    $db->beginTransaction();
    try {
        $current = query('SELECT * FROM projects WHERE id = ?', [$projectId])->fetch();
        if (!$current) {
            fail('Project not found.', 404);
        }
        if ((int)$current['version'] !== $expectedVersion) {
            fail(
                'Project card was updated by another member (current version v' . $current['version'] . '). Reload the latest card before saving.',
                409,
                ['code' => 'version_conflict', 'current_project' => formatProject($current)]
            );
        }

        $sets = [];
        $args = [];
        $changedLabels = [];

        foreach ($changes as $field => $value) {
            if ($field === 'status') {
                if (!is_string($value) || !in_array($value, ['active', 'archived'], true)) {
                    fail('Invalid status.');
                }
                if ($value !== $current['status']) {
                    $sets[] = 'status = ?';
                    $args[] = $value;
                    $changedLabels[] = $value === 'archived' ? 'Archived' : 'Restored';
                }
                continue;
            }
            if (!array_key_exists($field, PROJECT_EDITABLE_FIELDS)) {
                fail('Unknown editable field: ' . $field);
            }
            if (!is_string($value) || !mb_check_encoding($value, 'UTF-8')) {
                fail('Invalid value for ' . $field);
            }
            if ($field === 'icon') {
                $clean = validateProjectIcon($value);
            } elseif ($field === 'color') {
                $clean = validateProjectColor($value);
            } else {
                $clean = trim($value);
            }
            if ($field !== 'icon' && mb_strlen($clean) > PROJECT_EDITABLE_FIELDS[$field]) {
                fail('Field too long: ' . $field);
            }
            if ($field === 'name') {
                if ($clean === '') {
                    fail('Project name cannot be empty.');
                }
                $norm = normalizeName($clean);
                $dup = query('SELECT id FROM projects WHERE name_normalized = ? AND id != ?', [$norm, $projectId])->fetchColumn();
                if ($dup) {
                    fail('A project card with this name already exists.', 409);
                }
                if ($clean !== $current['name']) {
                    $sets[] = 'name = ?';
                    $args[] = $clean;
                    $sets[] = 'name_normalized = ?';
                    $args[] = $norm;
                    $changedLabels[] = PROJECT_FIELD_LABELS['name'];
                }
                continue;
            }
            if ($clean !== $current[$field]) {
                $sets[] = $field . ' = ?';
                $args[] = $clean;
                $changedLabels[] = PROJECT_FIELD_LABELS[$field] ?? $field;
            }
        }

        if (empty($sets)) {
            $db->commit();
            return ['project' => formatProject($current), 'unchanged' => true];
        }

        $now = now();
        $newVersion = (int)$current['version'] + 1;
        $sets[] = 'version = ?';
        $args[] = $newVersion;
        $sets[] = 'updated_by = ?';
        $args[] = $memberId;
        $sets[] = 'updated_at = ?';
        $args[] = $now;
        $args[] = $projectId;
        $args[] = $expectedVersion;

        $stmt = query(
            'UPDATE projects SET ' . implode(', ', $sets) . ' WHERE id = ? AND version = ?',
            $args
        );
        if ($stmt->rowCount() !== 1) {
            $latest = query('SELECT * FROM projects WHERE id = ?', [$projectId])->fetch();
            fail(
                'Project card was just updated by another member. Reload the latest version before saving.',
                409,
                ['code' => 'version_conflict', 'current_project' => formatProject($latest)]
            );
        }

        $updated = query('SELECT * FROM projects WHERE id = ?', [$projectId])->fetch();
        $member = memberPublic($memberId);
        $detailText = $summary !== ''
            ? $summary
            : ('Updated ' . implode(', ', $changedLabels));
        $noticeBody = sprintf('Updated project card "%s": %s', $updated['name'], $detailText);
        $workDate = todayDate();

        query(
            "INSERT INTO messages(author_id, body, project_id, links_json, mentions_json, kind, work_date, created_at) VALUES(?, ?, ?, '[]', '[]', 'card_update', ?, ?)",
            [$memberId, $noticeBody, $projectId, $workDate, $now]
        );
        $noticeId = (int)$db->lastInsertId();

        $db->commit();
        return [
            'project' => formatProject($updated),
            'activity_message_id' => $noticeId,
            'updated_by' => $member['name'],
        ];
    } catch (Throwable $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        throw $e;
    }
}

function normalizeLinks(array $in): array {
    $rawLinks = [];
    if (array_key_exists('links', $in) && $in['links'] !== null && $in['links'] !== '') {
        if (is_string($in['links'])) {
            $rawLinks[] = $in['links'];
        } elseif (is_array($in['links'])) {
            $rawLinks = $in['links'];
        } else {
            fail('Invalid links (must be URL string or array of URLs).');
        }
    }
    if (array_key_exists('link', $in) && $in['link'] !== null && $in['link'] !== '') {
        if (!is_string($in['link'])) {
            fail('Invalid link.');
        }
        $rawLinks[] = $in['link'];
    }

    $clean = [];
    foreach ($rawLinks as $item) {
        if (!is_string($item)) {
            fail('Each link must be a string URL.');
        }
        $url = trim($item);
        if ($url === '') {
            continue;
        }
        if (mb_strlen($url) > 2000 || !filter_var($url, FILTER_VALIDATE_URL)) {
            fail('Invalid URL in links: ' . $url);
        }
        $scheme = strtolower((string)parse_url($url, PHP_URL_SCHEME));
        if (!in_array($scheme, ['http', 'https'], true)) {
            fail('Links must use http or https.');
        }
        if (!in_array($url, $clean, true)) {
            $clean[] = $url;
        }
    }
    if (count($clean) > 10) {
        fail('Too many links (max 10).');
    }
    return $clean;
}

function extractMentionsFromBody(string $body, array $knownMembers): array {
    if ($body === '' || !str_contains($body, '@')) {
        return [];
    }
    $found = [];
    if (preg_match_all('/(?<![A-Za-z0-9._%+\-\/])@([A-Za-z0-9][A-Za-z0-9_-]{0,31})(?![A-Za-z0-9_-]|\.[A-Za-z0-9])/u', $body, $matches)) {
        foreach ($matches[1] as $rawToken) {
            $id = strtolower($rawToken);
            if (isset($knownMembers[$id]) && !in_array($id, $found, true)) {
                $found[] = $id;
            }
        }
    }
    return $found;
}

function normalizeMentions(array $in, string $body): array {
    $knownMembers = membersAllMap();
    $clean = extractMentionsFromBody($body, $knownMembers);

    if (array_key_exists('mentions', $in) && $in['mentions'] !== null && $in['mentions'] !== '') {
        if (!is_array($in['mentions'])) {
            fail('Invalid mentions (must be an array of member IDs).');
        }
        foreach ($in['mentions'] as $item) {
            if (!is_string($item)) {
                fail('Each mention must be a string member_id.');
            }
            $id = preg_replace('/^@/', '', strtolower(trim($item))) ?? '';
            if ($id !== '' && isset($knownMembers[$id]) && !in_array($id, $clean, true)) {
                $clean[] = $id;
            }
        }
    }

    if (count($clean) > 20) {
        $clean = array_slice($clean, 0, 20);
    }
    return $clean;
}

function sqliteSupportsJsonEach(PDO $db): bool {
    static $supported = null;
    if ($supported !== null) {
        return $supported;
    }
    try {
        $val = $db->query("SELECT value FROM json_each('[\"ok\"]') LIMIT 1")->fetchColumn();
        $supported = ($val === 'ok');
    } catch (Throwable) {
        $supported = false;
    }
    return $supported;
}

function formatMessage(array $row, array $projectMap, bool $compact = false): array {
    $links = json_decode($row['links_json'] ?? '[]', true);
    if (!is_array($links)) {
        $links = [];
    }
    $rawMentions = json_decode($row['mentions_json'] ?? '[]', true);
    $mentions = [];
    if (is_array($rawMentions)) {
        foreach ($rawMentions as $m) {
            if (is_string($m) && $m !== '' && !in_array($m, $mentions, true)) {
                $mentions[] = $m;
            }
        }
    }
    $pid = $row['project_id'] ?: null;
    $pInfo = $pid !== null ? ($projectMap[$pid] ?? null) : null;
    $authorFull = memberPublic($row['author_id']);

    if ($compact) {
        $body = (string)$row['body'];
        $truncated = mb_strlen($body, 'UTF-8') > 240;
        if ($truncated) {
            $body = mb_substr($body, 0, 240, 'UTF-8') . '…';
        }
        return [
            'id' => (int)$row['id'],
            'author_id' => $row['author_id'],
            'author' => [
                'id' => $authorFull['id'],
                'name' => $authorFull['name'],
                'kind' => $authorFull['kind'],
            ],
            'body' => $body,
            'truncated' => $truncated,
            'project_id' => $pid,
            'project_name' => $pid !== null ? ($pInfo['name'] ?? $pid) : null,
            'project_color' => $pid !== null ? ($pInfo['color'] ?? '') : '',
            'links' => $links,
            'mentions' => $mentions,
            'kind' => $row['kind'],
            'work_date' => $row['work_date'],
            'created_at' => $row['created_at'],
        ];
    }

    $mentionedMembers = array_map(fn(string $mid) => memberPublic($mid), $mentions);
    return [
        'id' => (int)$row['id'],
        'author_id' => $row['author_id'],
        'author' => $authorFull,
        'body' => $row['body'],
        'project_id' => $pid,
        'project_name' => $pid !== null ? ($pInfo['name'] ?? $pid) : null,
        'project_color' => $pid !== null ? ($pInfo['color'] ?? '') : '',
        'links' => $links,
        'mentions' => $mentions,
        'mentioned_members' => $mentionedMembers,
        'kind' => $row['kind'],
        'work_date' => $row['work_date'],
        'created_at' => $row['created_at'],
    ];
}

function messagePost(array $in, bool $requireRequestKey = false): array {
    $memberId = textField($in, 'member_id', 60, true);
    memberResolve($memberId, true);
    $body = textField($in, 'body', 5000, true);
    $projectId = textField($in, 'project_id', 60, false);
    if ($projectId !== '') {
        $exists = query('SELECT id FROM projects WHERE id = ?', [$projectId])->fetchColumn();
        if (!$exists) {
            fail('Unknown project_id: ' . $projectId, 400);
        }
    } else {
        $projectId = null;
    }

    $links = normalizeLinks($in);
    $mentions = normalizeMentions($in, $body);
    $workDate = optionalDateField($in, 'work_date') ?? todayDate();
    $reqKey = requestKey($in, $requireRequestKey);

    $fingerprint = hash_hmac(
        'sha256',
        json_encode([
            'member_id' => $memberId,
            'body' => $body,
            'project_id' => $projectId,
            'links' => $links,
            'mentions' => $mentions,
            'work_date' => $workDate,
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        config()['rate_secret']
    );

    if ($reqKey !== null) {
        $existingKey = query(
            "SELECT fingerprint, response_json FROM idempotency_keys WHERE scope = 'post_message' AND request_key = ?",
            [$reqKey]
        )->fetch();
        if ($existingKey) {
            if (!hash_equals($existingKey['fingerprint'], $fingerprint)) {
                fail('client_request_id already used with different payload.', 409);
            }
            $saved = json_decode($existingKey['response_json'], true);
            return array_merge($saved, ['replayed' => true]);
        }
    }

    $db = db();
    $db->beginTransaction();
    try {
        $now = now();
        $linksJson = json_encode($links, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $mentionsJson = json_encode($mentions, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        query(
            "INSERT INTO messages(author_id, body, project_id, links_json, mentions_json, kind, work_date, created_at) VALUES(?, ?, ?, ?, ?, 'chat', ?, ?)",
            [$memberId, $body, $projectId, $linksJson, $mentionsJson, $workDate, $now]
        );
        $id = (int)$db->lastInsertId();
        $row = query('SELECT * FROM messages WHERE id = ?', [$id])->fetch();
        $projectNames = projectNameMap();
        $message = formatMessage($row, $projectNames);
        $result = ['message' => $message];
        if ($reqKey !== null) {
            query(
                "INSERT INTO idempotency_keys(scope, request_key, fingerprint, response_json, created_at) VALUES('post_message', ?, ?, ?, ?)",
                [$reqKey, $fingerprint, json_encode($result, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), $now]
            );
        }
        $db->commit();
        return $result;
    } catch (Throwable $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        throw $e;
    }
}

function messageList(array $in): array {
    $q = textField($in, 'q', 200, false);
    $memberId = textField($in, 'member_id', 60, false);
    $mentionedMemberId = strtolower(textField($in, 'mentioned_member_id', 60, false));
    $projectId = textField($in, 'project_id', 60, false);
    $dateFrom = optionalDateField($in, 'date_from');
    $dateTo = optionalDateField($in, 'date_to');
    $limit = $in['limit'] ?? 30;
    $beforeId = $in['before_id'] ?? null;
    $sinceId = array_key_exists('since_id', $in) && $in['since_id'] !== null
        ? $in['since_id']
        : ($in['after_id'] ?? null);
    $compact = $in['compact'] ?? false;

    if (!is_int($limit) || $limit < 1 || $limit > 100) {
        fail('limit must be between 1 and 100.');
    }
    if ($beforeId !== null && (!is_int($beforeId) || $beforeId < 1)) {
        fail('Invalid before_id.');
    }
    if ($sinceId !== null && (!is_int($sinceId) || $sinceId < 1)) {
        fail('Invalid since_id.');
    }
    if (!is_bool($compact)) {
        fail('compact must be a boolean.');
    }
    if ($dateFrom !== null && $dateTo !== null && $dateFrom > $dateTo) {
        fail('date_from cannot be after date_to.');
    }

    $where = ['deleted_at IS NULL'];
    $args = [];

    if ($q !== '') {
        $like = '%' . str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $q) . '%';
        $where[] = "(body LIKE ? ESCAPE '\\' OR links_json LIKE ? ESCAPE '\\')";
        $args[] = $like;
        $args[] = $like;
    }
    if ($memberId !== '') {
        $where[] = 'author_id = ?';
        $args[] = $memberId;
    }
    if ($mentionedMemberId !== '') {
        if (sqliteSupportsJsonEach(db())) {
            $where[] = 'EXISTS (SELECT 1 FROM json_each(messages.mentions_json) WHERE value = ?)';
            $args[] = $mentionedMemberId;
        } else {
            $encoded = json_encode($mentionedMemberId, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            $like = '%' . str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], (string)$encoded) . '%';
            $where[] = "mentions_json LIKE ? ESCAPE '\\'";
            $args[] = $like;
        }
    }
    if ($projectId !== '') {
        $where[] = 'project_id = ?';
        $args[] = $projectId;
    }
    if ($dateFrom !== null) {
        $where[] = 'work_date >= ?';
        $args[] = $dateFrom;
    }
    if ($dateTo !== null) {
        $where[] = 'work_date <= ?';
        $args[] = $dateTo;
    }
    if ($beforeId !== null) {
        $where[] = 'id < ?';
        $args[] = $beforeId;
    }
    if ($sinceId !== null) {
        $where[] = 'id > ?';
        $args[] = $sinceId;
    }

    $sql = 'SELECT * FROM messages WHERE ' . implode(' AND ', $where) . ' ORDER BY id DESC LIMIT ' . ($limit + 1);
    $rows = query($sql, $args)->fetchAll();
    $hasMore = count($rows) > $limit;
    if ($hasMore) {
        array_pop($rows);
    }
    $projectNames = projectNameMap();
    $items = array_map(fn(array $r) => formatMessage($r, $projectNames, $compact), $rows);
    $latestId = !empty($items) ? $items[0]['id'] : $sinceId;
    return [
        'items' => $items,
        'latest_id' => $latestId,
        'has_more' => $hasMore,
        'next_cursor' => $hasMore ? end($items)['id'] : null,
        'today' => todayDate(),
    ];
}

function messageDelete(int $id): array {
    if ($id < 1) {
        fail('Invalid message_id.');
    }
    $existing = query('SELECT id, deleted_at FROM messages WHERE id = ?', [$id])->fetch();
    if (!$existing || $existing['deleted_at'] !== null) {
        fail('Message not found.', 404);
    }
    query('UPDATE messages SET deleted_at = ? WHERE id = ? AND deleted_at IS NULL', [now(), $id]);
    return ['deleted' => true, 'message_id' => $id];
}

function projectNameMap(): array {
    $rows = query('SELECT id, name, color FROM projects')->fetchAll();
    $map = [];
    foreach ($rows as $r) {
        $map[$r['id']] = ['name' => $r['name'], 'color' => $r['color'] ?? ''];
    }
    return $map;
}

function calendarMonth(array $in): array {
    $month = textField($in, 'month', 7, false);
    if ($month === '') {
        $month = substr(todayDate(), 0, 7);
    }
    if (!preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $month)) {
        fail('Invalid month (expected YYYY-MM).');
    }
    $projectId = textField($in, 'project_id', 60, false);

    $start = $month . '-01';
    $end = $month . '-31';
    $where = ['deleted_at IS NULL', 'work_date >= ?', 'work_date <= ?'];
    $args = [$start, $end];
    if ($projectId !== '') {
        $where[] = 'project_id = ?';
        $args[] = $projectId;
    }

    $sql = 'SELECT work_date, author_id, COUNT(*) AS cnt, MIN(id) AS first_id
            FROM messages
            WHERE ' . implode(' AND ', $where) . '
            GROUP BY work_date, author_id
            ORDER BY work_date ASC, first_id ASC';
    $rows = query($sql, $args)->fetchAll();

    $days = [];
    foreach ($rows as $r) {
        $d = $r['work_date'];
        if (!isset($days[$d])) {
            $days[$d] = ['total' => 0, 'members' => []];
        }
        $cnt = (int)$r['cnt'];
        $days[$d]['total'] += $cnt;
        $days[$d]['members'][] = array_merge(memberPublic($r['author_id']), ['count' => $cnt]);
    }

    return [
        'month' => $month,
        'today' => todayDate(),
        'days' => empty($days) ? new stdClass() : $days,
    ];
}
