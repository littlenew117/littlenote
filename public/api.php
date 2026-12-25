<?php
declare(strict_types=1);

require __DIR__ . '/../src/bootstrap.php';
headersSecure();

try {
    checkOrigin();
    $action = (string)($_GET['action'] ?? '');
    $method = (string)($_SERVER['REQUEST_METHOD'] ?? 'GET');
    sessionStart();

    if ($action === 'session' && $method === 'GET') {
        $configured = isConfigured();
        if (!$configured) {
            jsonResponse([
                'configured' => false,
                'authenticated' => false,
                'csrf' => $_SESSION['csrf'],
                'today' => todayDate(),
                'detected_origin' => liveOrigin(),
                'detected_base_path' => liveBasePath(),
            ]);
        }

        $authed = isWebAuthenticated();
        $c = config();
        $payload = [
            'configured' => true,
            'authenticated' => $authed,
            'csrf' => $_SESSION['csrf'],
            'today' => todayDate(),
            'workspace_name' => $c['workspace_name'],
        ];
        if ($authed) {
            $owner = ownerMember();
            $baseUrl = liveBaseUrl();
            $payload['owner'] = $owner;
            $payload['default_member_id'] = $owner['id'];
            $payload['members'] = membersList(true);
            $payload['mcp_url'] = $baseUrl . '/mcp.php';
            $payload['board_url'] = $baseUrl . '/';
            $payload['mcp_token'] = (string)($c['mcp_token'] ?? '');
        }
        jsonResponse($payload);
    }

    if ($method !== 'POST') {
        fail('Method not allowed.', 405);
    }

    csrf();
    $in = input();

    if ($action === 'setup') {
        $setupResult = workspaceSetup($in);
        // Move session from temporary pre-setup store into private/
        $_SESSION = [];
        session_destroy();
        sessionStart(true);
        session_regenerate_id(true);
        $ttl = (int)config()['session_ttl'];
        $_SESSION['auth'] = true;
        $_SESSION['expires'] = time() + $ttl;
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
        jsonResponse(array_merge($setupResult, [
            'authenticated' => true,
            'csrf' => $_SESSION['csrf'],
        ]));
    }

    if (!isConfigured()) {
        fail('Workspace setup is required first.', 412);
    }

    if ($action === 'login') {
        rate('login:' . ipKey(), 15, 900);
        $password = $in['password'] ?? '';
        if (!is_string($password) || $password === '' || strlen($password) > 1024) {
            fail('Password is required.', 400);
        }
        $hash = (string)(config()['web_password_hash'] ?? '');
        if ($hash === '' || !password_verify($password, $hash)) {
            fail('Incorrect password. Please try again.', 401);
        }
        $ttl = (int)config()['session_ttl'];
        session_regenerate_id(true);
        $_SESSION['auth'] = true;
        $_SESSION['expires'] = time() + $ttl;
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
        jsonResponse(['csrf' => $_SESSION['csrf'], 'authenticated' => true]);
    }

    requireWebAuth();

    if ($action === 'logout') {
        $_SESSION = [];
        session_destroy();
        setcookie(session_name(), '', [
            'expires' => 1,
            'path' => cookiePath(),
            'secure' => isHttpsRequest() || !empty(config()['secure_cookie']),
            'httponly' => true,
            'samesite' => 'Strict',
        ]);
        jsonResponse(['ok' => true]);
    }

    if ($action === 'password_change') {
        $res = settingsChangePassword($in);
        session_regenerate_id(true);
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
        jsonResponse(array_merge($res, ['csrf' => $_SESSION['csrf']]));
    }

    session_write_close();

    if ($action === 'backup_download') {
        streamDatabaseBackup();
    }

    $result = match ($action) {
        'board' => [
            'projects' => projectList(true, false)['projects'],
            'messages' => messageList($in),
        ],
        'projects' => projectList((bool)($in['include_archived'] ?? true), false),
        'project_get' => ['project' => projectGet(textField($in, 'project_id', 60, true))],
        'project_create' => projectCreate($in, false),
        'project_update' => projectUpdate($in),
        'messages' => messageList($in),
        'message_post' => messagePost($in, false),
        'message_delete' => messageDelete(is_int($in['message_id'] ?? null) ? $in['message_id'] : 0),
        'calendar' => calendarMonth($in),
        'members' => ['members' => membersList(true)],
        'member_create' => memberCreate($in),
        'member_update' => memberUpdate($in),
        'settings_update' => settingsUpdate($in),
        'token_rotate' => settingsRotateMcpToken(),
        default => throw new HttpError('Unknown action.', 404),
    };

    jsonResponse($result);
} catch (HttpError $e) {
    $status = $e->getCode() ?: 400;
    if ($status === 429) {
        header('Retry-After: 600');
    }
    $body = ['error' => $e->getMessage()];
    if ($e->details !== null) {
        $body = array_merge($body, $e->details);
    }
    jsonResponse($body, $status);
} catch (Throwable $e) {
    error_log('LittleNote API error: ' . get_class($e) . ': ' . $e->getMessage());
    jsonResponse(['error' => 'The server could not complete your request. Please try again.'], 500);
}
