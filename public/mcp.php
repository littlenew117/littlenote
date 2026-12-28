<?php
declare(strict_types=1);

require __DIR__ . '/../src/bootstrap.php';
headersSecure();

$id = null;

function rpcError(int $code, string $message, mixed $id, int $http = 200): never {
    jsonResponse(['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => $code, 'message' => $message]], $http);
}

try {
    if (!isConfigured()) {
        fail('Workspace setup has not been completed yet.', 503);
    }

    checkOrigin();
    $auth = (string)($_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
    $hash = (string)(config()['mcp_token_hash'] ?? '');
    if ($hash === '' || !str_starts_with($auth, 'Bearer ') || !hash_equals($hash, hash('sha256', substr($auth, 7)))) {
        header('WWW-Authenticate: Bearer');
        fail('Authentication required.', 401);
    }
    rate('mcp:' . ipKey(), 180, 60);

    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        header('Allow: POST');
        fail('No server event stream is available.', 405);
    }

    $version = (string)($_SERVER['HTTP_MCP_PROTOCOL_VERSION'] ?? '2025-03-26');
    $versions = ['2025-03-26', '2025-06-18', '2025-11-25'];
    if (!in_array($version, $versions, true)) {
        fail('Unsupported MCP protocol version.');
    }

    $accept = (string)($_SERVER['HTTP_ACCEPT'] ?? '');
    if (!str_contains($accept, 'application/json') || !str_contains($accept, 'text/event-stream')) {
        fail('Accept must include application/json and text/event-stream.', 406);
    }

    $r = input();
    $id = $r['id'] ?? null;
    if (($r['jsonrpc'] ?? '') !== '2.0' || !is_string($r['method'] ?? null) || ($id !== null && !is_string($id) && !is_int($id))) {
        rpcError(-32600, 'Invalid request.', $id, 400);
    }
    if (!array_key_exists('id', $r)) {
        http_response_code(202);
        exit;
    }

    $p = $r['params'] ?? [];
    if (!is_array($p)) {
        rpcError(-32602, 'Invalid parameters.', $id);
    }

    if ($r['method'] === 'initialize') {
        $v = in_array($p['protocolVersion'] ?? '', $versions, true) ? $p['protocolVersion'] : '2025-11-25';
        $wsName = config()['workspace_name'];
        $result = [
            'protocolVersion' => $v,
            'capabilities' => ['tools' => ['listChanged' => true]],
            'serverInfo' => ['name' => 'littlenote', 'version' => '1.0.0'],
            'instructions' => $wsName . ' is a shared team workspace for humans and AI agents. Read project cards with get_projects before starting work on a project, and check list_messages with mentioned_member_id for handoffs or mentions. Update project cards only for confirmed long-term decisions using expected_version to avoid overwriting concurrent edits. Post work updates to the shared feed with post_message (tagging teammates via @member_id in body or mentions) and reuse client_request_id on retries.',
        ];
    } elseif ($r['method'] === 'ping') {
        $result = new stdClass();
    } elseif ($r['method'] === 'tools/list') {
        $result = ['tools' => mcpTools()];
    } elseif ($r['method'] === 'tools/call') {
        $a = $p['arguments'] ?? [];
        if (!is_array($a)) {
            rpcError(-32602, 'Invalid tool arguments.', $id);
        }
        try {
            $value = match ($p['name'] ?? '') {
                'get_projects' => mcpGetProjects($a),
                'create_project' => projectCreate($a, true),
                'update_project' => projectUpdate($a),
                'list_messages' => messageList($a),
                'post_message' => messagePost($a, true),
                default => throw new HttpError('Unknown tool.', 400),
            };
            $result = [
                'content' => [['type' => 'text', 'text' => json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]],
                'isError' => false,
            ];
        } catch (HttpError $e) {
            $errPayload = ['error' => $e->getMessage()];
            if ($e->details !== null) {
                $errPayload = array_merge($errPayload, $e->details);
            }
            $result = [
                'content' => [['type' => 'text', 'text' => json_encode($errPayload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]],
                'isError' => true,
            ];
        }
    } else {
        rpcError(-32601, 'Method not found.', $id);
    }

    jsonResponse(['jsonrpc' => '2.0', 'id' => $id, 'result' => $result]);
} catch (HttpError $e) {
    rpcError(-32000, $e->getMessage(), $id, $e->getCode() ?: 400);
} catch (Throwable $e) {
    error_log('LittleNote MCP error: ' . get_class($e) . ': ' . $e->getMessage());
    rpcError(-32603, 'Internal error.', $id, 500);
}

function mcpGetProjects(array $in): array {
    $pid = textField($in, 'project_id', 60, false);
    if ($pid !== '') {
        return ['project' => projectGet($pid)];
    }
    $includeArchived = (bool)($in['include_archived'] ?? false);
    return projectList($includeArchived, true);
}

function mcpTools(): array {
    $memberIds = activeMemberIds();
    $str = ['type' => 'string'];
    $memberSchema = ['type' => 'string', 'enum' => $memberIds, 'description' => 'Your fixed LittleNote member ID.'];

    $specs = [
        [
            'get_projects',
            'Read project cards. Omit project_id to list projects with current focus; pass project_id to get the full card, version, and updated_at.',
            [
                'project_id' => ['type' => 'string', 'description' => 'Optional project ID for full details.'],
                'include_archived' => ['type' => 'boolean', 'description' => 'Include archived cards when listing. Defaults to false.'],
            ],
            [],
            true,
            true,
        ],
        [
            'create_project',
            'Create a new project card. Returns stable project ID and initial version. Reusing client_request_id on retry returns the original card. Duplicate names return conflict with the existing card.',
            [
                'member_id' => $memberSchema,
                'name' => ['type' => 'string', 'description' => 'Project name (required).'],
                'client_request_id' => ['type' => 'string', 'description' => 'Unique idempotency key (8-120 ASCII chars). Reuse on retry.'],
                'icon' => ['type' => 'string', 'description' => 'Optional project icon image URL or base64 data URI.'],
                'color' => ['type' => 'string', 'description' => 'Optional project tag color preset (lime, blue, purple, coral, pink, mint, amber, slate) or #rrggbb hex.'],
                'summary' => ['type' => 'string', 'description' => 'Project introduction / overview.'],
                'goal' => ['type' => 'string', 'description' => 'Project goal / target outcome.'],
                'current_focus' => $str,
                'confirmed_decisions' => $str,
                'platform' => $str,
                'shipped_features' => $str,
                'selling_points' => $str,
            ],
            ['member_id', 'name', 'client_request_id'],
            false,
            true,
        ],
        [
            'update_project',
            'Update specific fields of a project card using optimistic locking (expected_version). Writes a short activity record to the shared feed on success. Returns conflict and current card if updated concurrently.',
            [
                'member_id' => $memberSchema,
                'project_id' => ['type' => 'string', 'description' => 'Target project ID.'],
                'expected_version' => ['type' => 'integer', 'minimum' => 1, 'description' => 'Version number read before editing.'],
                'changes' => [
                    'type' => 'object',
                    'description' => 'Only include fields to change.',
                    'properties' => [
                        'name' => $str,
                        'icon' => $str,
                        'color' => $str,
                        'summary' => $str,
                        'goal' => $str,
                        'current_focus' => $str,
                        'confirmed_decisions' => $str,
                        'platform' => $str,
                        'shipped_features' => $str,
                        'selling_points' => $str,
                    ],
                    'additionalProperties' => false,
                ],
                'change_summary' => ['type' => 'string', 'description' => 'Short summary of what changed, posted to the shared feed.'],
            ],
            ['member_id', 'project_id', 'expected_version', 'changes'],
            false,
            false,
        ],
        [
            'list_messages',
            'Query shared team feed messages with optional keyword, author member, mentioned member, project, work_date range, incremental since_id polling, compact mode, and cursor pagination.',
            [
                'q' => ['type' => 'string', 'description' => 'Keyword search in message body or links.'],
                'member_id' => ['type' => 'string', 'description' => 'Filter by author member ID.'],
                'mentioned_member_id' => ['type' => 'string', 'description' => 'Filter for messages mentioning a specific member ID (e.g. your own member_id to check handoffs).'],
                'project_id' => ['type' => 'string', 'description' => 'Filter by project ID.'],
                'date_from' => ['type' => 'string', 'description' => 'Start work_date (YYYY-MM-DD, inclusive).'],
                'date_to' => ['type' => 'string', 'description' => 'End work_date (YYYY-MM-DD, inclusive).'],
                'before_id' => ['type' => 'integer', 'minimum' => 1, 'description' => 'Cursor for loading older messages.'],
                'since_id' => ['type' => 'integer', 'minimum' => 1, 'description' => 'Only return messages with id greater than this cursor (for lightweight incremental polling). Use `latest_id` from the previous response.'],
                'compact' => ['type' => 'boolean', 'default' => false, 'description' => 'Return a lightweight list (body truncated to 240 chars with `truncated` flag, minimal author metadata) to keep payloads small and fast.'],
                'limit' => ['type' => 'integer', 'minimum' => 1, 'maximum' => 100, 'description' => 'Page size (default 30, max 100).'],
            ],
            [],
            true,
            true,
        ],
        [
            'post_message',
            'Post a message to the shared team feed. @member_id tokens in body are parsed automatically into mentions, and you can also pass an explicit mentions array. Reuse client_request_id when retrying after timeout to prevent duplicates.',
            [
                'member_id' => $memberSchema,
                'body' => ['type' => 'string', 'description' => 'Message content. @member_id tokens in body are automatically parsed as mentions.'],
                'client_request_id' => ['type' => 'string', 'description' => 'Unique idempotency key (8-120 ASCII chars). Reuse on retry.'],
                'project_id' => ['type' => 'string', 'description' => 'Optional related project ID.'],
                'mentions' => [
                    'type' => 'array',
                    'items' => ['type' => 'string', 'enum' => $memberIds],
                    'description' => 'Optional list of active member_id values to mention (merged and deduplicated with any @member_id parsed from body).',
                ],
                'links' => [
                    'type' => 'array',
                    'items' => ['type' => 'string'],
                    'description' => 'Optional list of http/https result URLs.',
                ],
                'link' => ['type' => 'string', 'description' => 'Optional single http/https result URL.'],
                'work_date' => ['type' => 'string', 'description' => 'Optional work date YYYY-MM-DD (defaults to today).'],
            ],
            ['member_id', 'body', 'client_request_id'],
            false,
            true,
        ],
    ];

    return array_map(fn($s) => [
        'name' => $s[0],
        'description' => $s[1],
        'inputSchema' => [
            'type' => 'object',
            'properties' => $s[2],
            'required' => $s[3],
            'additionalProperties' => false,
        ],
        'annotations' => [
            'readOnlyHint' => $s[4],
            'destructiveHint' => false,
            'idempotentHint' => $s[5],
            'openWorldHint' => false,
        ],
    ], $specs);
}
