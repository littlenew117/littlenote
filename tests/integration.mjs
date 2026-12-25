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

  // Verify tools/list dynamically includes deepseek-coder immediately
  const toolsRes = await mcpCall('tools/list', {}, mcpToken);
  assert.equal(toolsRes.status, 200);
  const toolsByName = Object.fromEntries(toolsRes.data.result.tools.map((t) => [t.name, t]));
  for (const toolName of ['create_project', 'update_project', 'post_message']) {
    const en = toolsByName[toolName].inputSchema.properties.member_id.enum;
    assert.ok(en.includes('deepseek-coder'), `${toolName} enum missing dynamically added agent`);
    assert.equal(en.length, 5);
  }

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

  // 3b. Lightweight small-team human teammate creation & posting
  const addHuman = await webApi(jar, csrf, 'member_create', {
    name: 'Maya',
    role: 'Product Design',
    kind: 'human',
  });
  assert.equal(addHuman.status, 200);
  assert.equal(addHuman.data.member.id, 'maya');
  assert.equal(addHuman.data.member.kind, 'human');
  assert.equal(addHuman.data.member.avatar, '');

  const humanPost = await webApi(jar, csrf, 'message_post', {
    member_id: 'maya',
    body: 'Reviewed onboarding flow and updated copy.',
    project_id: sampleProj.id,
    client_request_id: 'maya_post_req_001',
  });
  assert.equal(humanPost.status, 200);
  assert.equal(humanPost.data.message.author_id, 'maya');
  assert.equal(humanPost.data.message.author.kind, 'human');
  assert.equal(humanPost.data.message.author.name, 'Maya');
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

  console.log('ALL LITTLENOTE OSS INTEGRATION TESTS PASSED (7/7 suites)');
} finally {
  if (server) server.kill('SIGTERM');
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
