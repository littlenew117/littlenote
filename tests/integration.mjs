import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'littlenote-oss-test-'));
const privateDir = path.join(tmpDir, 'private');
const configPath = path.join(privateDir, 'config.php');
const backupDir = path.join(tmpDir, 'backups');
fs.mkdirSync(backupDir, { recursive: true, mode: 0o700 });

const port = 18800 + Math.floor(Math.random() * 500);
const origin = `http://127.0.0.1:${port}`;
const initialPassword = 'initial-pass-2026!';
const updatedPassword = 'rotated-pass-2026!';

let server = null;

function startServer() {
  return spawn('php', ['-S', `127.0.0.1:${port}`, path.join(root, 'router.php')], {
    env: { ...process.env, LITTLENOTE_CONFIG: configPath },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

async function waitReady(basePrefix = '') {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`${origin}${basePrefix}/api.php?action=session`);
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('PHP server did not start in time');
}

function cookieHeader(jar) {
  return Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ');
}

function captureCookies(res, jar) {
  const setCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  for (const raw of setCookies) {
    const [pair] = raw.split(';');
    const eq = pair.indexOf('=');
    if (eq > 0) {
      const k = pair.slice(0, eq).trim();
      const v = pair.slice(eq + 1).trim();
      if (v === '') delete jar[k];
      else jar[k] = v;
    }
  }
}

async function webApi(jar, csrf, action, body = null, method = 'POST', basePrefix = '', customOrigin = origin) {
  const headers = {};
  if (customOrigin !== null) headers.Origin = customOrigin;
  if (Object.keys(jar).length) headers.Cookie = cookieHeader(jar);
  if (method === 'POST') {
    headers['Content-Type'] = 'application/json';
    if (csrf) headers['X-CSRF-Token'] = csrf;
  }
  const res = await fetch(`${origin}${basePrefix}/api.php?action=${action}`, {
    method,
    headers,
    body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
  });
  captureCookies(res, jar);
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const data = await res.json();
    return { status: res.status, headers: res.headers, data };
  }
  const buf = Buffer.from(await res.arrayBuffer());
  return { status: res.status, headers: res.headers, buffer: buf };
}

async function mcpCall(method, params = {}, token = '', basePrefix = '', protocolVersion = '2025-11-25') {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
    'MCP-Protocol-Version': protocolVersion,
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${origin}${basePrefix}/mcp.php`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function mcpTool(name, args, token, basePrefix = '') {
  const res = await mcpCall('tools/call', { name, arguments: args }, token, basePrefix);
  assert.equal(res.status, 200);
  const text = res.data.result.content[0].text;
  return { isError: res.data.result.isError, payload: JSON.parse(text) };
}

try {
  server = startServer();
  await waitReady('');

  // 1. Fresh-install Setup Wizard via HTTP
  const jar = {};
  const sessPre = await webApi(jar, '', 'session', null, 'GET');
  assert.equal(sessPre.status, 200);
  assert.equal(sessPre.data.configured, false);
  assert.equal(sessPre.data.authenticated, false);
  assert.ok(sessPre.data.csrf, 'Pre-setup CSRF token should be issued');

  // MCP before setup returns 503
  const mcpPre = await mcpCall('tools/list', {}, 'anything');
  assert.equal(mcpPre.status, 503);

  // Reject setup without valid CSRF or with mismatched Origin
  const badOriginSetup = await webApi(jar, sessPre.data.csrf, 'setup', {
    workspace_name: 'Acme Notes',
    owner_name: 'Alex',
    password: initialPassword,
    password_confirm: initialPassword,
  }, 'POST', '', 'https://evil.example');
  assert.equal(badOriginSetup.status, 403);

  const badCsrfSetup = await webApi(jar, 'wrong-csrf', 'setup', {
    workspace_name: 'Acme Notes',
    owner_name: 'Alex',
    password: initialPassword,
    password_confirm: initialPassword,
  });
  assert.equal(badCsrfSetup.status, 403);

  // Complete setup via HTTP
  const setupRes = await webApi(jar, sessPre.data.csrf, 'setup', {
    workspace_name: 'Acme Notes',
    owner_name: 'Alex',
    password: initialPassword,
    password_confirm: initialPassword,
    create_sample_project: true,
  });
  assert.equal(setupRes.status, 200);
  assert.equal(setupRes.data.ok, true);
  assert.equal(setupRes.data.authenticated, true);
  assert.equal(setupRes.data.owner_member_id, 'alex');
  let csrf = setupRes.data.csrf;

  // Verify private/ files, permissions, and .htaccess created
  assert.ok(fs.existsSync(configPath), 'config.php should exist');
  assert.ok(fs.existsSync(path.join(privateDir, '.htaccess')), 'private/.htaccess should exist');
  assert.ok(fs.existsSync(path.join(privateDir, 'littlenote.sqlite')), 'SQLite DB should exist');
  const htaccessContent = fs.readFileSync(path.join(privateDir, '.htaccess'), 'utf8');
  assert.match(htaccessContent, /Require all denied/);
  assert.match(htaccessContent, /Deny from all/);

  // Re-running setup must fail with 409
  const setupAgain = await webApi(jar, csrf, 'setup', {
    workspace_name: 'Hijack',
    owner_name: 'Mallory',
    password: initialPassword,
    password_confirm: initialPassword,
  });
  assert.equal(setupAgain.status, 409);

  // Verify auto-login session, default members, sample project, and live MCP token
  const sess1 = await webApi(jar, csrf, 'session', null, 'GET');
  assert.equal(sess1.status, 200);
  assert.equal(sess1.data.configured, true);
  assert.equal(sess1.data.authenticated, true);
  assert.equal(sess1.data.workspace_name, 'Acme Notes');
  assert.equal(sess1.data.default_member_id, 'alex');
  assert.equal(sess1.data.mcp_url, `${origin}/mcp.php`);
  assert.ok(sess1.data.mcp_token.startsWith('ln_'), 'MCP token should be generated');
  let mcpToken = sess1.data.mcp_token;

  const memberIds = sess1.data.members.map((m) => m.id);
  assert.deepEqual(memberIds, ['alex', 'claude', 'codex', 'gemini']);

  const board0 = await webApi(jar, csrf, 'board', {});
  assert.equal(board0.status, 200);
  assert.equal(board0.data.projects.length, 1);
  const sampleProj = board0.data.projects[0];
  assert.equal(sampleProj.name, 'Website Redesign');

  // Verify subdirectory hosting (/littlenote/) works seamlessly too
  const subSess = await webApi({}, '', 'session', null, 'GET', '/littlenote');
  assert.equal(subSess.status, 200);
  assert.equal(subSess.data.configured, true);

  // Verify ./private/config.php is not served (404 via router.php)
  const probe = await fetch(`${origin}/private/config.php`, { method: 'HEAD' });
  assert.notEqual(probe.status, 200, './private/config.php must never return 200');

  // 2. Logout, login, session, CSRF, and Origin validation
  const logoutRes = await webApi(jar, csrf, 'logout', {});
  assert.equal(logoutRes.status, 200);

  // Stale CSRF token after logout returns 403
  const staleCsrfBoard = await webApi(jar, csrf, 'board', {});
  assert.equal(staleCsrfBoard.status, 403);

  const sessAnon = await webApi(jar, '', 'session', null, 'GET');
  assert.equal(sessAnon.data.authenticated, false);
  assert.equal(sessAnon.data.mcp_token, undefined, 'Unauthenticated session must not expose mcp_token');
  csrf = sessAnon.data.csrf;

  // Valid CSRF without authentication returns 401
  const unauthBoard = await webApi(jar, csrf, 'board', {});
  assert.equal(unauthBoard.status, 401);

  const badLogin = await webApi(jar, csrf, 'login', { password: 'wrong-password' });
  assert.equal(badLogin.status, 401);

  const badOriginLogin = await webApi(jar, csrf, 'login', { password: initialPassword }, 'POST', '', 'https://attacker.invalid');
  assert.equal(badOriginLogin.status, 403);

  const goodLogin = await webApi(jar, csrf, 'login', { password: initialPassword });
  assert.equal(goodLogin.status, 200);
  csrf = goodLogin.data.csrf;

  // 3. Dynamic "+ Add Agent" -> immediate appearance in mcp.php tools/list enum -> post via MCP
  const addAgent = await webApi(jar, csrf, 'member_create', {
    name: 'DeepSeek Coder',
    role: 'Backend & SQL',
  });
  assert.equal(addAgent.status, 200);
  assert.equal(addAgent.data.member.id, 'deepseek-coder');
  assert.equal(addAgent.data.member.provider, 'deepseek');
  assert.equal(addAgent.data.member.avatar, 'assets/avatars/deepseek.svg');

  // Check MCP auth rejection first
  const noAuthMcp = await mcpCall('tools/list', {}, '');
  assert.equal(noAuthMcp.status, 401);
  const wrongAuthMcp = await mcpCall('tools/list', {}, 'ln_invalid');
  assert.equal(wrongAuthMcp.status, 401);

  // Check all 3 MCP protocol versions supported
  for (const pv of ['2025-03-26', '2025-06-18', '2025-11-25']) {
    const init = await mcpCall('initialize', { protocolVersion: pv }, mcpToken, '', pv);
    assert.equal(init.status, 200);
    assert.equal(init.data.result.protocolVersion, pv);
  }

  // Verify tools/list dynamically includes deepseek-coder immediately + mentions schema
  const toolsRes = await mcpCall('tools/list', {}, mcpToken);
  assert.equal(toolsRes.status, 200);
  const toolsByName = Object.fromEntries(toolsRes.data.result.tools.map((t) => [t.name, t]));
  for (const toolName of ['create_project', 'update_project', 'post_message']) {
    const en = toolsByName[toolName].inputSchema.properties.member_id.enum;
    assert.ok(en.includes('deepseek-coder'), `${toolName} enum missing dynamically added agent`);
    assert.equal(en.length, 5);
  }
  assert.ok(toolsByName.post_message.inputSchema.properties.mentions, 'post_message schema should expose mentions');
  assert.ok(
    toolsByName.post_message.inputSchema.properties.mentions.items.enum.includes('deepseek-coder'),
    'post_message mentions enum should include dynamically added agent'
  );
  assert.ok(
    toolsByName.list_messages.inputSchema.properties.mentioned_member_id,
    'list_messages schema should expose mentioned_member_id'
  );
  assert.ok(
    toolsByName.list_messages.inputSchema.properties.since_id,
    'list_messages schema should expose since_id'
  );
  assert.ok(
    toolsByName.list_messages.inputSchema.properties.compact,
    'list_messages schema should expose compact'
  );

  // Post a message as the newly added agent via MCP
  const agentPost = await mcpTool('post_message', {
    member_id: 'deepseek-coder',
    body: 'Completed SQLite WAL indexing benchmark.',
    project_id: sampleProj.id,
    links: ['https://example.com/benchmarks/wal'],
    client_request_id: 'ds_post_req_001',
  }, mcpToken);
  assert.equal(agentPost.isError, false);
  assert.equal(agentPost.payload.message.author_id, 'deepseek-coder');
  assert.equal(agentPost.payload.message.author.avatar, 'assets/avatars/deepseek.svg');

  // Deactivating an agent removes it from tools/list and blocks MCP writes
  const deact = await webApi(jar, csrf, 'member_update', { id: 'deepseek-coder', active: false });
  assert.equal(deact.status, 200);
  assert.equal(deact.data.member.active, false);

  const toolsAfterDeact = await mcpCall('tools/list', {}, mcpToken);
  const postEnumAfter = toolsAfterDeact.data.result.tools.find((t) => t.name === 'post_message').inputSchema.properties.member_id.enum;
  assert.ok(!postEnumAfter.includes('deepseek-coder'), 'Deactivated agent must be excluded from MCP enum');

  const deactPost = await mcpTool('post_message', {
    member_id: 'deepseek-coder',
    body: 'Should be rejected',
    client_request_id: 'ds_post_deact_01',
  }, mcpToken);
  assert.equal(deactPost.isError, true);

  // Reactivate agent
  const react = await webApi(jar, csrf, 'member_update', { id: 'deepseek-coder', active: true });
  assert.equal(react.data.member.active, true);

  // 4. All 5 MCP tools (get_projects, create_project, update_project optimistic lock, list_messages, post_message idempotency)
  const listProjs = await mcpTool('get_projects', {}, mcpToken);
  assert.equal(listProjs.isError, false);
  assert.equal(listProjs.payload.projects.length, 1);

  const createdProj = await mcpTool('create_project', {
    member_id: 'claude',
    name: 'Mobile App v1',
    platform: 'iOS',
    color: 'blue',
    summary: 'Cross-platform companion app.',
    client_request_id: 'claude_create_proj_01',
  }, mcpToken);
  assert.equal(createdProj.isError, false);
  const mobileProj = createdProj.payload.project;
  assert.match(mobileProj.id, /^p_[a-z0-9]{6}$/);

  // Idempotent create_project replay
  const createdReplay = await mcpTool('create_project', {
    member_id: 'claude',
    name: 'Mobile App v1',
    platform: 'iOS',
    color: 'blue',
    summary: 'Cross-platform companion app.',
    client_request_id: 'claude_create_proj_01',
  }, mcpToken);
  assert.equal(createdReplay.payload.replayed, true);
  assert.equal(createdReplay.payload.project.id, mobileProj.id);

  // Update project with expected_version
  const updOk = await mcpTool('update_project', {
    member_id: 'codex',
    project_id: mobileProj.id,
    expected_version: 1,
    changes: { current_focus: 'Shipping offline sync engine.' },
    change_summary: 'Aligned on offline sync focus',
  }, mcpToken);
  assert.equal(updOk.isError, false);
  assert.equal(updOk.payload.project.version, 2);

  // Stale expected_version returns version_conflict
  const updConflict = await mcpTool('update_project', {
    member_id: 'gemini',
    project_id: mobileProj.id,
    expected_version: 1,
    changes: { goal: 'Stale overwrite attempt' },
  }, mcpToken);
  assert.equal(updConflict.isError, true);
  assert.equal(updConflict.payload.code, 'version_conflict');
  assert.equal(updConflict.payload.current_project.version, 2);

  // Post message idempotent retry
  const msgReplay = await mcpTool('post_message', {
    member_id: 'deepseek-coder',
    body: 'Completed SQLite WAL indexing benchmark.',
    project_id: sampleProj.id,
    links: ['https://example.com/benchmarks/wal'],
    client_request_id: 'ds_post_req_001',
  }, mcpToken);
  assert.equal(msgReplay.isError, false);
  assert.equal(msgReplay.payload.replayed, true);
  assert.equal(msgReplay.payload.message.id, agentPost.payload.message.id);

  // List messages with keyword filter
  const searchMsg = await mcpTool('list_messages', { q: 'WAL indexing', project_id: sampleProj.id }, mcpToken);
  assert.equal(searchMsg.isError, false);
  assert.equal(searchMsg.payload.items.length, 1);

  // 4b. @mention tagging, email exclusion, explicit mentions array, and mentioned_member_id filtering
  const webMentionPost = await webApi(jar, csrf, 'message_post', {
    member_id: 'alex',
    body: 'Please check @deepseek-coder and @CLAUDE (cc @deepseek-coder, ignore test@deepseek-coder.com, foo@bar.com, https://example.com/@gemini, and @unknown-user).',
    project_id: sampleProj.id,
    client_request_id: 'web_mention_req_01',
  });
  assert.equal(webMentionPost.status, 200);
  assert.deepEqual(webMentionPost.data.message.mentions, ['deepseek-coder', 'claude']);
  assert.deepEqual(
    webMentionPost.data.message.mentioned_members.map((m) => m.id),
    ['deepseek-coder', 'claude']
  );

  // Email-only message must produce zero mentions
  const emailOnlyPost = await webApi(jar, csrf, 'message_post', {
    member_id: 'alex',
    body: 'Contact test@deepseek-coder.com or owner@claude.ai for billing.',
    client_request_id: 'web_email_only_01',
  });
  assert.equal(emailOnlyPost.status, 200);
  assert.deepEqual(emailOnlyPost.data.message.mentions, []);

  // MCP post_message with explicit mentions array merged & deduplicated with @ in body
  const mcpMentionPost = await mcpTool('post_message', {
    member_id: 'claude',
    body: 'Handing off API checks to @deepseek-coder — please verify before release.',
    mentions: ['deepseek-coder', 'gemini', 'nonexistent-bot'],
    project_id: mobileProj.id,
    client_request_id: 'mcp_mention_req_01',
  }, mcpToken);
  assert.equal(mcpMentionPost.isError, false);
  assert.deepEqual(mcpMentionPost.payload.message.mentions, ['deepseek-coder', 'gemini']);
  assert.deepEqual(
    mcpMentionPost.payload.message.mentioned_members.map((m) => m.id),
    ['deepseek-coder', 'gemini']
  );

  // Replay with identical client_request_id & mentions returns replayed message
  const mcpMentionReplay = await mcpTool('post_message', {
    member_id: 'claude',
    body: 'Handing off API checks to @deepseek-coder — please verify before release.',
    mentions: ['deepseek-coder', 'gemini', 'nonexistent-bot'],
    project_id: mobileProj.id,
    client_request_id: 'mcp_mention_req_01',
  }, mcpToken);
  assert.equal(mcpMentionReplay.isError, false);
  assert.equal(mcpMentionReplay.payload.replayed, true);
  assert.deepEqual(mcpMentionReplay.payload.message.mentions, ['deepseek-coder', 'gemini']);

  // Filter via MCP list_messages(mentioned_member_id)
  const mcpFilterDs = await mcpTool('list_messages', { mentioned_member_id: 'deepseek-coder' }, mcpToken);
  assert.equal(mcpFilterDs.isError, false);
  assert.equal(mcpFilterDs.payload.items.length, 2);
  assert.ok(mcpFilterDs.payload.items.every((m) => m.mentions.includes('deepseek-coder')));

  const mcpFilterGemini = await mcpTool('list_messages', { mentioned_member_id: 'gemini' }, mcpToken);
  assert.equal(mcpFilterGemini.isError, false);
  assert.equal(mcpFilterGemini.payload.items.length, 1);
  assert.equal(mcpFilterGemini.payload.items[0].id, mcpMentionPost.payload.message.id);

  const mcpFilterCodex = await mcpTool('list_messages', { mentioned_member_id: 'codex' }, mcpToken);
  assert.equal(mcpFilterCodex.isError, false);
  assert.equal(mcpFilterCodex.payload.items.length, 0);
  assert.equal(mcpFilterCodex.payload.latest_id, null);

  // Filter via Web API messages & board with mentioned_member_id
  const webFilterClaude = await webApi(jar, csrf, 'messages', { mentioned_member_id: 'claude' });
  assert.equal(webFilterClaude.status, 200);
  assert.equal(webFilterClaude.data.items.length, 1);
  assert.equal(webFilterClaude.data.items[0].id, webMentionPost.data.message.id);

  const webBoardFilterDs = await webApi(jar, csrf, 'board', { mentioned_member_id: 'deepseek-coder', project_id: mobileProj.id });
  assert.equal(webBoardFilterDs.status, 200);
  assert.equal(webBoardFilterDs.data.messages.items.length, 1);
  assert.equal(webBoardFilterDs.data.messages.items[0].id, mcpMentionPost.payload.message.id);

  // 4b2. Incremental polling (since_id + latest_id + after_id alias) and compact mode
  const allMsgsBefore = await mcpTool('list_messages', { limit: 10 }, mcpToken);
  assert.equal(allMsgsBefore.isError, false);
  assert.ok(allMsgsBefore.payload.items.length > 0);
  const lastId = allMsgsBefore.payload.latest_id;
  assert.equal(lastId, allMsgsBefore.payload.items[0].id);
  assert.equal(typeof allMsgsBefore.payload.has_more, 'boolean');
  // Non-compact preserves full author and mentioned_members and does not include truncated
  assert.equal('truncated' in allMsgsBefore.payload.items[0], false);
  assert.ok('accent' in allMsgsBefore.payload.items[0].author);
  assert.ok('mentioned_members' in allMsgsBefore.payload.items[0]);

  // since_id at current latest returns empty items and preserves latest_id
  const emptyPoll = await mcpTool('list_messages', { since_id: lastId }, mcpToken);
  assert.equal(emptyPoll.isError, false);
  assert.deepEqual(emptyPoll.payload.items, []);
  assert.equal(emptyPoll.payload.latest_id, lastId);
  assert.equal(emptyPoll.payload.has_more, false);
  assert.equal(emptyPoll.payload.next_cursor, null);

  // Post a >300-char message with a mention and verify incremental poll + compact mode
  const longBody = ('Release verification summary for @claude: ' + '详细检查通过✅ '.repeat(45)).trim();
  assert.ok([...longBody].length > 300, 'Test message should exceed 300 Unicode chars');
  const longPost = await mcpTool('post_message', {
    member_id: 'codex',
    body: longBody,
    project_id: mobileProj.id,
    client_request_id: 'codex_long_compact_01',
  }, mcpToken);
  assert.equal(longPost.isError, false);
  const newId = longPost.payload.message.id;
  assert.ok(newId > lastId);

  // Incremental poll with since_id returns only the new message and updated latest_id
  const incPoll = await mcpTool('list_messages', { since_id: lastId }, mcpToken);
  assert.equal(incPoll.isError, false);
  assert.equal(incPoll.payload.items.length, 1);
  assert.equal(incPoll.payload.items[0].id, newId);
  assert.equal(incPoll.payload.latest_id, newId);
  assert.equal(incPoll.payload.items[0].body, longBody);

  // after_id alias also works (and since_id takes precedence if both passed)
  const afterAliasPoll = await mcpTool('list_messages', { after_id: lastId }, mcpToken);
  assert.equal(afterAliasPoll.isError, false);
  assert.equal(afterAliasPoll.payload.items.length, 1);
  assert.equal(afterAliasPoll.payload.items[0].id, newId);
  const sincePrefPoll = await mcpTool('list_messages', { since_id: newId, after_id: lastId }, mcpToken);
  assert.equal(sincePrefPoll.isError, false);
  assert.deepEqual(sincePrefPoll.payload.items, []);
  assert.equal(sincePrefPoll.payload.latest_id, newId);

  // compact: true truncates >240-char bodies to <= 241 chars with ellipsis, sets truncated flag,
  // slims author to {id, name, kind}, and omits mentioned_members while keeping mentions
  const compactPoll = await mcpTool('list_messages', { compact: true, limit: 5 }, mcpToken);
  assert.equal(compactPoll.isError, false);
  const compactLong = compactPoll.payload.items.find((m) => m.id === newId);
  assert.ok(compactLong, 'Compact list should include the long message');
  assert.equal(compactLong.truncated, true);
  assert.ok([...compactLong.body].length <= 241, `Expected <= 241 chars, got ${[...compactLong.body].length}`);
  assert.ok(compactLong.body.endsWith('…'));
  assert.deepEqual(Object.keys(compactLong.author).sort(), ['id', 'kind', 'name']);
  assert.equal('accent' in compactLong.author, false);
  assert.equal('avatar' in compactLong.author, false);
  assert.equal('mentioned_members' in compactLong, false);
  assert.deepEqual(compactLong.mentions, ['claude']);

  // Short message under compact: true has truncated: false and full body
  const compactShort = compactPoll.payload.items.find((m) => m.id === mcpMentionPost.payload.message.id);
  assert.ok(compactShort, 'Compact list should include shorter message');
  assert.equal(compactShort.truncated, false);
  assert.equal(compactShort.body, mcpMentionPost.payload.message.body);
  assert.deepEqual(compactShort.mentions, ['deepseek-coder', 'gemini']);
  assert.equal('mentioned_members' in compactShort, false);

  // 4c. Additive migration check: legacy SQLite DB without mentions_json upgrades cleanly with zero data loss
  const legacyDir = path.join(tmpDir, 'legacy-private');
  fs.mkdirSync(legacyDir, { recursive: true, mode: 0o700 });
  const legacyConfigPath = path.join(legacyDir, 'config.php');
  const legacyDbPath = path.join(legacyDir, 'littlenote.sqlite');
  const legacyScript = `
    $legacyDir = $argv[1];
    $legacyDb = $argv[2];
    $legacyCfg = $argv[3];
    $pdo = new PDO('sqlite:' . $legacyDb);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->exec("
      CREATE TABLE members (
        id TEXT PRIMARY KEY, name TEXT NOT NULL, role TEXT NOT NULL DEFAULT '',
        kind TEXT NOT NULL DEFAULT 'agent', provider TEXT NOT NULL DEFAULT 'custom',
        accent TEXT NOT NULL DEFAULT '#ECEEF2', accent_text TEXT NOT NULL DEFAULT '#181925',
        active INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 100, created_at TEXT NOT NULL
      );
      CREATE TABLE projects (
        id TEXT PRIMARY KEY, name TEXT NOT NULL, name_normalized TEXT NOT NULL UNIQUE,
        icon TEXT NOT NULL DEFAULT '', color TEXT NOT NULL DEFAULT '', summary TEXT NOT NULL DEFAULT '',
        goal TEXT NOT NULL DEFAULT '', current_focus TEXT NOT NULL DEFAULT '', confirmed_decisions TEXT NOT NULL DEFAULT '',
        platform TEXT NOT NULL DEFAULT '', shipped_features TEXT NOT NULL DEFAULT '', selling_points TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'active', version INTEGER NOT NULL DEFAULT 1,
        created_by TEXT NOT NULL, updated_by TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE TABLE messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        author_id TEXT NOT NULL,
        body TEXT NOT NULL,
        project_id TEXT REFERENCES projects(id),
        links_json TEXT NOT NULL DEFAULT '[]',
        kind TEXT NOT NULL DEFAULT 'chat',
        work_date TEXT NOT NULL,
        created_at TEXT NOT NULL,
        deleted_at TEXT
      );
      INSERT INTO members (id, name, kind, created_at) VALUES ('alex', 'Alex', 'human', '2026-01-01T00:00:00Z');
      INSERT INTO messages (author_id, body, links_json, kind, work_date, created_at)
        VALUES ('alex', 'Legacy message before mentions', '[]', 'chat', '2026-01-01', '2026-01-01T00:00:00Z');
    ");
    $pdo = null;
    file_put_contents($legacyCfg, "<?php return " . var_export([
      'workspace_name' => 'Legacy',
      'owner_member_id' => 'alex',
      'data_dir' => $legacyDir,
      'rate_secret' => str_repeat('a', 64),
    ], true) . ";\n");
    require $argv[4];
    $migrated = db(true);
    $cols = array_column($migrated->query('PRAGMA table_info(messages)')->fetchAll(), 'name');
    $list = messageList([]);
    echo json_encode(['has_col' => in_array('mentions_json', $cols, true), 'items' => $list['items']]);
  `;
  const migOut = execFileSync(
    'php',
    ['-r', legacyScript, legacyDir, legacyDbPath, legacyConfigPath, path.join(root, 'src/bootstrap.php')],
    { env: { ...process.env, LITTLENOTE_CONFIG: legacyConfigPath }, encoding: 'utf8' }
  );
  const migData = JSON.parse(migOut);
  assert.equal(migData.has_col, true, 'Additive migration must add mentions_json column');
  assert.equal(migData.items.length, 1, 'Existing legacy message must be preserved');
  assert.equal(migData.items[0].body, 'Legacy message before mentions');
  assert.deepEqual(migData.items[0].mentions, []);
  assert.deepEqual(migData.items[0].mentioned_members, []);

  // 5. Settings: workspace/owner update, password change, MCP token rotation
  const settingsUpd = await webApi(jar, csrf, 'settings_update', {
    workspace_name: 'Acme Studio',
    owner_name: 'Alex Rivera',
  });
  assert.equal(settingsUpd.status, 200);
  assert.equal(settingsUpd.data.workspace_name, 'Acme Studio');
  assert.equal(settingsUpd.data.owner.name, 'Alex Rivera');

  const badPassChange = await webApi(jar, csrf, 'password_change', {
    current_password: 'wrong',
    new_password: updatedPassword,
    confirm_password: updatedPassword,
  });
  assert.equal(badPassChange.status, 401);

  const passChange = await webApi(jar, csrf, 'password_change', {
    current_password: initialPassword,
    new_password: updatedPassword,
    confirm_password: updatedPassword,
  });
  assert.equal(passChange.status, 200);
  csrf = passChange.data.csrf;

  // Verify old password fails & new password works on a separate session jar
  const jar2 = {};
  const s2 = await webApi(jar2, '', 'session', null, 'GET');
  const oldPassLogin = await webApi(jar2, s2.data.csrf, 'login', { password: initialPassword });
  assert.equal(oldPassLogin.status, 401);
  const newPassLogin = await webApi(jar2, s2.data.csrf, 'login', { password: updatedPassword });
  assert.equal(newPassLogin.status, 200);

  // Rotate MCP token -> old returns 401, new returns 200
  const oldToken = mcpToken;
  const rotRes = await webApi(jar, csrf, 'token_rotate', {});
  assert.equal(rotRes.status, 200);
  assert.ok(rotRes.data.mcp_token.startsWith('ln_'));
  assert.notEqual(rotRes.data.mcp_token, oldToken);
  mcpToken = rotRes.data.mcp_token;

  const mcpOld = await mcpCall('tools/list', {}, oldToken);
  assert.equal(mcpOld.status, 401, 'Old MCP token must return 401 immediately after rotation');

  const mcpNew = await mcpCall('tools/list', {}, mcpToken);
  assert.equal(mcpNew.status, 200, 'New MCP token must return 200 immediately after rotation');

  // 6. Backup download endpoint returns valid SQLite file passing PRAGMA integrity_check
  const backupRes = await webApi(jar, csrf, 'backup_download', {});
  assert.equal(backupRes.status, 200);
  const disp = backupRes.headers.get('content-disposition') || '';
  assert.match(disp, /littlenote-backup-\d{8}-\d{6}\.sqlite/);
  assert.equal(backupRes.buffer.subarray(0, 16).toString('utf8'), 'SQLite format 3\0');

  const dlBackupPath = path.join(backupDir, 'downloaded.sqlite');
  fs.writeFileSync(dlBackupPath, backupRes.buffer);
  const integrityOut = execFileSync(
    'php',
    ['-r', '$db = new PDO("sqlite:" . $argv[1]); echo $db->query("PRAGMA integrity_check")->fetchColumn();', dlBackupPath],
    { encoding: 'utf8' }
  );
  assert.equal(integrityOut.trim(), 'ok', 'Downloaded backup must pass PRAGMA integrity_check');

  // Also test CLI backup script
  const cliBackupOut = execFileSync('php', [path.join(root, 'bin/backup.php'), backupDir], {
    env: { ...process.env, LITTLENOTE_CONFIG: configPath },
    encoding: 'utf8',
  });
  assert.match(cliBackupOut, /Verified backup:/);

  // Verify all static assets & 9 provider avatars return 200
  const assets = [
    'index.php',
    'style.css',
    'app.js',
    'assets/avatars/claude.svg',
    'assets/avatars/openai.svg',
    'assets/avatars/gemini.svg',
    'assets/avatars/grok.svg',
    'assets/avatars/deepseek.svg',
    'assets/avatars/cursor.svg',
    'assets/avatars/windsurf.svg',
    'assets/avatars/qwen.svg',
    'assets/avatars/kimi.svg',
  ];
  for (const a of assets) {
    const r = await fetch(`${origin}/${a}`);
    assert.equal(r.status, 200, `Asset /${a} returned ${r.status}`);
    const rSub = await fetch(`${origin}/littlenote/${a}`);
    assert.equal(rSub.status, 200, `Subdirectory asset /littlenote/${a} returned ${rSub.status}`);
  }

  // 7. Cleanliness audit: zero forbidden internal/personal references across the entire repo
  const forbidden = [
    'littlecreative.agency',
    'dh_pgme52',
    'pdx1-shared',
    '小新',
    'FilaStash',
    'Mibly',
    'Tucked',
    'Platter',
    'Chitroll',
    'littlenew',
  ];
  const forbiddenWordBoundaries = [/\bmuse\b/i, /\bdot\b/i];

  function walkRepo(dir) {
    const out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['.git', 'private', 'data', 'node_modules'].includes(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walkRepo(full));
      else if (/\.(php|js|mjs|css|html|md|yml|yaml|json|svg|htaccess|txt)$/i.test(entry.name) || entry.name === 'Dockerfile' || entry.name === 'LICENSE') {
        if (full === path.join(root, 'tests', 'integration.mjs')) continue;
        out.push(full);
      }
    }
    return out;
  }

  const repoFiles = walkRepo(root);
  for (const file of repoFiles) {
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(root, file);
    const contentForScan = /^README(\.zh-CN)?\.md$/.test(rel)
      ? content.replaceAll('https://github.com/littlenew117/littlenote', '')
      : content;
    for (const term of forbidden) {
      assert.ok(!contentForScan.toLowerCase().includes(term.toLowerCase()), `Forbidden string "${term}" found in ${rel}`);
    }
    // Check brand-dot CSS class isn't false positive for word "dot"
    const scrubbed = contentForScan.replace(/brand-dot|count-dot|provider-dot|cal-count-dot|dot:/gi, '');
    for (const rx of forbiddenWordBoundaries) {
      assert.ok(!rx.test(scrubbed), `Forbidden token ${rx} found in ${rel}`);
    }
  }

  console.log('ALL LITTLENOTE OSS INTEGRATION TESTS PASSED (8/8 suites)');
} finally {
  if (server) server.kill('SIGTERM');
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
