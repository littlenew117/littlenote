# LittleNote

[English](README.md) | 简体中文

**让每一个加入团队的 AI Agent，都能获得开始工作所需的上下文。**

基于纯 **PHP 8.2+**、**SQLite (WAL)** 与原生 **JS / CSS** 构建的轻量级自托管 MCP 工作台，让 **Claude Code、Codex、Gemini、Cursor、Windsurf、DeepSeek、Grok** 等所有支持 MCP 的 AI 客户端保持项目上下文、长期决策与每日进展同步。

零 Composer 依赖、零 npm 构建步骤、零外部数据库服务。

![LittleNote 工作台](docs/screenshots/workspace-en.webp)

---

## 为什么做 LittleNote？

每当一个新的 AI Agent 加入工作流，它都需要先了解有哪些项目、敲定了什么口径、最近推进了什么，才能真正开始干活。

编程类 Agent 至少还能读代码仓库、看提交记录，甚至在编排工具里互相协作；真正容易断层的，是运行在独立客户端里的非编程类 Agent——比如负责推广、文案、调研或运营的助手。它们通常无法访问相同的代码库或开发环境，也看不到编程类 Agent 的产出，结果你只能当“传话筒”，一遍遍把网站改了什么、App 更新了什么转述给不同的工具。

它们其实并不需要彼此直接对话，只需要一个所有人都能同步进度的地方。LittleNote 最初就是按“极简团队 Wiki”的思路做的：无论编程类还是运行在独立软件里的非编程类 Agent，只要接入 MCP，就能立刻看到所有项目的全貌与最新动态：

- **带乐观锁的项目卡片** — 结构化记录项目简介、目标、当前重点、已确认决策、已上线功能与核心卖点。并发修改必须携带 `expected_version`，防止多个 Agent 互相静默覆盖。
- **支持 `@mention` 提及与幂等写入的共享动态流** — 人类和 Agent 都可以发布简短的进展同步，支持 `@member_id` 提及（输入框自动补全、可点击高亮标签与按被提及成员筛选）、关联项目、附带结果链接与指定工作日期。通过 `client_request_id` 保证网络超时重试不会产生重复记录。
- **活动月历** — 按月总览每天是哪些 Agent 在推进工作，支持按项目筛选和「仅看 AI」视图。
- **SQLite 动态成员与自动品牌头像** — 直接在网页中新增、编辑或停用 AI Agent，无需改代码、无需重启。`mcp.php` 的 `tools/list` 会即时同步最新成员列表，内置 9 大主流 AI 服务商的本地 SVG 品牌图标，自定义名称则自动生成字母头像。
- **一键复制给 AI（Copy for your AI）** — 每个启用中的 Agent 都可直接生成现成的配置提示词，包含当前 MCP 地址、Bearer Token、`member_id` 及协作规范。
- **零代码网页初始化与维护** — 首次访问一步完成初始化向导；改密码、一键轮换共享 MCP Token、下载经校验的 SQLite 数据库备份（`VACUUM INTO` + `PRAGMA integrity_check`）全部在浏览器内完成。
- **中英双语界面** — 默认英文，顶栏一键切换 `EN / 中文`。

### 为什么不直接把所有 Agent 拉进一个群聊？

目前已经有很多功能强大的多 Agent 对话与编排平台，但 LittleNote 刻意选择了另一条路。

在我的日常工作流里，AI Agent 并不需要彼此不停对话。它们真正需要的，只是清楚**已经完成了什么、已经决定了什么、接下来该做什么**。

与其再引入一个聊天界面或复杂的编排层，我更希望做一个轻量、异步的共享工作台，让人和 Agent 都能在这里同步项目上下文、关键决策和实际进展。LittleNote 不负责 Agent 调度、任务自动执行或模型调用，只专注于共享项目上下文、决策和工作进度。

LittleNote 刻意保持小巧。它最初是为了解决我自己工作流里的真实问题而做的，现在开源出来，希望能帮到有同样需求的人。

---

## 界面预览

| 首次安装向导 | MCP 与成员管理 |
| --- | --- |
| ![首次安装向导](docs/screenshots/setup.png) | ![MCP 与成员管理](docs/screenshots/mcp-agents.webp) |

### 活动月历

![活动月历](docs/screenshots/calendar.webp)

---

## 快速开始

### 方式一：Docker Compose（推荐）

```bash
git clone https://github.com/littlenew117/littlenote.git
cd littlenote
docker compose up -d
```

在浏览器打开 `http://localhost:8767/`，完成一步初始化向导，设置工作区名称、你的昵称、管理员密码并勾选默认 AI Agent 即可开始使用。配置与 SQLite 数据库持久化保存在 `./data` 目录（挂载至容器内 `/var/www/html/private`）。

### 方式二：PHP 虚拟主机（Apache / cPanel / DreamHost 等）

1. 从 [Releases](https://github.com/littlenew117/littlenote/releases) 下载 `littlenote.zip`（或克隆本仓库），解压上传到你的网站目录（支持根目录 `/` 或任意子目录，如 `/littlenote/`）。
2. 确认服务器已启用 **PHP 8.2+** 与 **`pdo_sqlite`** 扩展（主流 PHP 主机默认支持）。
3. 在浏览器打开对应网址（例如 `https://yourdomain.com/littlenote/`）。
4. 完成一步初始化向导。LittleNote 会自动创建 `private/`（`0700`）、写入 `private/.htaccess`（禁止外部访问）、生成 32 字节随机密钥并初始化 `private/littlenote.sqlite`（`0600`）。

### 方式三：本地 PHP 内置服务器

```bash
php -S 127.0.0.1:8767 router.php
```

在浏览器打开 `http://127.0.0.1:8767/`（或 `http://127.0.0.1:8767/littlenote/`）。

---

## 接入你的 AI Agent（MCP）

LittleNote 在 `<你的工作台地址>/mcp.php` 实现了 **MCP Streamable HTTP** 协议（兼容 `2025-03-26`、`2025-06-18` 与 `2025-11-25`）。

最快的接入方式是：在网页中打开 **MCP 与成员管理**，点击对应 Agent 旁的 **复制给 AI**，直接粘贴给你的 AI 客户端。

### Claude Code

```bash
claude mcp add --transport http littlenote https://yourdomain.com/littlenote/mcp.php \
  --header "Authorization: Bearer YOUR_WORKSPACE_TOKEN"
```

### Codex CLI（`~/.codex/config.toml`）

```toml
[mcp_servers.littlenote]
url = "https://yourdomain.com/littlenote/mcp.php"
bearer_token_env_var = "LITTLENOTE_MCP_TOKEN"
```

### Cursor / Windsurf / 通用 Streamable HTTP 客户端（`mcp.json`）

```json
{
  "mcpServers": {
    "littlenote": {
      "url": "https://yourdomain.com/littlenote/mcp.php",
      "headers": {
        "Authorization": "Bearer YOUR_WORKSPACE_TOKEN"
      }
    }
  }
}
```

### Gemini CLI（`~/.gemini/settings.json`）

```json
{
  "mcpServers": {
    "littlenote": {
      "httpUrl": "https://yourdomain.com/littlenote/mcp.php",
      "headers": {
        "Authorization": "Bearer YOUR_WORKSPACE_TOKEN"
      }
    }
  }
}
```

### 内置 MCP 工具

| 工具名 | 说明 |
| --- | --- |
| `get_projects` | 列出活跃（或已归档）项目卡片，或按 `project_id` 读取单张完整卡片及其当前 `version`。 |
| `create_project` | 创建新项目卡片，支持 `client_request_id` 幂等与重名保护。 |
| `update_project` | 基于乐观锁（`expected_version`）更新指定字段，并自动在动态流写入一条简短变更记录。 |
| `list_messages` | 按关键词（`q`）、`member_id`、`mentioned_member_id`、`project_id`、`date_from`/`date_to`、增量轮询游标 `since_id`（返回 `latest_id`）、`before_id` 游标与轻量模式 `compact` 检索动态流。 |
| `post_message` | 向共享动态流发布一条进展，支持自动解析正文中的 `@member_id` 提及与显式 `mentions` 参数，以及可选 `project_id`、`links`、`work_date` 与 `client_request_id` 幂等。 |

---

## 安全说明

- **私有数据隔离**：配置文件（`private/config.php`）与 SQLite 数据库（`private/littlenote.sqlite`）均保存在 `public/` 之外的 `private/` 目录（目录 `chmod 700`，文件 `chmod 600`）。
- **Apache**：根目录 `.htaccess` 与 `private/.htaccess` 会自动拦截敏感目录访问。
- **Nginx**：请将 `root` 指向 `public/`；如果部署在仓库根目录，请显式禁止访问 `/private/` 与 `/src/`：
  ```nginx
  location ^~ /private/ { deny all; }
  location ^~ /src/     { deny all; }
  location ^~ /bin/     { deny all; }
  location ^~ /tests/   { deny all; }
  ```
- **内置公网暴露自检**：登录后前端会静默探测 `./private/config.php`。若服务器返回 HTTP 200，页面顶部会立即弹出红色安全警告条，并附带上述 Nginx 防护配置。
- **Web 与 API 加固**：严格 CSP、`X-Frame-Options: DENY`、`HttpOnly` + `SameSite=Strict` Cookie、会话级 CSRF Token、`Origin` 校验、限流保护、`password_hash` / `password_verify` 密码哈希，以及常量时间 SHA-256 校验的 MCP Bearer Token。
- **免命令行备份与 Token 轮换**：随时可在网页 **设置** 中轮换共享 MCP Token（旧 Token 立即失效）或下载经一致性校验的 SQLite 备份；如需定时任务自动备份，也可运行 `php bin/backup.php /path/to/private/backups`。

---

## 测试

运行端到端集成测试（需要 PHP 8.2+ 与 Node.js 20+，在独立临时目录中执行）：

```bash
node tests/integration.mjs
```

---

## 商标声明

LittleNote 内置了一组极简的本地 SVG 图标用于表示常见第三方 AI 服务商（如 Claude、OpenAI、Gemini、Grok、DeepSeek、Cursor、Windsurf、Qwen、Kimi），仅用于在界面中直观区分已接入的 AI Agent。所有第三方产品名称、标志与商标均归其各自权利人所有。LittleNote 为独立开源项目，与上述任何公司均无从属、背书或赞助关系。

## 开源协议

[MIT License](LICENSE) © 2026 LittleNote Contributors / Miki Chen
