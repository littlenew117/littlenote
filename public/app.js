(() => {
  'use strict';

  const PROVIDERS = [
    { key: 'claude', label: 'Claude', avatar: 'assets/avatars/claude.svg', accent: '#FDF1EB', accentText: '#B85A3A' },
    { key: 'openai', label: 'OpenAI', avatar: 'assets/avatars/openai.svg', accent: '#EFF1F4', accentText: '#181925' },
    { key: 'gemini', label: 'Gemini', avatar: 'assets/avatars/gemini.svg', accent: '#EDF3FF', accentText: '#3857B8' },
    { key: 'grok', label: 'Grok', avatar: 'assets/avatars/grok.svg', accent: '#EFF1F4', accentText: '#181925' },
    { key: 'deepseek', label: 'DeepSeek', avatar: 'assets/avatars/deepseek.svg', accent: '#EBF2FF', accentText: '#2B5CE6' },
    { key: 'cursor', label: 'Cursor', avatar: 'assets/avatars/cursor.svg', accent: '#F0F1F5', accentText: '#181925' },
    { key: 'windsurf', label: 'Windsurf', avatar: 'assets/avatars/windsurf.svg', accent: '#E6F7F4', accentText: '#0E7C6B' },
    { key: 'qwen', label: 'Qwen', avatar: 'assets/avatars/qwen.svg', accent: '#EFEAFE', accentText: '#5B3FD9' },
    { key: 'kimi', label: 'Kimi', avatar: 'assets/avatars/kimi.svg', accent: '#F0F2F6', accentText: '#181925' },
    { key: 'custom', label: 'Custom', avatar: '', accent: '#ECEEF2', accentText: '#181925' },
  ];
  const PROVIDERS_BY_KEY = Object.fromEntries(PROVIDERS.map((p) => [p.key, p]));

  const I18N = {
    en: {
      page_title_suffix: 'Shared Workspace',
      setup_title: 'Set up your workspace',
      setup_sub: 'One step to initialize SQLite storage, MCP access, and your default AI agents.',
      setup_workspace_label: 'Workspace Name',
      setup_workspace_placeholder: 'LittleNote',
      setup_owner_label: 'Your Name (Owner)',
      setup_owner_placeholder: 'e.g. Alex',
      setup_password_label: 'Admin Password',
      setup_password_placeholder: 'Min. 8 characters',
      setup_password_confirm_label: 'Confirm Password',
      setup_password_confirm_placeholder: 'Re-enter password',
      setup_sample_checkbox: 'Create a sample project card to explore',
      setup_submit: 'Create Workspace',
      setup_err_pass_short: 'Admin password must be at least 8 characters.',
      setup_err_pass_mismatch: 'Passwords do not match.',
      login_title: 'Sign in to workspace',
      login_sub: 'Enter your workspace password to access project cards and the shared feed.',
      login_password_label: 'Workspace Password',
      login_password_placeholder: 'Enter password',
      login_submit: 'Sign In',
      nav_label: 'Navigation',
      nav_board: 'Workspace',
      nav_projects: 'Project Details',
      nav_feed: 'Shared Feed',
      nav_calendar: 'Activity Calendar',
      nav_archived: 'Archived Projects',
      nav_members: 'MCP & Agents',
      nav_settings: 'Settings',
      nav_logout: 'Sign Out',
      workspace_subtitle: 'Project context & shared team feed',
      btn_mcp_agents: 'MCP & Agents',
      btn_refresh: 'Refresh',
      btn_refresh_title: 'Refresh latest data',
      active_member_title: 'Active posting identity',
      preselected_identity: 'Preselected',
      sec_warn_title: 'Security Warning: /private/ is web-accessible',
      sec_warn_desc: 'Your server returned HTTP 200 for ./private/config.php. Block /private/ immediately in Nginx (Apache users are protected automatically by .htaccess):',
      btn_copy: 'Copy',
      btn_dismiss: 'Dismiss',
      btn_close: 'Close',
      projects_heading: 'Projects',
      projects_all_heading: 'All Project Details',
      btn_view_all_projects: 'View All Details',
      btn_new_project: '+ New Project',
      show_archived: 'Show Archived ({n})',
      hide_archived: 'Hide Archived ({n})',
      projects_empty: 'No project cards yet. Click "+ New Project" to create one.',
      project_click_hint: 'Click to view or edit "{name}"',
      project_empty_fields: 'No details yet. Click Edit to add context.',
      archived_badge: 'Archived',
      btn_edit: 'Edit',
      feed_heading: 'Shared Feed',
      feed_meta_filtered: '{f} filter(s) active · {n} shown',
      feed_meta_all: 'Sorted by newest · {n} shown',
      feed_empty_filtered: 'No messages match your current filters.',
      feed_empty: 'No updates yet. Post the first message above.',
      composer_placeholder: "Share an update, confirmed decision, or today's progress… (type @ to mention)",
      composer_mention_aria: 'Mention a member',
      composer_project_aria: 'Related project',
      composer_no_project: 'No project',
      composer_archived_group: 'Archived',
      composer_date_label: 'Work Date',
      composer_date_title: 'Work date (defaults to today; adjust to backdate)',
      composer_links_placeholder: 'Result URLs (optional, space or newline separated)',
      composer_submit: 'Post Update',
      composer_err_empty: 'Please enter a message.',
      filter_search_placeholder: 'Search keywords or URLs…',
      filter_member_aria: 'Filter by member',
      filter_all_members: 'All members',
      filter_mention_aria: 'Filter by mentioned member',
      filter_all_mentions: 'Mentioning: Any',
      mention_chip_title: 'Filter feed for messages mentioning {name} (@{id})',
      msg_mentions_label: 'Mentions',
      filter_project_aria: 'Filter by project',
      filter_all_projects: 'All projects',
      filter_date_from: 'From date',
      filter_date_to: 'To date',
      filter_date_sep: 'to',
      btn_today: 'Today',
      btn_reset: 'Reset',
      btn_load_more: 'Load older messages',
      badge_card_update: 'Card Update',
      badge_work_date: 'Work date {d}',
      btn_delete: 'Delete',
      confirm_delete_msg: 'Delete this message?',
      toast_msg_deleted: 'Message deleted',
      toast_msg_posted: 'Update posted',
      calendar_heading: 'Activity Calendar',
      calendar_project_aria: 'Filter calendar by project',
      cal_prev: 'Prev',
      cal_this_month: 'This Month',
      cal_next: 'Next',
      cal_weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      cal_jump_feed: 'Filter this day in Feed',
      cal_hide_humans_off: 'Hide human members (agents only)',
      cal_hide_humans_on: 'Human members hidden (click to show)',
      cal_count_badge: '{n}',
      cal_member_tip: '{name} · {n} post(s)',
      cal_day_today: '{d} (Today)',
      cal_day_other: '{d}',
      cal_day_empty_agents: 'No AI agent updates on this day.',
      cal_day_empty: 'No activity recorded on this day.',
      proj_modal_create: 'New Project Card',
      proj_modal_create_sub: 'Only a project name is required — fill in the rest anytime.',
      proj_modal_edit: 'Edit Project · {name}',
      proj_modal_edit_sub: 'ID: {id} · Version v{v}',
      proj_icon_label: 'Project Icon',
      proj_icon_placeholder: 'Paste image URL (https://...) or upload',
      proj_icon_hint: 'Paste an HTTPS image URL or upload PNG / JPG / WebP / SVG locally.',
      btn_upload: 'Upload',
      btn_remove: 'Remove',
      proj_color_label: 'Tag Color',
      proj_color_default: 'Project Tag',
      proj_name_label: 'Project Name *',
      proj_name_placeholder: 'e.g. Website Redesign',
      proj_platform_label: 'Platform (optional)',
      proj_platform_placeholder: 'Web / iOS / macOS',
      proj_summary_label: 'Summary',
      proj_summary_placeholder: "What this project is, who it's for, and its core purpose",
      proj_goal_label: 'Goal',
      proj_goal_placeholder: 'Target outcome or milestone',
      proj_focus_label: 'Current Focus',
      proj_focus_placeholder: 'Active priorities or immediate direction',
      proj_decisions_label: 'Confirmed Decisions',
      proj_decisions_placeholder: 'Long-term decisions agreed with the team',
      proj_shipped_label: 'Shipped Features (optional)',
      proj_shipped_placeholder: 'Only features that are live',
      proj_selling_label: 'Key Highlights (optional)',
      proj_selling_placeholder: 'Messaging & positioning highlights',
      proj_change_summary_label: 'Change Summary (optional, posted to feed)',
      proj_change_summary_placeholder: 'Leave blank to list changed fields automatically',
      btn_load_latest: 'Load latest version',
      btn_open_existing: 'Open existing project card',
      btn_archive: 'Archive Card',
      btn_restore: 'Restore Project',
      btn_cancel: 'Cancel',
      btn_save: 'Save',
      btn_create_card: 'Create Project',
      btn_save_changes: 'Save Changes',
      confirm_archive: 'Archive "{name}"?',
      confirm_restore: 'Restore "{name}" to active projects?',
      toast_proj_created: 'Created "{name}"',
      toast_proj_updated: 'Project updated & logged to feed',
      toast_no_changes: 'No changes detected',
      toast_archived: 'Project archived',
      toast_restored: 'Project restored',
      toast_loaded_latest: 'Loaded latest card version',
      members_modal_title: 'MCP & Agents',
      members_modal_sub: 'Add AI agents dynamically and copy a ready-to-paste MCP setup prompt in one click.',
      mcp_endpoint_label: 'MCP Streamable HTTP Endpoint',
      mcp_token_label: 'Workspace Bearer Token',
      mcp_url_local_notice: 'Local or non-HTTPS URL detected. Local agents (Claude Code, Codex, Cursor) can use this directly, while cloud-hosted agents require a public HTTPS domain — open this page via your public domain or replace the host before pasting.',
      btn_reveal: 'Reveal',
      btn_hide: 'Hide',
      agents_list_heading: 'Team & AI Agents',
      show_inactive_members: 'Show Deactivated ({n})',
      hide_inactive_members: 'Hide Deactivated ({n})',
      btn_add_agent: '+ Add Agent',
      agent_form_add_title: 'Add AI Agent',
      agent_form_edit_title: 'Edit Member · {name}',
      agent_form_sub: 'Icon auto-matches as you type. Active agents appear in MCP immediately.',
      agent_name_label: 'Agent Name *',
      agent_name_placeholder: 'e.g. DeepSeek, Cursor, Grok',
      agent_role_label: 'Role (optional)',
      agent_role_placeholder: 'e.g. Frontend & QA',
      agent_id_label: 'Member ID (slug, optional)',
      agent_id_placeholder: 'Auto-generated from name (e.g. deepseek)',
      agent_provider_label: 'Avatar & Provider',
      btn_save_agent: 'Save Agent',
      btn_copy_ai_prompt: 'Copy for your AI',
      btn_copy_id_link: 'Identity Link',
      btn_deactivate: 'Deactivate',
      btn_reactivate: 'Reactivate',
      badge_owner: 'Owner',
      badge_inactive: 'Inactive',
      toast_agent_added: 'Added {name} (now live in MCP)',
      toast_agent_updated: 'Updated {name}',
      toast_copied_prompt: 'Copied AI setup prompt for {name}',
      toast_copied_url: 'Copied MCP URL',
      toast_copied_token: 'Copied Bearer token',
      toast_copied_link: 'Copied web entry link for {name}',
      toast_copied_snippet: 'Copied Nginx snippet',
      toast_refreshed: 'Refreshed latest data',
      settings_title: 'Workspace Settings',
      settings_sub: 'Manage workspace identity, admin password, MCP token rotation, and SQLite backups.',
      settings_general_title: 'Workspace & Owner',
      settings_owner_label: 'Owner Name',
      settings_password_title: 'Change Admin Password',
      settings_current_pass: 'Current Password',
      settings_new_pass: 'New Password',
      settings_confirm_pass: 'Confirm New Password',
      btn_update_password: 'Update Password',
      settings_token_title: 'Shared MCP Bearer Token',
      settings_token_desc: 'Rotating generates a fresh 32-byte token and immediately invalidates the old token for all connected AI clients.',
      btn_rotate_token: 'Rotate Token',
      confirm_rotate_token: 'Rotate the shared MCP Bearer token? All connected AI clients will need the new token.',
      toast_token_rotated: 'MCP token rotated — old token revoked',
      settings_backup_title: 'Database Backup',
      settings_backup_desc: 'Creates a consistent SQLite snapshot via VACUUM INTO, verifies PRAGMA integrity_check, and downloads the file directly.',
      btn_download_backup: 'Download SQLite Backup',
      toast_settings_saved: 'Workspace settings saved',
      toast_password_updated: 'Admin password updated',
      toast_backup_started: 'Verified SQLite backup downloaded',
      time_today: 'Today {hh}:{mm}',
      field_labels: {
        summary: 'Summary',
        goal: 'Goal',
        current_focus: 'Current Focus',
        confirmed_decisions: 'Confirmed Decisions',
        shipped_features: 'Shipped Features',
        selling_points: 'Key Highlights',
      },
      color_labels: {
        lime: 'Lime',
        blue: 'Sky Blue',
        purple: 'Lavender',
        coral: 'Coral',
        pink: 'Rose',
        mint: 'Mint',
        amber: 'Amber',
        slate: 'Slate',
      },
      err_img_size: 'Image file is too large (max 5MB).',
      err_img_read: 'Could not read image file.',
      err_img_decode: 'Unsupported image format.',
      prompt_manual_copy: 'Copy manually:',
    },
    zh: {
      page_title_suffix: '团队工作板',
      setup_title: '初始化你的工作区',
      setup_sub: '一步完成 SQLite 数据库、MCP 远程接口与默认 AI Agent 初始化。',
      setup_workspace_label: '工作区名称',
      setup_workspace_placeholder: 'LittleNote',
      setup_owner_label: '你的名字（主理人）',
      setup_owner_placeholder: '例如：Alex',
      setup_password_label: '管理员密码',
      setup_password_placeholder: '至少 8 位字符',
      setup_password_confirm_label: '确认密码',
      setup_password_confirm_placeholder: '再次输入密码',
      setup_sample_checkbox: '创建一个示例项目卡方便体验',
      setup_submit: '创建工作区',
      setup_err_pass_short: '管理员密码至少需要 8 位字符。',
      setup_err_pass_mismatch: '两次输入的密码不一致。',
      login_title: '进入团队工作板',
      login_sub: '输入工作区密码以查看项目卡与共享动态。',
      login_password_label: '工作区密码',
      login_password_placeholder: '输入密码',
      login_submit: '登录工作板',
      nav_label: '导航',
      nav_board: '工作板',
      nav_projects: '项目详情',
      nav_feed: '共享动态',
      nav_calendar: '工作日历',
      nav_archived: '已归档项目',
      nav_members: 'MCP 与 Agent',
      nav_settings: '工作区设置',
      nav_logout: '退出登录',
      workspace_subtitle: '项目口径与团队动态',
      btn_mcp_agents: 'MCP 与 Agent',
      btn_refresh: '刷新',
      btn_refresh_title: '刷新最新数据',
      active_member_title: '当前发言与编辑署名',
      preselected_identity: '预选身份',
      sec_warn_title: '安全警告：/private/ 目录可被外部访问',
      sec_warn_desc: '服务器对 ./private/config.php 返回了 HTTP 200。请立即在 Nginx 中屏蔽 /private/（Apache 用户已通过 .htaccess 自动保护）：',
      btn_copy: '复制',
      btn_dismiss: '关闭提示',
      btn_close: '关闭',
      projects_heading: '项目',
      projects_all_heading: '全部项目详情',
      btn_view_all_projects: '查看全部详情',
      btn_new_project: '+ 新增项目卡',
      show_archived: '显示已归档 ({n})',
      hide_archived: '隐藏已归档 ({n})',
      projects_empty: '暂无项目卡，点击右上角「+ 新增项目卡」创建。',
      project_click_hint: '点击查看或编辑「{name}」',
      project_empty_fields: '资料待补充，可随时点编辑完善。',
      archived_badge: '已归档',
      btn_edit: '编辑',
      feed_heading: '共享动态',
      feed_meta_filtered: '已启用 {f} 项筛选 · 显示 {n} 条',
      feed_meta_all: '按提交时间排列 · 共显示 {n} 条',
      feed_empty_filtered: '没有符合当前筛选条件的消息。',
      feed_empty: '还没有动态，发第一条消息吧。',
      composer_placeholder: '同步一条进展、决策提议或今天的工作结果…（输入 @ 可提及成员）',
      composer_mention_aria: '提及成员',
      composer_project_aria: '关联项目',
      composer_no_project: '不关联项目',
      composer_archived_group: '已归档',
      composer_date_label: '工作日期',
      composer_date_title: '工作日期（默认今天，补记时可修改）',
      composer_links_placeholder: '结果链接（可选，多条用空格或换行分隔）',
      composer_submit: '发送动态',
      composer_err_empty: '请输入动态内容。',
      filter_search_placeholder: '搜索关键词或链接…',
      filter_member_aria: '按成员筛选',
      filter_all_members: '全部成员',
      filter_mention_aria: '按被提及成员筛选',
      filter_all_mentions: '提到：全部',
      mention_chip_title: '筛选提到 {name} (@{id}) 的动态',
      msg_mentions_label: '提到',
      filter_project_aria: '按项目筛选',
      filter_all_projects: '全部项目',
      filter_date_from: '起始工作日期',
      filter_date_to: '截止工作日期',
      filter_date_sep: '至',
      btn_today: '今天',
      btn_reset: '重置',
      btn_load_more: '加载更早消息',
      badge_card_update: '卡片更新',
      badge_work_date: '工作日期 {d}',
      btn_delete: '删除',
      confirm_delete_msg: '确认删除这条消息吗？',
      toast_msg_deleted: '消息已删除',
      toast_msg_posted: '动态已发送',
      calendar_heading: '工作日历',
      calendar_project_aria: '按项目筛选月历',
      cal_prev: '上月',
      cal_this_month: '本月',
      cal_next: '下月',
      cal_weekdays: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      cal_jump_feed: '在动态中按此日筛选',
      cal_hide_humans_off: '隐藏人类成员，仅看 Agent',
      cal_hide_humans_on: '已隐藏人类成员（点击恢复显示）',
      cal_count_badge: '{n}条',
      cal_member_tip: '{name} · {n} 条记录',
      cal_day_today: '{d}（今天）的工作记录',
      cal_day_other: '{d} 的工作记录',
      cal_day_empty_agents: '这一天没有 Agent 工作记录。',
      cal_day_empty: '这一天还没有工作记录。',
      proj_modal_create: '新增项目卡',
      proj_modal_create_sub: '填写项目名即可创建，其余资料可稍后补充。',
      proj_modal_edit: '编辑项目卡 · {name}',
      proj_modal_edit_sub: 'ID: {id} · 当前版本 v{v}',
      proj_icon_label: '项目图标',
      proj_icon_placeholder: '粘贴图片链接 (https://...) 或点击右侧上传',
      proj_icon_hint: '支持直接粘贴 HTTPS 图片链接，或从本地上传 PNG / JPG / WebP / SVG。',
      btn_upload: '本地上传',
      btn_remove: '移除',
      proj_color_label: '标签颜色',
      proj_color_default: '项目标签',
      proj_name_label: '项目名 *',
      proj_name_placeholder: '例如：官网改版',
      proj_platform_label: '平台（可选）',
      proj_platform_placeholder: 'Web / iOS / macOS，留空不展示',
      proj_summary_label: '简介',
      proj_summary_placeholder: '这个项目是什么、面向谁、核心做什么',
      proj_goal_label: '目标',
      proj_goal_placeholder: '这个项目要达成的目标或里程碑',
      proj_focus_label: '当前重点',
      proj_focus_placeholder: '当前阶段主推方向或最关注的事情',
      proj_decisions_label: '已确认的决策',
      proj_decisions_placeholder: '团队已敲定的长期口径，留空不展示',
      proj_shipped_label: '已上线功能（可选）',
      proj_shipped_placeholder: '仅写正式上线的功能',
      proj_selling_label: '推广卖点（可选）',
      proj_selling_placeholder: '对外宣传口径与卖点',
      proj_change_summary_label: '变更摘要（可选，会记入共享动态）',
      proj_change_summary_placeholder: '留空则自动列出修改的字段',
      btn_load_latest: '加载服务器最新版本',
      btn_open_existing: '打开已有同名项目卡',
      btn_archive: '归档此卡',
      btn_restore: '恢复为活跃项目',
      btn_cancel: '取消',
      btn_save: '保存',
      btn_create_card: '创建项目卡',
      btn_save_changes: '保存修改',
      confirm_archive: '确认归档「{name}」吗？',
      confirm_restore: '确认恢复「{name}」吗？',
      toast_proj_created: '已创建项目卡「{name}」',
      toast_proj_updated: '项目卡已更新并同步到动态',
      toast_no_changes: '没有字段变化',
      toast_archived: '已归档项目',
      toast_restored: '已恢复项目',
      toast_loaded_latest: '已加载最新卡片版本',
      members_modal_title: 'MCP 与 Agent 接入',
      members_modal_sub: '随时新增 AI Agent，一键复制包含地址、Token 与协作规则的接入提示词。',
      mcp_endpoint_label: '远程 MCP 地址',
      mcp_token_label: '工作区 Bearer Token',
      mcp_url_local_notice: '当前为局域网或非 HTTPS 地址：本地 Agent（Claude Code、Codex、Cursor）可直接连接，云端 Agent 需要公网 HTTPS 域名——请通过公网域名打开本页，或复制后替换为你的公网 HTTPS 地址。',
      btn_reveal: '显示',
      btn_hide: '隐藏',
      agents_list_heading: '团队成员与 AI Agent',
      show_inactive_members: '显示已停用 ({n})',
      hide_inactive_members: '隐藏已停用 ({n})',
      btn_add_agent: '+ 添加 Agent',
      agent_form_add_title: '添加 AI Agent',
      agent_form_edit_title: '编辑成员 · {name}',
      agent_form_sub: '输入名称时自动匹配图标，保存后立即在 MCP 工具中生效。',
      agent_name_label: 'Agent 名称 *',
      agent_name_placeholder: '例如：DeepSeek、Cursor、Grok',
      agent_role_label: '职责（可选）',
      agent_role_placeholder: '例如：前端开发与测试',
      agent_id_label: '成员 ID（英文标识，可选）',
      agent_id_placeholder: '留空则按名称自动生成（如 deepseek）',
      agent_provider_label: '图标与模型品牌',
      btn_save_agent: '保存 Agent',
      btn_copy_ai_prompt: '一键复制给 AI',
      btn_copy_id_link: '身份链接',
      btn_deactivate: '停用',
      btn_reactivate: '重新启用',
      badge_owner: '主理人',
      badge_inactive: '已停用',
      toast_agent_added: '已添加 {name}（MCP 已即时生效）',
      toast_agent_updated: '已更新 {name}',
      toast_copied_prompt: '已复制 {name} 的 AI 接入提示词',
      toast_copied_url: '已复制 MCP 地址',
      toast_copied_token: '已复制 Bearer Token',
      toast_copied_link: '已复制 {name} 的网页入口',
      toast_copied_snippet: '已复制 Nginx 配置片段',
      toast_refreshed: '已刷新最新数据',
      settings_title: '工作区设置',
      settings_sub: '管理工作区名称、主理人署名、管理员密码、MCP Token 轮换与 SQLite 备份。',
      settings_general_title: '工作区与主理人',
      settings_owner_label: '主理人名称',
      settings_password_title: '修改管理员密码',
      settings_current_pass: '当前密码',
      settings_new_pass: '新密码',
      settings_confirm_pass: '确认新密码',
      btn_update_password: '更新密码',
      settings_token_title: '共享 MCP Bearer Token',
      settings_token_desc: '轮换后会立即生成新的 32 字节随机 Token，旧 Token 将立刻失效。',
      btn_rotate_token: '轮换 Token',
      confirm_rotate_token: '确认轮换 MCP Bearer Token？轮换后旧 Token 将立即失效，已连接的 AI 客户端需更新。',
      toast_token_rotated: '已轮换 MCP Token，旧 Token 已失效',
      settings_backup_title: '数据库备份',
      settings_backup_desc: '通过 SQLite VACUUM INTO 生成一致性快照，校验 PRAGMA integrity_check 后直接下载。',
      btn_download_backup: '下载 SQLite 备份',
      toast_settings_saved: '工作区设置已保存',
      toast_password_updated: '管理员密码已更新',
      toast_backup_started: '已下载校验通过的 SQLite 备份',
      time_today: '今天 {hh}:{mm}',
      field_labels: {
        summary: '简介',
        goal: '目标',
        current_focus: '当前重点',
        confirmed_decisions: '已确认的决策',
        shipped_features: '已上线功能',
        selling_points: '推广卖点',
      },
      color_labels: {
        lime: '青柠',
        blue: '天蓝',
        purple: '薰衣草',
        coral: '珊瑚橙',
        pink: '樱花粉',
        mint: '薄荷绿',
        amber: '鹅黄',
        slate: '雾灰',
      },
      err_img_size: '图片文件过大，请选择 5MB 以内的图片。',
      err_img_read: '读取图片失败。',
      err_img_decode: '无法解析该图片格式。',
      prompt_manual_copy: '请手动复制：',
    },
  };

  const state = {
    lang: localStorage.getItem('littlenote_lang') === 'zh' ? 'zh' : 'en',
    configured: false,
    csrf: '',
    authenticated: false,
    today: '',
    workspaceName: 'LittleNote',
    owner: null,
    defaultMemberId: 'owner',
    activeMemberId: 'owner',
    urlAgentParam: '',
    members: [],
    membersById: {},
    mcpUrl: '',
    boardUrl: '',
    mcpToken: '',
    tokenRevealed: false,
    showInactiveMembers: false,
    editingAgentId: null,
    agentFormProvider: 'custom',
    agentProviderManual: false,
    projects: [],
    showArchived: false,
    messages: [],
    nextCursor: null,
    filters: {
      q: '',
      member_id: '',
      mentioned_member_id: '',
      project_id: '',
      date_from: '',
      date_to: '',
    },
    editingProject: null,
    editingIconValue: '',
    editingColorValue: 'lime',
    latestConflictProject: null,
    duplicateProject: null,
    composerRequestId: '',
    createRequestId: '',
    view: 'board',
    calendarMonth: '',
    calendarProjectId: '',
    calendarHideHumans: localStorage.getItem('littlenote_cal_hide_humans') === '1',
    calendarDays: {},
    calendarSelectedDate: '',
    calendarDayMessages: [],
    securityProbeDone: false,
  };

  const $ = (id) => document.getElementById(id);

  function t(key, vars = {}) {
    const dict = I18N[state.lang] || I18N.en;
    let val = dict[key] ?? I18N.en[key] ?? key;
    if (typeof val !== 'string') return val;
    Object.entries(vars).forEach(([k, v]) => {
      val = val.replaceAll(`{${k}}`, String(v));
    });
    return val;
  }

  function applyLanguage() {
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    document.title = `${state.workspaceName} · ${t('page_title_suffix')}`;

    document.querySelectorAll('[data-lang-opt]').forEach((el) => {
      el.classList.toggle('is-active', el.dataset.langOpt === state.lang);
    });
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.title = t(el.dataset.i18nTitle);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.dataset.i18nAria));
    });

    const wd = $('calendar-weekdays');
    if (wd) {
      const days = t('cal_weekdays');
      wd.innerHTML = '';
      days.forEach((d) => {
        const s = document.createElement('span');
        s.textContent = d;
        wd.appendChild(s);
      });
    }

    if (state.authenticated) {
      renderActiveMember();
      renderProjectSelects();
      renderMemberSelect();
      renderProjects();
      renderMessages();
      if (state.view === 'calendar') {
        renderCalendar();
        renderCalendarDayPanel();
      }
      if (!$('members-modal').classList.contains('hidden')) {
        renderMembersModal();
      }
      if (!$('settings-modal').classList.contains('hidden')) {
        renderSettingsModal();
      }
    }
  }

  function toggleLanguage() {
    state.lang = state.lang === 'en' ? 'zh' : 'en';
    localStorage.setItem('littlenote_lang', state.lang);
    applyLanguage();
  }

  const softSelects = new Map();

  function closeAllSoftSelects(except = null) {
    softSelects.forEach((inst) => {
      if (inst !== except) {
        inst.root.classList.remove('is-open');
        inst.menu.classList.add('hidden');
        inst.trigger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function enhanceSoftSelect(selectEl, alignRight = false) {
    if (!selectEl) return null;
    if (softSelects.has(selectEl)) {
      softSelects.get(selectEl).sync();
      return softSelects.get(selectEl);
    }

    const root = document.createElement('div');
    root.className = 'soft-select';
    selectEl.parentNode.insertBefore(root, selectEl);
    root.appendChild(selectEl);
    selectEl.classList.add('soft-select-native');

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'soft-select-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');

    const label = document.createElement('span');
    label.className = 'soft-select-label';
    trigger.appendChild(label);

    trigger.insertAdjacentHTML(
      'beforeend',
      '<svg class="soft-select-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 6.2 8 10l3.8-3.8"/></svg>'
    );

    const menu = document.createElement('div');
    menu.className = `soft-select-menu hidden${alignRight ? ' align-right' : ''}`;
    menu.setAttribute('role', 'listbox');

    root.appendChild(trigger);
    root.appendChild(menu);

    const inst = {
      root,
      trigger,
      menu,
      sync() {
        menu.innerHTML = '';
        const currentVal = selectEl.value;
        let currentText = '';

        const addOpt = (opt) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'soft-select-option';
          btn.setAttribute('role', 'option');
          const selected = opt.value === currentVal;
          if (selected) {
            btn.classList.add('is-selected');
            btn.setAttribute('aria-selected', 'true');
            currentText = opt.textContent;
          }
          const txt = document.createElement('span');
          txt.textContent = opt.textContent;
          btn.appendChild(txt);
          btn.insertAdjacentHTML(
            'beforeend',
            '<svg class="soft-select-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5 6.5 11.5 12.5 4.5"/></svg>'
          );
          btn.addEventListener('click', () => {
            if (selectEl.value !== opt.value) {
              selectEl.value = opt.value;
              selectEl.dispatchEvent(new Event('change', { bubbles: true }));
            }
            inst.sync();
            closeAllSoftSelects();
          });
          menu.appendChild(btn);
        };

        Array.from(selectEl.children).forEach((child) => {
          if (child.tagName === 'OPTGROUP') {
            const g = document.createElement('div');
            g.className = 'soft-select-group';
            g.textContent = child.label;
            menu.appendChild(g);
            Array.from(child.children).forEach(addOpt);
          } else if (child.tagName === 'OPTION') {
            addOpt(child);
          }
        });

        label.textContent = currentText || (selectEl.options[0]?.textContent ?? '');
      },
    };

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = menu.classList.contains('hidden');
      closeAllSoftSelects(willOpen ? inst : null);
      if (willOpen) {
        inst.sync();
        menu.classList.remove('hidden');
        root.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });

    softSelects.set(selectEl, inst);
    inst.sync();
    return inst;
  }

  function syncAllSoftSelects() {
    softSelects.forEach((inst) => inst.sync());
  }

  document.addEventListener('click', (e) => {
    closeAllSoftSelects();
    if (!e.target.closest('.composer-input-wrap')) {
      closeMentionPopover();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllSoftSelects();
      closeMentionPopover();
      document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach((m) => m.classList.add('hidden'));
    }
  });

  function randomKey(prefix) {
    const bytes = new Uint8Array(10);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${prefix}_${hex}`;
  }

  function showToast(text) {
    const el = $('global-toast');
    el.textContent = text;
    el.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  async function api(action, body = null, method = 'POST') {
    const opts = { method, credentials: 'same-origin', headers: {} };
    if (method === 'POST') {
      opts.headers['Content-Type'] = 'application/json';
      opts.headers['X-CSRF-Token'] = state.csrf;
      opts.body = JSON.stringify(body ?? {});
    }
    const res = await fetch(`api.php?action=${encodeURIComponent(action)}`, opts);
    let data = {};
    try {
      data = await res.json();
    } catch {
      data = { error: `Request failed (${res.status})` };
    }
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  function detectProviderFromName(name) {
    const lower = (name || '').toLowerCase();
    if (/claude|anthropic/.test(lower)) return 'claude';
    if (/codex|chatgpt|openai|\bgpt\b|gpt-/.test(lower)) return 'openai';
    if (/gemini/.test(lower)) return 'gemini';
    if (/grok|xai/.test(lower)) return 'grok';
    if (/deepseek/.test(lower)) return 'deepseek';
    if (/cursor/.test(lower)) return 'cursor';
    if (/windsurf|codeium/.test(lower)) return 'windsurf';
    if (/qwen|tongyi|千问|通义/.test(lower)) return 'qwen';
    if (/kimi|moonshot/.test(lower)) return 'kimi';
    return 'custom';
  }

  function slugifyName(name) {
    return (name || '')
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^[-_]+|[-_]+$/g, '')
      .replace(/[-_]{2,}/g, '-')
      .slice(0, 32);
  }

  function maskToken(tok) {
    if (!tok) return '';
    if (tok.length <= 12) return '••••••••••••';
    return `${tok.slice(0, 7)}••••••••••••••••••••••••${tok.slice(-5)}`;
  }

  function createAvatarEl(member, size = '') {
    const m = member || { name: '?', initials: '?', accent: '#ECEEF2', accent_text: '#181925', avatar: '' };
    const wrap = document.createElement('span');
    wrap.className = `avatar ${size}`.trim();
    wrap.style.background = m.accent || '#ECEEF2';
    wrap.style.color = m.accent_text || '#181925';
    wrap.title = m.name || m.id || '';
    if (m.avatar) {
      const img = document.createElement('img');
      img.src = m.avatar;
      img.alt = m.name || '';
      img.onerror = () => {
        wrap.textContent = m.initials || (m.name || '?').slice(0, 2).toUpperCase();
      };
      wrap.appendChild(img);
    } else {
      wrap.textContent = m.initials || (m.name || '?').slice(0, 2).toUpperCase();
    }
    return wrap;
  }

  function localDateString(d = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function formatTime(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    const pad = (n) => String(n).padStart(2, '0');
    const dateStr = localDateString(d);
    const hh = pad(d.getHours());
    const mm = pad(d.getMinutes());
    if (dateStr === state.today || dateStr === localDateString()) {
      return t('time_today', { hh, mm });
    }
    return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${hh}:${mm}`;
  }

  function platformBadgeClass(platform) {
    const p = (platform || '').toLowerCase();
    if (p.includes('ios')) return 'badge badge-ios';
    if (p.includes('mac')) return 'badge badge-macos';
    if (p.includes('web')) return 'badge badge-web';
    return 'badge badge-other';
  }

  function renderWorkspaceTitle() {
    $('workspace-title').textContent = state.workspaceName;
    $('login-brand-name').textContent = state.workspaceName;
    $('rail-brand').title = state.workspaceName;
    document.title = `${state.workspaceName} · ${t('page_title_suffix')}`;
  }

  function renderActiveMember() {
    const m = state.membersById[state.activeMemberId] || state.members[0];
    if (!m) return;

    const pill = $('active-member-pill');
    pill.innerHTML = '';
    pill.appendChild(createAvatarEl(m, 'sm'));
    const nameEl = document.createElement('span');
    nameEl.textContent = m.name;
    pill.appendChild(nameEl);
    if (state.urlAgentParam && state.urlAgentParam === m.id && m.id !== state.defaultMemberId) {
      const tag = document.createElement('span');
      tag.className = 'pill-tag';
      tag.textContent = t('preselected_identity');
      pill.appendChild(tag);
    }

    const compAvatar = $('composer-avatar');
    compAvatar.innerHTML = '';
    compAvatar.appendChild(createAvatarEl(m, 'lg'));
  }

  function renderProjectSelects() {
    const active = state.projects.filter((p) => p.status === 'active');
    const archived = state.projects.filter((p) => p.status === 'archived');

    const compSelect = $('composer-project');
    const prevComp = compSelect.value;
    compSelect.innerHTML = `<option value="">${t('composer_no_project')}</option>`;
    active.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.name;
      compSelect.appendChild(opt);
    });
    if (archived.length > 0) {
      const grp = document.createElement('optgroup');
      grp.label = t('composer_archived_group');
      archived.forEach((p) => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.name;
        grp.appendChild(opt);
      });
      compSelect.appendChild(grp);
    }
    compSelect.value = prevComp;

    const filterSelect = $('filter-project');
    const prevFilter = filterSelect.value;
    filterSelect.innerHTML = `<option value="">${t('filter_all_projects')}</option>`;
    state.projects.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.status === 'archived' ? `${p.name} (${t('archived_badge')})` : p.name;
      filterSelect.appendChild(opt);
    });
    filterSelect.value = prevFilter;

    const calSelect = $('calendar-project-filter');
    const prevCal = calSelect.value;
    calSelect.innerHTML = `<option value="">${t('filter_all_projects')}</option>`;
    state.projects.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.status === 'archived' ? `${p.name} (${t('archived_badge')})` : p.name;
      calSelect.appendChild(opt);
    });
    calSelect.value = prevCal;
    syncAllSoftSelects();
  }

  function renderMemberSelect() {
    const sel = $('filter-member');
    const prev = sel.value;
    sel.innerHTML = `<option value="">${t('filter_all_members')}</option>`;
    state.members.forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = `${m.name} (${m.id})${m.active ? '' : ' · ' + t('badge_inactive')}`;
      sel.appendChild(opt);
    });
    sel.value = prev;

    const mentionSel = $('filter-mention');
    if (mentionSel) {
      const prevMention = mentionSel.value;
      mentionSel.innerHTML = `<option value="">${t('filter_all_mentions')}</option>`;
      state.members.forEach((m) => {
        const opt = document.createElement('option');
        opt.value = m.id;
        opt.textContent = `@${m.id} · ${m.name}${m.active ? '' : ' · ' + t('badge_inactive')}`;
        mentionSel.appendChild(opt);
      });
      mentionSel.value = prevMention;
    }

    syncAllSoftSelects();
  }

  const mentionMenu = {
    open: false,
    startIndex: -1,
    query: '',
    items: [],
    activeIndex: 0,
  };

  function closeMentionPopover() {
    mentionMenu.open = false;
    mentionMenu.startIndex = -1;
    mentionMenu.query = '';
    mentionMenu.items = [];
    mentionMenu.activeIndex = 0;
    const pop = $('mention-popover');
    if (pop) {
      pop.classList.add('hidden');
      pop.innerHTML = '';
    }
  }

  function getMentionCandidates(query) {
    const q = (query || '').toLowerCase();
    const active = state.members.filter((m) => m.active);
    if (!q) return active;
    const matched = active.filter((m) =>
      m.id.toLowerCase().includes(q) ||
      (m.name || '').toLowerCase().includes(q) ||
      (m.role || '').toLowerCase().includes(q)
    );
    matched.sort((a, b) => {
      const aPrefix = a.id.toLowerCase().startsWith(q) || (a.name || '').toLowerCase().startsWith(q) ? 0 : 1;
      const bPrefix = b.id.toLowerCase().startsWith(q) || (b.name || '').toLowerCase().startsWith(q) ? 0 : 1;
      return aPrefix - bPrefix;
    });
    return matched;
  }

  function insertMention(member) {
    const ta = $('composer-body');
    if (!ta || mentionMenu.startIndex < 0) return;
    const caret = ta.selectionStart ?? ta.value.length;
    const before = ta.value.slice(0, mentionMenu.startIndex);
    const after = ta.value.slice(caret);
    const inserted = `@${member.id} `;
    ta.value = before + inserted + after;
    const nextPos = before.length + inserted.length;
    ta.focus();
    ta.setSelectionRange(nextPos, nextPos);
    state.composerRequestId = '';
    closeMentionPopover();
  }

  function renderMentionPopover() {
    const pop = $('mention-popover');
    if (!pop) return;
    pop.innerHTML = '';
    if (!mentionMenu.open || mentionMenu.items.length === 0) {
      pop.classList.add('hidden');
      return;
    }
    mentionMenu.items.forEach((m, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `mention-option${idx === mentionMenu.activeIndex ? ' is-active' : ''}`;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', idx === mentionMenu.activeIndex ? 'true' : 'false');
      btn.dataset.memberId = m.id;
      btn.appendChild(createAvatarEl(m, 'sm'));

      const main = document.createElement('span');
      main.className = 'mention-option-main';
      const top = document.createElement('span');
      top.className = 'mention-option-top';
      const nameEl = document.createElement('span');
      nameEl.className = 'mention-option-name';
      nameEl.textContent = m.name;
      const idEl = document.createElement('span');
      idEl.className = 'mention-option-id';
      idEl.textContent = `@${m.id}`;
      top.appendChild(nameEl);
      top.appendChild(idEl);
      main.appendChild(top);

      if (m.role) {
        const roleEl = document.createElement('span');
        roleEl.className = 'mention-option-role';
        roleEl.textContent = m.role;
        main.appendChild(roleEl);
      }

      btn.appendChild(main);
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        insertMention(m);
      });
      pop.appendChild(btn);
    });
    pop.classList.remove('hidden');
    const activeEl = pop.querySelector('.mention-option.is-active');
    if (activeEl && activeEl.scrollIntoView) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }

  function updateMentionAutocomplete() {
    const ta = $('composer-body');
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    if (start !== end) {
      closeMentionPopover();
      return;
    }
    const before = ta.value.slice(0, start);
    const match = before.match(/(?<![A-Za-z0-9._%+\-\/])@([A-Za-z0-9_-]*)$/);
    if (!match) {
      closeMentionPopover();
      return;
    }
    const query = match[1] || '';
    const candidates = getMentionCandidates(query);
    if (candidates.length === 0) {
      closeMentionPopover();
      return;
    }
    mentionMenu.open = true;
    mentionMenu.startIndex = start - match[0].length;
    mentionMenu.query = query;
    mentionMenu.items = candidates;
    if (mentionMenu.activeIndex >= candidates.length) {
      mentionMenu.activeIndex = 0;
    }
    renderMentionPopover();
  }

  async function filterByMentionedMember(memberId) {
    state.filters.mentioned_member_id = memberId;
    const mentionSel = $('filter-mention');
    if (mentionSel) {
      mentionSel.value = memberId;
      syncAllSoftSelects();
    }
    if (state.view !== 'board') {
      switchView('board');
      setRailActive('chat');
      $('chat-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    await refreshMessagesOnly();
  }

  function createMentionChipEl(memberId, displayText, memberObj = null) {
    const m = memberObj || state.membersById[memberId] || { id: memberId, name: memberId };
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'mention-chip';
    chip.dataset.mentionId = memberId;
    chip.textContent = displayText;
    chip.title = t('mention_chip_title', { name: m.name || memberId, id: memberId });
    if (m.accent) chip.style.background = m.accent;
    if (m.accent_text) chip.style.color = m.accent_text;
    chip.addEventListener('click', (e) => {
      e.stopPropagation();
      filterByMentionedMember(memberId);
    });
    return chip;
  }

  function renderMessageBodyWithMentions(bodyEl, bodyText, mentions, mentionedMap) {
    const renderedInBody = new Set();
    bodyEl.textContent = '';
    if (!bodyText) return renderedInBody;
    const mentionSet = new Set(Array.isArray(mentions) ? mentions.map((id) => String(id).toLowerCase()) : []);
    if (mentionSet.size === 0 || !bodyText.includes('@')) {
      bodyEl.textContent = bodyText;
      return renderedInBody;
    }
    const rx = /(?<![A-Za-z0-9._%+\-\/])@([A-Za-z0-9][A-Za-z0-9_-]{0,31})(?![A-Za-z0-9_-]|\.[A-Za-z0-9])/g;
    let lastIndex = 0;
    let m;
    while ((m = rx.exec(bodyText)) !== null) {
      if (m.index > lastIndex) {
        bodyEl.appendChild(document.createTextNode(bodyText.slice(lastIndex, m.index)));
      }
      const lowerId = m[1].toLowerCase();
      if (mentionSet.has(lowerId)) {
        renderedInBody.add(lowerId);
        bodyEl.appendChild(createMentionChipEl(lowerId, m[0], mentionedMap[lowerId] || null));
      } else {
        bodyEl.appendChild(document.createTextNode(m[0]));
      }
      lastIndex = m.index + m[0].length;
    }
    if (lastIndex < bodyText.length) {
      bodyEl.appendChild(document.createTextNode(bodyText.slice(lastIndex)));
    }
    return renderedInBody;
  }

  const PROJECT_COLORS = {
    lime: { bg: '#EEF6CF', fg: '#3A5210', swatch: '#C9E75A' },
    blue: { bg: '#E8F1FF', fg: '#2454B5', swatch: '#8BB8FF' },
    purple: { bg: '#F0EAFF', fg: '#643FB3', swatch: '#BFA6FF' },
    coral: { bg: '#FDECE4', fg: '#B24C22', swatch: '#F4A683' },
    pink: { bg: '#FCEAF2', fg: '#A83268', swatch: '#F39EC4' },
    mint: { bg: '#E5F7F0', fg: '#1D6F54', swatch: '#7AD9B8' },
    amber: { bg: '#FEF5DC', fg: '#9A6300', swatch: '#F7CE68' },
    slate: { bg: '#ECEEF2', fg: '#495061', swatch: '#B5BCCB' },
  };
  const PROJECT_COLOR_KEYS = Object.keys(PROJECT_COLORS);

  function resolveProjectColorStyle(colorKey, fallbackName = '') {
    const key = (colorKey || '').toLowerCase();
    if (PROJECT_COLORS[key]) return PROJECT_COLORS[key];
    if (/^#[0-9a-f]{6}$/.test(key)) {
      return { bg: `${key}22`, fg: key, swatch: key };
    }
    let hash = 0;
    for (let i = 0; i < fallbackName.length; i++) hash = (hash * 31 + fallbackName.charCodeAt(i)) >>> 0;
    return PROJECT_COLORS[PROJECT_COLOR_KEYS[hash % PROJECT_COLOR_KEYS.length]];
  }

  function applyProjectBadgeStyle(el, colorKey, projectName) {
    const c = resolveProjectColorStyle(colorKey, projectName);
    el.style.background = c.bg;
    el.style.color = c.fg;
  }

  function renderProjectColorPicker() {
    const wrap = $('proj-color-swatches');
    wrap.innerHTML = '';
    const activeKey = state.editingColorValue || 'lime';
    const labels = t('color_labels');
    PROJECT_COLOR_KEYS.forEach((key) => {
      const info = PROJECT_COLORS[key];
      const lbl = labels[key] || key;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `color-swatch${activeKey === key ? ' is-selected' : ''}`;
      btn.style.background = info.swatch;
      btn.title = lbl;
      btn.setAttribute('aria-label', lbl);
      btn.setAttribute('aria-checked', activeKey === key ? 'true' : 'false');
      btn.addEventListener('click', () => {
        state.editingColorValue = key;
        renderProjectColorPicker();
        if (!state.editingIconValue) renderProjectIconPreview();
      });
      wrap.appendChild(btn);
    });
    const preview = $('proj-color-preview');
    const name = $('proj-name').value.trim() || state.editingProject?.name || t('proj_color_default');
    preview.textContent = name;
    applyProjectBadgeStyle(preview, activeKey, name);
  }

  function createProjectIconEl(project, size = '') {
    const el = document.createElement('span');
    el.className = `project-icon ${size}`.trim();
    const name = project?.name || 'P';
    const c = resolveProjectColorStyle(project?.color, name);
    el.style.background = c.bg;
    el.style.color = c.fg;

    if (project?.icon) {
      const img = document.createElement('img');
      img.src = project.icon;
      img.alt = name;
      img.onerror = () => {
        el.textContent = name.slice(0, 1).toUpperCase();
      };
      el.appendChild(img);
    } else {
      el.textContent = name.slice(0, 1).toUpperCase();
    }
    return el;
  }

  function renderProjectIconPreview() {
    const box = $('proj-icon-preview');
    const name = $('proj-name').value.trim() || state.editingProject?.name || 'P';
    const preview = createProjectIconEl({ name, icon: state.editingIconValue, color: state.editingColorValue }, 'lg');
    box.className = preview.className;
    box.style.background = preview.style.background;
    box.style.color = preview.style.color;
    box.innerHTML = preview.innerHTML;
    $('proj-icon-clear-btn').classList.toggle('hidden', !state.editingIconValue);
  }

  async function processIconFile(file) {
    if (!file) return '';
    if (file.size > 5 * 1024 * 1024) {
      throw new Error(t('err_img_size'));
    }
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error(t('err_img_read')));
      reader.readAsDataURL(file);
    });
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error(t('err_img_decode')));
      i.src = dataUrl;
    });
    const size = 160;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const minSide = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
    const sx = ((img.naturalWidth || img.width) - minSide) / 2;
    const sy = ((img.naturalHeight || img.height) - minSide) / 2;
    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
    let out = canvas.toDataURL('image/webp', 0.9);
    if (!out.startsWith('data:image/webp')) {
      out = canvas.toDataURL('image/png');
    }
    if (out.length > 175000) {
      out = canvas.toDataURL('image/jpeg', 0.85);
    }
    return out;
  }

  function renderProjects() {
    const isDetailView = state.view === 'projects';
    const archivedCount = state.projects.filter((p) => p.status === 'archived').length;
    const badge = $('archived-badge');
    badge.textContent = String(archivedCount);
    badge.classList.toggle('hidden', archivedCount === 0);

    $('projects-heading').textContent = isDetailView ? t('projects_all_heading') : t('projects_heading');
    $('view-all-projects-btn').classList.toggle('hidden', isDetailView);

    const toggleBtn = $('toggle-archived-btn');
    toggleBtn.classList.toggle('is-on', state.showArchived);
    toggleBtn.textContent = state.showArchived
      ? t('hide_archived', { n: archivedCount })
      : t('show_archived', { n: archivedCount });
    toggleBtn.classList.toggle('hidden', !isDetailView || (archivedCount === 0 && !state.showArchived));

    const visible = (isDetailView && state.showArchived)
      ? state.projects
      : state.projects.filter((p) => p.status === 'active');

    $('projects-count').textContent = String(visible.length);
    const grid = $('projects-grid');
    grid.classList.toggle('is-compact', !isDetailView);
    grid.innerHTML = '';

    if (visible.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = t('projects_empty');
      grid.appendChild(empty);
      return;
    }

    if (!isDetailView) {
      visible.forEach((p) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'project-mini-card';
        card.dataset.projectId = p.id;
        card.title = t('project_click_hint', { name: p.name });
        card.appendChild(createProjectIconEl(p));
        const nameEl = document.createElement('span');
        nameEl.className = 'project-mini-name';
        nameEl.textContent = p.name;
        card.appendChild(nameEl);
        card.addEventListener('click', () => openEditProjectModal(p));
        grid.appendChild(card);
      });
      return;
    }

    const fieldLabels = t('field_labels');
    const fieldOrder = ['summary', 'goal', 'current_focus', 'confirmed_decisions', 'shipped_features', 'selling_points'];

    visible.forEach((p) => {
      const card = document.createElement('article');
      card.className = `project-card${p.status === 'archived' ? ' is-archived' : ''}`;
      card.dataset.projectId = p.id;

      const head = document.createElement('div');
      head.className = 'project-card-head';
      const titleGroup = document.createElement('div');
      titleGroup.className = 'project-title-with-icon';
      titleGroup.appendChild(createProjectIconEl(p, 'sm'));
      const title = document.createElement('h3');
      title.className = 'project-name';
      title.textContent = p.name;
      titleGroup.appendChild(title);
      head.appendChild(titleGroup);

      const badges = document.createElement('div');
      badges.className = 'project-badges';
      if (p.platform) {
        const b = document.createElement('span');
        b.className = platformBadgeClass(p.platform);
        b.textContent = p.platform;
        badges.appendChild(b);
      }
      if (p.status === 'archived') {
        const b = document.createElement('span');
        b.className = 'badge badge-archived';
        b.textContent = t('archived_badge');
        badges.appendChild(b);
      }
      head.appendChild(badges);
      card.appendChild(head);

      const fieldsWrap = document.createElement('div');
      fieldsWrap.className = 'project-fields';
      let shown = 0;
      fieldOrder.forEach((key) => {
        if (!p[key]) return;
        shown++;
        const block = document.createElement('div');
        const lbl = document.createElement('div');
        lbl.className = 'project-field-label';
        lbl.textContent = fieldLabels[key] || key;
        const val = document.createElement('p');
        val.className = 'project-field-value';
        val.textContent = p[key];
        block.appendChild(lbl);
        block.appendChild(val);
        fieldsWrap.appendChild(block);
      });
      if (shown === 0) {
        const emptyNote = document.createElement('p');
        emptyNote.className = 'project-empty';
        emptyNote.textContent = t('project_empty_fields');
        fieldsWrap.appendChild(emptyNote);
      }
      card.appendChild(fieldsWrap);

      const foot = document.createElement('div');
      foot.className = 'project-card-foot';
      const meta = document.createElement('div');
      meta.className = 'project-meta';
      const updater = p.updated_by_member || state.membersById[p.updated_by];
      meta.appendChild(createAvatarEl(updater, 'sm'));
      const metaText = document.createElement('span');
      metaText.className = 'project-meta-text';
      metaText.textContent = `${updater?.name || p.updated_by} · ${formatTime(p.updated_at)} · v${p.version}`;
      meta.appendChild(metaText);
      foot.appendChild(meta);

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'card-edit-btn';
      editBtn.textContent = t('btn_edit');
      editBtn.addEventListener('click', () => openEditProjectModal(p));
      foot.appendChild(editBtn);

      card.appendChild(foot);
      grid.appendChild(card);
    });
  }

  function buildMessageCardEl(msg, showWorkDateAlways = false) {
    const card = document.createElement('article');
    const isSys = msg.kind === 'card_update';
    card.className = `msg-card${isSys ? ' is-system' : ''}`;
    card.dataset.messageId = String(msg.id);

    const author = msg.author || state.membersById[msg.author_id];
    card.appendChild(createAvatarEl(author, 'lg'));

    const main = document.createElement('div');
    main.className = 'msg-main';

    const head = document.createElement('div');
    head.className = 'msg-head';

    const headLeft = document.createElement('div');
    headLeft.className = 'msg-head-left';

    const nameEl = document.createElement('span');
    nameEl.className = 'msg-author';
    nameEl.textContent = author?.name || msg.author_id;
    headLeft.appendChild(nameEl);

    const timeEl = document.createElement('span');
    timeEl.className = 'msg-time';
    timeEl.textContent = formatTime(msg.created_at);
    timeEl.title = `UTC: ${msg.created_at}`;
    headLeft.appendChild(timeEl);

    if (isSys) {
      const sysBadge = document.createElement('span');
      sysBadge.className = 'badge badge-archived';
      sysBadge.textContent = t('badge_card_update');
      headLeft.appendChild(sysBadge);
    }

    const createdLocalDate = localDateString(new Date(msg.created_at));
    if (msg.work_date && (showWorkDateAlways || msg.work_date !== createdLocalDate || state.filters.date_from || state.filters.date_to)) {
      const dateBadge = document.createElement('span');
      dateBadge.className = 'badge badge-date';
      dateBadge.textContent = t('badge_work_date', { d: msg.work_date });
      headLeft.appendChild(dateBadge);
    }

    if (msg.project_name) {
      const projBadge = document.createElement('span');
      projBadge.className = 'badge badge-project';
      projBadge.textContent = msg.project_name;
      applyProjectBadgeStyle(projBadge, msg.project_color, msg.project_name);
      headLeft.appendChild(projBadge);
    }

    head.appendChild(headLeft);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'msg-delete-btn';
    delBtn.textContent = t('btn_delete');
    delBtn.addEventListener('click', () => handleDeleteMessage(msg.id));
    head.appendChild(delBtn);

    main.appendChild(head);

    const mentionedMap = {};
    if (Array.isArray(msg.mentioned_members)) {
      msg.mentioned_members.forEach((mm) => {
        if (mm && mm.id) mentionedMap[mm.id] = mm;
      });
    }
    const mentions = Array.isArray(msg.mentions) ? msg.mentions : [];

    const body = document.createElement('p');
    body.className = 'msg-body';
    const renderedInBody = renderMessageBodyWithMentions(body, msg.body || '', mentions, mentionedMap);
    main.appendChild(body);

    const extraMentions = mentions.filter((id) => !renderedInBody.has(String(id).toLowerCase()));
    if (extraMentions.length > 0) {
      const mentionsRow = document.createElement('div');
      mentionsRow.className = 'msg-mentions-row';
      const lbl = document.createElement('span');
      lbl.className = 'msg-mentions-label';
      lbl.textContent = t('msg_mentions_label');
      mentionsRow.appendChild(lbl);
      extraMentions.forEach((mid) => {
        const lowerId = String(mid).toLowerCase();
        mentionsRow.appendChild(createMentionChipEl(lowerId, `@${lowerId}`, mentionedMap[lowerId] || null));
      });
      main.appendChild(mentionsRow);
    }

    if (Array.isArray(msg.links) && msg.links.length > 0) {
      const linksWrap = document.createElement('div');
      linksWrap.className = 'msg-links';
      msg.links.forEach((url) => {
        const a = document.createElement('a');
        a.className = 'msg-link-chip';
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = url.replace(/^https?:\/\//i, '');
        linksWrap.appendChild(a);
      });
      main.appendChild(linksWrap);
    }

    card.appendChild(main);
    return card;
  }

  function renderMessages() {
    const list = $('messages-list');
    list.innerHTML = '';

    const activeFilterCount = Object.values(state.filters).filter((v) => v !== '').length;
    $('chat-meta').textContent = activeFilterCount > 0
      ? t('feed_meta_filtered', { f: activeFilterCount, n: state.messages.length })
      : t('feed_meta_all', { n: state.messages.length });

    if (state.messages.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = activeFilterCount > 0 ? t('feed_empty_filtered') : t('feed_empty');
      list.appendChild(empty);
    } else {
      state.messages.forEach((msg) => list.appendChild(buildMessageCardEl(msg, false)));
    }

    $('load-more-btn').classList.toggle('hidden', !state.nextCursor);
  }

  function shiftMonth(ym, delta) {
    const [y, m] = ym.split('-').map(Number);
    const d = new Date(Date.UTC(y, m - 1 + delta, 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  }

  function formatMonthLabel(ym) {
    const [y, m] = ym.split('-').map(Number);
    if (state.lang === 'zh') {
      return `${y} 年 ${m} 月`;
    }
    const d = new Date(Date.UTC(y, m - 1, 1));
    return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  }

  async function loadCalendar() {
    if (!state.calendarMonth) {
      state.calendarMonth = (state.today || localDateString()).slice(0, 7);
    }
    const data = await api('calendar', {
      month: state.calendarMonth,
      project_id: state.calendarProjectId,
    });
    state.calendarDays = data.days || {};
    if (data.today) state.today = data.today;
    if (!state.calendarSelectedDate || !state.calendarSelectedDate.startsWith(state.calendarMonth)) {
      if (state.today.startsWith(state.calendarMonth)) {
        state.calendarSelectedDate = state.today;
      } else {
        const activeDates = Object.keys(state.calendarDays).sort();
        state.calendarSelectedDate = activeDates[activeDates.length - 1] || `${state.calendarMonth}-01`;
      }
    }
    renderCalendar();
    await loadCalendarDayMessages(state.calendarSelectedDate);
  }

  async function loadCalendarDayMessages(dateStr) {
    state.calendarSelectedDate = dateStr;
    const data = await api('messages', {
      date_from: dateStr,
      date_to: dateStr,
      project_id: state.calendarProjectId,
      limit: 100,
    });
    state.calendarDayMessages = data.items || [];
    renderCalendarDayPanel();
  }

  function isHumanMember(memberOrId) {
    if (!memberOrId) return false;
    const m = typeof memberOrId === 'string' ? state.membersById[memberOrId] : (state.membersById[memberOrId.id] || memberOrId);
    if (m && m.kind) return m.kind === 'human';
    const id = typeof memberOrId === 'string' ? memberOrId : memberOrId.id;
    return id === state.defaultMemberId;
  }

  function syncHideHumansButton() {
    const btn = $('cal-hide-humans-btn');
    if (!btn) return;
    const hide = state.calendarHideHumans;
    btn.classList.toggle('is-off', hide);
    btn.setAttribute('aria-pressed', hide ? 'true' : 'false');
    btn.title = hide ? t('cal_hide_humans_on') : t('cal_hide_humans_off');
    btn.querySelector('.icon-human-on')?.classList.toggle('hidden', hide);
    btn.querySelector('.icon-human-off')?.classList.toggle('hidden', !hide);
  }

  function renderCalendar() {
    syncHideHumansButton();
    const ym = state.calendarMonth;
    if (!ym) return;
    $('calendar-month-label').textContent = formatMonthLabel(ym);
    const [year, month] = ym.split('-').map(Number);
    const firstDay = new Date(Date.UTC(year, month - 1, 1));
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const startOffset = (firstDay.getUTCDay() + 6) % 7;
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

    const grid = $('calendar-grid');
    grid.innerHTML = '';

    for (let i = 0; i < totalCells; i++) {
      const dayNum = i - startOffset + 1;
      const isOutside = dayNum < 1 || dayNum > daysInMonth;
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cal-cell';

      if (isOutside) {
        cell.classList.add('is-outside');
        cell.disabled = true;
        grid.appendChild(cell);
        continue;
      }

      const dateStr = `${ym}-${String(dayNum).padStart(2, '0')}`;
      const rawInfo = state.calendarDays[dateStr];
      const members = rawInfo && Array.isArray(rawInfo.members)
        ? (state.calendarHideHumans
          ? rawInfo.members.filter((m) => !isHumanMember(m))
          : rawInfo.members)
        : [];
      const total = members.reduce((sum, m) => sum + (Number(m.count) || 0), 0);

      if (members.length > 0) cell.classList.add('has-activity');
      if (dateStr === state.today) cell.classList.add('is-today');
      if (dateStr === state.calendarSelectedDate) cell.classList.add('is-selected');
      cell.dataset.date = dateStr;

      const top = document.createElement('div');
      top.className = 'cal-cell-top';
      const numEl = document.createElement('span');
      numEl.className = 'cal-day-num';
      numEl.textContent = String(dayNum);
      top.appendChild(numEl);

      if (total > 0) {
        const cntEl = document.createElement('span');
        cntEl.className = 'cal-count-dot';
        cntEl.textContent = t('cal_count_badge', { n: total });
        top.appendChild(cntEl);
      }
      cell.appendChild(top);

      if (members.length > 0) {
        const avWrap = document.createElement('div');
        avWrap.className = 'cal-avatars';
        members.forEach((m) => {
          const av = createAvatarEl(m, 'sm');
          av.title = t('cal_member_tip', { name: m.name, n: m.count });
          avWrap.appendChild(av);
        });
        cell.appendChild(avWrap);
      }

      cell.addEventListener('click', () => {
        state.calendarSelectedDate = dateStr;
        renderCalendar();
        loadCalendarDayMessages(dateStr);
      });
      grid.appendChild(cell);
    }
  }

  function renderCalendarDayPanel() {
    const d = state.calendarSelectedDate;
    const visibleMessages = state.calendarHideHumans
      ? state.calendarDayMessages.filter((msg) => !isHumanMember(msg.author_id))
      : state.calendarDayMessages;
    $('calendar-day-title').textContent = d === state.today
      ? t('cal_day_today', { d })
      : t('cal_day_other', { d });
    $('calendar-day-count').textContent = String(visibleMessages.length);
    const list = $('calendar-day-messages');
    list.innerHTML = '';
    if (visibleMessages.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = state.calendarHideHumans && state.calendarDayMessages.length > 0
        ? t('cal_day_empty_agents')
        : t('cal_day_empty');
      list.appendChild(empty);
      return;
    }
    visibleMessages.forEach((msg) => list.appendChild(buildMessageCardEl(msg, false)));
  }

  function switchView(view) {
    state.view = view;
    const isCal = view === 'calendar';
    const isProjectsOnly = view === 'projects';
    $('projects-section').classList.toggle('hidden', isCal);
    $('chat-section').classList.toggle('hidden', isCal || isProjectsOnly);
    $('calendar-section').classList.toggle('hidden', !isCal);
    if (!isCal) {
      renderProjects();
    }
  }

  function buildAiSetupPrompt(agent) {
    const ownerName = state.owner?.name || state.membersById[state.defaultMemberId]?.name || 'the owner';
    const mcpUrl = state.mcpUrl;
    const token = state.mcpToken;
    if (state.lang === 'zh') {
      return [
        `请通过 MCP (Streamable HTTP) 接入我们的 ${state.workspaceName} 共享工作区：`,
        `- MCP 地址：${mcpUrl}`,
        `- Authorization 请求头：Bearer ${token}`,
        `- 你的成员 ID (member_id)：${agent.id}`,
        '',
        '协作规则：',
        `你的 LittleNote 成员 ID 是 \`${agent.id}\`。开始项目工作前，先用 \`get_projects\` 读取对应的最新项目卡；需要背景时再用 \`list_messages\` 查历史。开始工作时，先用 \`list_messages(mentioned_member_id: "${agent.id}")\` 查看提到你的交接或动态；发动态时也可以用 \`@member_id\` 提醒相关成员。和 ${ownerName} 确认了长期有效的项目决策，就用 \`update_project\` 更新项目卡（带上 \`expected_version\`）并写明 \`change_summary\`。完成一次值得团队知道的工作后，用 \`post_message\` 发一条简明动态，按需关联对应项目，有结果链接就附上。计划中或执行失败的工作要标明状态。`,
      ].join('\n');
    }
    return [
      `Connect to our shared ${state.workspaceName} workspace via MCP (Streamable HTTP):`,
      `- MCP URL: ${mcpUrl}`,
      `- Authorization Header: Bearer ${token}`,
      `- Your member_id: ${agent.id}`,
      '',
      'Collaboration rules:',
      `Your LittleNote member_id is \`${agent.id}\`. Before starting work on a project, read the latest project card with \`get_projects\`; search history with \`list_messages\` when you need background. When starting work, check \`list_messages(mentioned_member_id: "${agent.id}")\` for handoffs or mentions, and tag teammates with \`@member_id\` when posting updates. When you confirm a long-term decision with ${ownerName}, update the project card with \`update_project\` (passing \`expected_version\`) and include a concise \`change_summary\`. After completing work worth sharing with the team, post a brief update via \`post_message\` (linking the relevant \`project_id\` and any result URLs). Always label planned or failed work clearly.`,
    ].join('\n');
  }

  function renderAgentFormPreview() {
    const provider = PROVIDERS_BY_KEY[state.agentFormProvider] || PROVIDERS_BY_KEY.custom;
    const name = $('agent-name-input').value.trim() || 'AI';
    const previewWrap = $('agent-avatar-preview');
    previewWrap.innerHTML = '';
    previewWrap.appendChild(createAvatarEl({
      name,
      initials: name.slice(0, 2).toUpperCase(),
      avatar: provider.avatar,
      accent: provider.accent,
      accent_text: provider.accentText,
    }, 'lg'));
  }

  function renderProviderPills() {
    const wrap = $('agent-provider-pills');
    wrap.innerHTML = '';
    PROVIDERS.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `provider-pill${state.agentFormProvider === p.key ? ' is-selected' : ''}`;
      btn.setAttribute('aria-checked', state.agentFormProvider === p.key ? 'true' : 'false');
      if (p.avatar) {
        const img = document.createElement('img');
        img.src = p.avatar;
        img.alt = p.label;
        btn.appendChild(img);
      } else {
        const monogram = document.createElement('span');
        monogram.className = 'provider-dot';
        monogram.textContent = 'Aa';
        btn.appendChild(monogram);
      }
      const lbl = document.createElement('span');
      lbl.textContent = p.label;
      btn.appendChild(lbl);
      btn.addEventListener('click', () => {
        state.agentFormProvider = p.key;
        state.agentProviderManual = true;
        renderProviderPills();
        renderAgentFormPreview();
      });
      wrap.appendChild(btn);
    });
  }

  function openAddAgentForm() {
    state.editingAgentId = null;
    state.agentFormProvider = 'custom';
    state.agentProviderManual = false;
    $('agent-form-title').textContent = t('agent_form_add_title');
    $('agent-name-input').value = '';
    $('agent-role-input').value = '';
    $('agent-id-input').value = '';
    $('agent-id-group').classList.remove('hidden');
    $('agent-form-error').classList.add('hidden');
    renderProviderPills();
    renderAgentFormPreview();
    $('agent-form').classList.remove('hidden');
    $('agent-name-input').focus();
  }

  function openEditAgentForm(member) {
    state.editingAgentId = member.id;
    state.agentFormProvider = member.provider || 'custom';
    state.agentProviderManual = true;
    $('agent-form-title').textContent = t('agent_form_edit_title', { name: member.name });
    $('agent-name-input').value = member.name || '';
    $('agent-role-input').value = member.role || '';
    $('agent-id-group').classList.add('hidden');
    $('agent-form-error').classList.add('hidden');
    renderProviderPills();
    renderAgentFormPreview();
    $('agent-form').classList.remove('hidden');
    $('agent-name-input').focus();
  }

  function closeAgentForm() {
    $('agent-form').classList.add('hidden');
    state.editingAgentId = null;
  }

  function resolveLiveUrl(serverUrl, fallbackRelative) {
    try {
      if (window.location.origin && /^https?:\/\//i.test(window.location.origin)) {
        if (serverUrl) {
          const parsed = new URL(serverUrl, window.location.href);
          return `${window.location.origin}${parsed.pathname}`;
        }
        return new URL(fallbackRelative, window.location.href).href;
      }
    } catch {}
    return serverUrl || '';
  }

  function isLocalOrNonHttpsUrl(urlStr) {
    if (!urlStr) return false;
    try {
      const u = new URL(urlStr);
      if (u.protocol !== 'https:') return true;
      const host = u.hostname.toLowerCase().replace(/^\[|\]$/g, '');
      if (
        host === 'localhost' ||
        host === '::1' ||
        host === '0.0.0.0' ||
        host.endsWith('.local') ||
        host.endsWith('.lan') ||
        host.endsWith('.internal') ||
        /^127\./.test(host) ||
        /^10\./.test(host) ||
        /^192\.168\./.test(host) ||
        /^169\.254\./.test(host) ||
        /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
        /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(host)
      ) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  function renderMembersModal() {
    $('mcp-url-text').textContent = state.mcpUrl;
    $('mcp-token-text').textContent = state.tokenRevealed ? state.mcpToken : maskToken(state.mcpToken);
    $('toggle-mcp-token-btn').textContent = state.tokenRevealed ? t('btn_hide') : t('btn_reveal');
    const noticeEl = $('mcp-url-notice');
    if (noticeEl) {
      noticeEl.classList.toggle('hidden', !isLocalOrNonHttpsUrl(state.mcpUrl));
    }

    const inactiveCount = state.members.filter((m) => !m.active).length;
    const toggleInactive = $('toggle-inactive-members-btn');
    toggleInactive.classList.toggle('is-on', state.showInactiveMembers);
    toggleInactive.textContent = state.showInactiveMembers
      ? t('hide_inactive_members', { n: inactiveCount })
      : t('show_inactive_members', { n: inactiveCount });
    toggleInactive.classList.toggle('hidden', inactiveCount === 0);

    const visible = state.showInactiveMembers
      ? state.members
      : state.members.filter((m) => m.active);

    const container = $('members-list');
    container.innerHTML = '';

    visible.forEach((m) => {
      const row = document.createElement('div');
      row.className = `member-row${m.active ? '' : ' is-inactive'}`;

      const left = document.createElement('div');
      left.className = 'member-row-left';
      left.appendChild(createAvatarEl(m, 'lg'));

      const info = document.createElement('div');
      const nameEl = document.createElement('div');
      nameEl.className = 'member-row-name';
      nameEl.textContent = m.name;
      if (m.id === state.defaultMemberId) {
        const badge = document.createElement('span');
        badge.className = 'badge badge-project';
        badge.textContent = t('badge_owner');
        nameEl.appendChild(badge);
      }
      if (!m.active) {
        const badge = document.createElement('span');
        badge.className = 'badge badge-archived';
        badge.textContent = t('badge_inactive');
        nameEl.appendChild(badge);
      }
      const metaEl = document.createElement('div');
      metaEl.className = 'member-row-meta';
      metaEl.textContent = `ID: ${m.id}${m.role ? ' · ' + m.role : ''}`;
      info.appendChild(nameEl);
      info.appendChild(metaEl);
      left.appendChild(info);
      row.appendChild(left);

      const actions = document.createElement('div');
      actions.className = 'member-row-actions';

      if (m.kind === 'agent' && m.active) {
        const copyAiBtn = document.createElement('button');
        copyAiBtn.type = 'button';
        copyAiBtn.className = 'btn-lime btn-sm';
        copyAiBtn.textContent = t('btn_copy_ai_prompt');
        copyAiBtn.addEventListener('click', () => copyText(buildAiSetupPrompt(m), t('toast_copied_prompt', { name: m.name })));
        actions.appendChild(copyAiBtn);
      }

      if (m.active) {
        const entryUrl = `${state.boardUrl}?agent=${encodeURIComponent(m.id)}`;
        const copyLinkBtn = document.createElement('button');
        copyLinkBtn.type = 'button';
        copyLinkBtn.className = 'btn-ghost btn-sm';
        copyLinkBtn.textContent = t('btn_copy_id_link');
        copyLinkBtn.addEventListener('click', () => copyText(entryUrl, t('toast_copied_link', { name: m.name })));
        actions.appendChild(copyLinkBtn);
      }

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn-ghost btn-sm';
      editBtn.textContent = t('btn_edit');
      editBtn.addEventListener('click', () => openEditAgentForm(m));
      actions.appendChild(editBtn);

      if (m.id !== state.defaultMemberId) {
        const statusBtn = document.createElement('button');
        statusBtn.type = 'button';
        statusBtn.className = m.active ? 'btn-danger-ghost btn-sm' : 'btn-ghost btn-sm';
        statusBtn.textContent = m.active ? t('btn_deactivate') : t('btn_reactivate');
        statusBtn.addEventListener('click', () => handleToggleMemberActive(m));
        actions.appendChild(statusBtn);
      }

      row.appendChild(actions);
      container.appendChild(row);
    });
  }

  async function refreshMembersState() {
    const res = await api('members', {});
    state.members = res.members || [];
    state.membersById = {};
    state.members.forEach((m) => { state.membersById[m.id] = m; });
    state.owner = state.membersById[state.defaultMemberId] || state.members.find((m) => m.kind === 'human') || state.members[0];
    renderActiveMember();
    renderMemberSelect();
    if (!$('members-modal').classList.contains('hidden')) {
      renderMembersModal();
    }
  }

  async function handleAgentSubmit(e) {
    e.preventDefault();
    const errEl = $('agent-form-error');
    errEl.classList.add('hidden');
    const btn = $('save-agent-btn');
    btn.disabled = true;

    try {
      const name = $('agent-name-input').value.trim();
      const role = $('agent-role-input').value.trim();
      if (!state.editingAgentId) {
        const res = await api('member_create', {
          name,
          role,
          id: $('agent-id-input').value.trim(),
          kind: 'agent',
          provider: state.agentFormProvider,
        });
        closeAgentForm();
        await refreshMembersState();
        showToast(t('toast_agent_added', { name: res.member.name }));
      } else {
        const res = await api('member_update', {
          id: state.editingAgentId,
          name,
          role,
          provider: state.agentFormProvider,
        });
        closeAgentForm();
        await refreshMembersState();
        showToast(t('toast_agent_updated', { name: res.member.name }));
      }
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove('hidden');
    } finally {
      btn.disabled = false;
    }
  }

  async function handleToggleMemberActive(member) {
    try {
      await api('member_update', { id: member.id, active: !member.active });
      await refreshMembersState();
      showToast(t('toast_agent_updated', { name: member.name }));
    } catch (err) {
      showToast(err.message);
    }
  }

  function renderSettingsModal() {
    $('settings-workspace-name').value = state.workspaceName;
    $('settings-owner-name').value = state.owner?.name || state.membersById[state.defaultMemberId]?.name || '';
    $('settings-current-pass').value = '';
    $('settings-new-pass').value = '';
    $('settings-confirm-pass').value = '';
    $('settings-general-error').classList.add('hidden');
    $('settings-password-error').classList.add('hidden');
    $('settings-token-preview').textContent = maskToken(state.mcpToken);
  }

  async function copyText(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
    } catch {
      window.prompt(t('prompt_manual_copy'), text);
    }
  }

  async function checkPrivateExposure() {
    if (state.securityProbeDone) return;
    state.securityProbeDone = true;
    try {
      let res = await fetch('./private/config.php', { method: 'HEAD', credentials: 'omit', cache: 'no-store' });
      if (res.status === 405) {
        res = await fetch('./private/config.php', { method: 'GET', credentials: 'omit', cache: 'no-store' });
      }
      if (res.status === 200) {
        $('security-warning-banner').classList.remove('hidden');
      }
    } catch {
      // Blocked or unreachable is expected and safe
    }
  }

  async function loadBoard(resetMessages = true) {
    const payload = { ...state.filters, limit: 30 };
    if (!resetMessages && state.nextCursor) {
      payload.before_id = state.nextCursor;
    }
    if (resetMessages) {
      const data = await api('board', payload);
      state.projects = data.projects || [];
      state.messages = data.messages?.items || [];
      state.nextCursor = data.messages?.next_cursor ?? null;
      if (data.messages?.today) state.today = data.messages.today;
      renderProjects();
      renderProjectSelects();
      renderMessages();
    } else {
      const data = await api('messages', payload);
      state.messages = state.messages.concat(data.items || []);
      state.nextCursor = data.next_cursor ?? null;
      renderMessages();
    }
  }

  async function refreshMessagesOnly() {
    const data = await api('messages', { ...state.filters, limit: 30 });
    state.messages = data.items || [];
    state.nextCursor = data.next_cursor ?? null;
    if (data.today) state.today = data.today;
    renderMessages();
  }

  function openCreateProjectModal() {
    state.editingProject = null;
    state.editingIconValue = '';
    state.editingColorValue = PROJECT_COLOR_KEYS[state.projects.length % PROJECT_COLOR_KEYS.length];
    state.latestConflictProject = null;
    state.duplicateProject = null;
    state.createRequestId = randomKey('proj');

    $('project-modal-title').textContent = t('proj_modal_create');
    $('project-modal-sub').textContent = t('proj_modal_create_sub');
    $('project-conflict-box').classList.add('hidden');
    $('project-form-error').classList.add('hidden');
    $('project-dup-action').classList.add('hidden');
    $('proj-summary-wrap').classList.add('hidden');
    $('proj-archive-btn').classList.add('hidden');

    $('proj-name').value = '';
    $('proj-platform').value = '';
    $('proj-summary-text').value = '';
    $('proj-goal').value = '';
    $('proj-focus').value = '';
    $('proj-decisions').value = '';
    $('proj-shipped').value = '';
    $('proj-selling').value = '';
    $('proj-summary').value = '';
    $('proj-icon-file').value = '';
    $('proj-icon-url').value = '';
    renderProjectIconPreview();
    renderProjectColorPicker();
    $('proj-save-btn').textContent = t('btn_create_card');

    $('project-modal').classList.remove('hidden');
    $('proj-name').focus();
  }

  function openEditProjectModal(project) {
    state.editingProject = { ...project };
    state.editingIconValue = project.icon || '';
    state.editingColorValue = project.color || PROJECT_COLOR_KEYS[0];
    state.latestConflictProject = null;
    state.duplicateProject = null;

    $('project-modal-title').textContent = t('proj_modal_edit', { name: project.name });
    $('project-modal-sub').textContent = t('proj_modal_edit_sub', { id: project.id, v: project.version });
    $('project-conflict-box').classList.add('hidden');
    $('project-form-error').classList.add('hidden');
    $('project-dup-action').classList.add('hidden');
    $('proj-summary-wrap').classList.remove('hidden');

    $('proj-name').value = project.name || '';
    $('proj-platform').value = project.platform || '';
    $('proj-summary-text').value = project.summary || '';
    $('proj-goal').value = project.goal || '';
    $('proj-focus').value = project.current_focus || '';
    $('proj-decisions').value = project.confirmed_decisions || '';
    $('proj-shipped').value = project.shipped_features || '';
    $('proj-selling').value = project.selling_points || '';
    $('proj-summary').value = '';
    $('proj-icon-file').value = '';
    $('proj-icon-url').value = (project.icon && !project.icon.startsWith('data:')) ? project.icon : '';
    renderProjectIconPreview();
    renderProjectColorPicker();
    $('proj-save-btn').textContent = t('btn_save_changes');

    const archBtn = $('proj-archive-btn');
    archBtn.classList.remove('hidden');
    archBtn.textContent = project.status === 'archived' ? t('btn_restore') : t('btn_archive');

    $('project-modal').classList.remove('hidden');
  }

  function closeModal(id) {
    $(id).classList.add('hidden');
  }

  async function handleProjectSubmit(e) {
    e.preventDefault();
    const errEl = $('project-form-error');
    const dupWrap = $('project-dup-action');
    errEl.classList.add('hidden');
    dupWrap.classList.add('hidden');
    $('project-conflict-box').classList.add('hidden');

    const saveBtn = $('proj-save-btn');
    saveBtn.disabled = true;

    try {
      if (!state.editingProject) {
        const res = await api('project_create', {
          member_id: state.activeMemberId,
          client_request_id: state.createRequestId || randomKey('proj'),
          name: $('proj-name').value,
          icon: state.editingIconValue,
          color: state.editingColorValue,
          platform: $('proj-platform').value,
          summary: $('proj-summary-text').value,
          goal: $('proj-goal').value,
          current_focus: $('proj-focus').value,
          confirmed_decisions: $('proj-decisions').value,
          shipped_features: $('proj-shipped').value,
          selling_points: $('proj-selling').value,
        });
        state.createRequestId = '';
        closeModal('project-modal');
        await loadBoard(true);
        showToast(t('toast_proj_created', { name: res.project.name }));
      } else {
        const p = state.editingProject;
        const fields = [
          ['name', $('proj-name').value],
          ['icon', state.editingIconValue],
          ['color', state.editingColorValue],
          ['platform', $('proj-platform').value],
          ['summary', $('proj-summary-text').value],
          ['goal', $('proj-goal').value],
          ['current_focus', $('proj-focus').value],
          ['confirmed_decisions', $('proj-decisions').value],
          ['shipped_features', $('proj-shipped').value],
          ['selling_points', $('proj-selling').value],
        ];
        const changes = {};
        fields.forEach(([k, val]) => {
          if (val.trim() !== (p[k] || '').trim()) {
            changes[k] = val;
          }
        });
        if (Object.keys(changes).length === 0) {
          closeModal('project-modal');
          showToast(t('toast_no_changes'));
          return;
        }
        await api('project_update', {
          member_id: state.activeMemberId,
          project_id: p.id,
          expected_version: p.version,
          changes,
          change_summary: $('proj-summary').value,
        });
        closeModal('project-modal');
        await loadBoard(true);
        showToast(t('toast_proj_updated'));
      }
    } catch (err) {
      if (err.data?.code === 'version_conflict' && err.data?.current_project) {
        state.latestConflictProject = err.data.current_project;
        $('project-conflict-text').textContent = err.message;
        $('project-conflict-box').classList.remove('hidden');
      } else if (err.data?.code === 'duplicate_project_name' && err.data?.existing_project) {
        state.duplicateProject = err.data.existing_project;
        errEl.textContent = err.message;
        errEl.classList.remove('hidden');
        dupWrap.classList.remove('hidden');
      } else {
        errEl.textContent = err.message;
        errEl.classList.remove('hidden');
      }
    } finally {
      saveBtn.disabled = false;
    }
  }

  async function handleArchiveToggle() {
    if (!state.editingProject) return;
    const p = state.editingProject;
    const nextStatus = p.status === 'archived' ? 'active' : 'archived';
    const msg = nextStatus === 'archived' ? t('confirm_archive', { name: p.name }) : t('confirm_restore', { name: p.name });
    if (!window.confirm(msg)) return;

    try {
      await api('project_update', {
        member_id: state.activeMemberId,
        project_id: p.id,
        expected_version: p.version,
        changes: { status: nextStatus },
        change_summary: nextStatus === 'archived' ? 'Archived project card' : 'Restored project card',
      });
      closeModal('project-modal');
      await loadBoard(true);
      showToast(nextStatus === 'archived' ? t('toast_archived') : t('toast_restored'));
    } catch (err) {
      $('project-form-error').textContent = err.message;
      $('project-form-error').classList.remove('hidden');
    }
  }

  async function handleComposerSubmit(e) {
    e.preventDefault();
    closeMentionPopover();
    const errEl = $('composer-error');
    errEl.classList.add('hidden');
    const body = $('composer-body').value.trim();
    if (!body) {
      errEl.textContent = t('composer_err_empty');
      errEl.classList.remove('hidden');
      return;
    }

    const rawLinks = $('composer-links').value
      .split(/[\s\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (!state.composerRequestId) {
      state.composerRequestId = randomKey('msg');
    }

    const btn = $('composer-submit');
    btn.disabled = true;
    try {
      await api('message_post', {
        member_id: state.activeMemberId,
        body,
        project_id: $('composer-project').value || '',
        links: rawLinks,
        work_date: $('composer-work-date').value || state.today,
        client_request_id: state.composerRequestId,
      });
      $('composer-body').value = '';
      $('composer-links').value = '';
      state.composerRequestId = '';
      await refreshMessagesOnly();
      showToast(t('toast_msg_posted'));
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove('hidden');
    } finally {
      btn.disabled = false;
    }
  }

  async function handleDeleteMessage(id) {
    if (!window.confirm(t('confirm_delete_msg'))) return;
    try {
      await api('message_delete', { message_id: id });
      state.messages = state.messages.filter((m) => m.id !== id);
      renderMessages();
      if (state.view === 'calendar') {
        await loadCalendar();
      }
      showToast(t('toast_msg_deleted'));
    } catch (err) {
      showToast(err.message);
    }
  }

  function setRailActive(name) {
    document.querySelectorAll('.rail-btn[data-nav]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.nav === name);
    });
  }

  function bindEvents() {
    document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
      btn.addEventListener('click', toggleLanguage);
    });

    // First-run Setup Wizard
    $('setup-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = $('setup-error');
      errEl.classList.add('hidden');
      const pass = $('setup-password').value;
      const confirm = $('setup-password-confirm').value;
      if (pass.length < 8) {
        errEl.textContent = t('setup_err_pass_short');
        errEl.classList.remove('hidden');
        return;
      }
      if (pass !== confirm) {
        errEl.textContent = t('setup_err_pass_mismatch');
        errEl.classList.remove('hidden');
        return;
      }

      const btn = $('setup-submit');
      btn.disabled = true;
      try {
        const res = await api('setup', {
          workspace_name: $('setup-workspace').value.trim() || 'LittleNote',
          owner_name: $('setup-owner').value.trim(),
          password: pass,
          password_confirm: confirm,
          create_sample_project: $('setup-sample-project').checked,
        });
        state.csrf = res.csrf || state.csrf;
        $('setup-password').value = '';
        $('setup-password-confirm').value = '';
        await initSession();
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove('hidden');
      } finally {
        btn.disabled = false;
      }
    });

    // Login
    $('login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = $('login-error');
      errEl.classList.add('hidden');
      const btn = $('login-submit');
      btn.disabled = true;
      try {
        const res = await api('login', { password: $('login-password').value });
        state.csrf = res.csrf || state.csrf;
        $('login-password').value = '';
        await initSession();
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove('hidden');
      } finally {
        btn.disabled = false;
      }
    });

    $('logout-btn').addEventListener('click', async () => {
      try {
        await api('logout', {});
      } finally {
        state.authenticated = false;
        $('app-view').classList.add('hidden');
        $('login-view').classList.remove('hidden');
      }
    });

    $('open-mcp-top-btn').addEventListener('click', () => {
      closeAgentForm();
      renderMembersModal();
      $('members-modal').classList.remove('hidden');
    });

    $('refresh-btn').addEventListener('click', async () => {
      try {
        await refreshMembersState();
        await loadBoard(true);
        if (state.view === 'calendar') {
          await loadCalendar();
        }
        showToast(t('toast_refreshed'));
      } catch (err) {
        showToast(err.message);
      }
    });

    $('copy-nginx-snippet-btn').addEventListener('click', () => {
      copyText($('nginx-deny-snippet').textContent, t('toast_copied_snippet'));
    });
    $('dismiss-security-banner-btn').addEventListener('click', () => {
      $('security-warning-banner').classList.add('hidden');
    });

    $('new-project-btn').addEventListener('click', openCreateProjectModal);

    $('view-all-projects-btn').addEventListener('click', () => {
      switchView('projects');
      setRailActive('projects');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    $('proj-icon-pick-btn').addEventListener('click', () => $('proj-icon-file').click());
    $('proj-icon-clear-btn').addEventListener('click', () => {
      state.editingIconValue = '';
      $('proj-icon-file').value = '';
      $('proj-icon-url').value = '';
      renderProjectIconPreview();
    });
    $('proj-icon-url').addEventListener('input', (e) => {
      state.editingIconValue = e.target.value.trim();
      $('proj-icon-file').value = '';
      renderProjectIconPreview();
    });
    $('proj-name').addEventListener('input', () => {
      if (!state.editingIconValue) renderProjectIconPreview();
      renderProjectColorPicker();
    });
    $('proj-icon-file').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const errEl = $('project-form-error');
      errEl.classList.add('hidden');
      try {
        state.editingIconValue = await processIconFile(file);
        $('proj-icon-url').value = '';
        renderProjectIconPreview();
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove('hidden');
      }
    });

    $('toggle-archived-btn').addEventListener('click', () => {
      state.showArchived = !state.showArchived;
      renderProjects();
    });

    $('project-form').addEventListener('submit', handleProjectSubmit);
    $('proj-archive-btn').addEventListener('click', handleArchiveToggle);

    $('conflict-load-latest').addEventListener('click', () => {
      if (state.latestConflictProject) {
        openEditProjectModal(state.latestConflictProject);
        showToast(t('toast_loaded_latest'));
      }
    });

    $('open-dup-project-btn').addEventListener('click', () => {
      if (state.duplicateProject) {
        openEditProjectModal(state.duplicateProject);
      }
    });

    $('composer-form').addEventListener('submit', handleComposerSubmit);
    $('composer-body').addEventListener('input', () => {
      state.composerRequestId = '';
      updateMentionAutocomplete();
    });
    $('composer-body').addEventListener('click', () => {
      updateMentionAutocomplete();
    });
    $('composer-body').addEventListener('keyup', (e) => {
      if (['ArrowUp', 'ArrowDown', 'Enter', 'Tab', 'Escape'].includes(e.key)) return;
      updateMentionAutocomplete();
    });
    $('composer-body').addEventListener('keydown', (e) => {
      if (!mentionMenu.open || mentionMenu.items.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        mentionMenu.activeIndex = (mentionMenu.activeIndex + 1) % mentionMenu.items.length;
        renderMentionPopover();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        mentionMenu.activeIndex = (mentionMenu.activeIndex - 1 + mentionMenu.items.length) % mentionMenu.items.length;
        renderMentionPopover();
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        const chosen = mentionMenu.items[mentionMenu.activeIndex];
        if (chosen) insertMention(chosen);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeMentionPopover();
      }
    });

    let searchTimer = null;
    $('filter-q').addEventListener('input', (e) => {
      state.filters.q = e.target.value.trim();
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => refreshMessagesOnly(), 250);
    });
    $('filter-member').addEventListener('change', (e) => {
      state.filters.member_id = e.target.value;
      refreshMessagesOnly();
    });
    $('filter-mention').addEventListener('change', (e) => {
      state.filters.mentioned_member_id = e.target.value;
      refreshMessagesOnly();
    });
    $('filter-project').addEventListener('change', (e) => {
      state.filters.project_id = e.target.value;
      refreshMessagesOnly();
    });
    $('filter-date-from').addEventListener('change', (e) => {
      state.filters.date_from = e.target.value;
      refreshMessagesOnly();
    });
    $('filter-date-to').addEventListener('change', (e) => {
      state.filters.date_to = e.target.value;
      refreshMessagesOnly();
    });

    $('filter-today-btn').addEventListener('click', () => {
      state.filters.date_from = state.today;
      state.filters.date_to = state.today;
      $('filter-date-from').value = state.today;
      $('filter-date-to').value = state.today;
      refreshMessagesOnly();
    });

    $('filter-reset-btn').addEventListener('click', () => {
      state.filters = { q: '', member_id: '', mentioned_member_id: '', project_id: '', date_from: '', date_to: '' };
      $('filter-q').value = '';
      $('filter-member').value = '';
      $('filter-mention').value = '';
      $('filter-project').value = '';
      $('filter-date-from').value = '';
      $('filter-date-to').value = '';
      syncAllSoftSelects();
      refreshMessagesOnly();
    });

    $('load-more-btn').addEventListener('click', async () => {
      try {
        await loadBoard(false);
      } catch (err) {
        showToast(err.message);
      }
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.classList.add('hidden');
      });
    });

    // MCP & Agents Modal controls
    $('copy-mcp-url-btn').addEventListener('click', () => copyText(state.mcpUrl, t('toast_copied_url')));
    $('copy-mcp-token-btn').addEventListener('click', () => copyText(state.mcpToken, t('toast_copied_token')));
    $('toggle-mcp-token-btn').addEventListener('click', () => {
      state.tokenRevealed = !state.tokenRevealed;
      renderMembersModal();
    });
    $('toggle-inactive-members-btn').addEventListener('click', () => {
      state.showInactiveMembers = !state.showInactiveMembers;
      renderMembersModal();
    });
    $('open-add-agent-btn').addEventListener('click', openAddAgentForm);
    $('close-agent-form-btn').addEventListener('click', closeAgentForm);
    $('cancel-agent-form-btn').addEventListener('click', closeAgentForm);
    $('agent-form').addEventListener('submit', handleAgentSubmit);
    $('agent-name-input').addEventListener('input', (e) => {
      const name = e.target.value;
      if (!state.agentProviderManual) {
        state.agentFormProvider = detectProviderFromName(name);
        renderProviderPills();
      }
      if (!state.editingAgentId && !$('agent-id-input').dataset.touched) {
        $('agent-id-input').placeholder = slugifyName(name) || t('agent_id_placeholder');
      }
      renderAgentFormPreview();
    });
    $('agent-id-input').addEventListener('input', (e) => {
      e.target.dataset.touched = e.target.value.trim() ? '1' : '';
    });

    // Settings Modal controls
    $('settings-general-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = $('settings-general-error');
      errEl.classList.add('hidden');
      const btn = $('settings-general-save');
      btn.disabled = true;
      try {
        const res = await api('settings_update', {
          workspace_name: $('settings-workspace-name').value.trim(),
          owner_name: $('settings-owner-name').value.trim(),
        });
        state.workspaceName = res.workspace_name || state.workspaceName;
        renderWorkspaceTitle();
        await refreshMembersState();
        showToast(t('toast_settings_saved'));
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove('hidden');
      } finally {
        btn.disabled = false;
      }
    });

    $('settings-password-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = $('settings-password-error');
      errEl.classList.add('hidden');
      const next = $('settings-new-pass').value;
      const confirm = $('settings-confirm-pass').value;
      if (next.length < 8) {
        errEl.textContent = t('setup_err_pass_short');
        errEl.classList.remove('hidden');
        return;
      }
      if (next !== confirm) {
        errEl.textContent = t('setup_err_pass_mismatch');
        errEl.classList.remove('hidden');
        return;
      }
      const btn = $('settings-password-save');
      btn.disabled = true;
      try {
        const res = await api('password_change', {
          current_password: $('settings-current-pass').value,
          new_password: next,
          confirm_password: confirm,
        });
        if (res.csrf) state.csrf = res.csrf;
        $('settings-current-pass').value = '';
        $('settings-new-pass').value = '';
        $('settings-confirm-pass').value = '';
        showToast(t('toast_password_updated'));
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove('hidden');
      } finally {
        btn.disabled = false;
      }
    });

    $('settings-copy-token-btn').addEventListener('click', () => copyText(state.mcpToken, t('toast_copied_token')));
    $('settings-rotate-token-btn').addEventListener('click', async () => {
      if (!window.confirm(t('confirm_rotate_token'))) return;
      const btn = $('settings-rotate-token-btn');
      btn.disabled = true;
      try {
        const res = await api('token_rotate', {});
        state.mcpToken = res.mcp_token || '';
        renderSettingsModal();
        showToast(t('toast_token_rotated'));
      } catch (err) {
        showToast(err.message);
      } finally {
        btn.disabled = false;
      }
    });

    $('settings-backup-btn').addEventListener('click', async () => {
      const btn = $('settings-backup-btn');
      btn.disabled = true;
      try {
        const res = await fetch('api.php?action=backup_download', {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-Token': state.csrf,
          },
          body: '{}',
        });
        if (!res.ok) {
          let errMsg = `Backup failed (${res.status})`;
          try {
            const j = await res.json();
            if (j.error) errMsg = j.error;
          } catch {}
          throw new Error(errMsg);
        }
        const blob = await res.blob();
        const disp = res.headers.get('Content-Disposition') || '';
        const match = disp.match(/filename="([^"]+)"/);
        const filename = match ? match[1] : `littlenote-backup-${localDateString()}.sqlite`;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        showToast(t('toast_backup_started'));
      } catch (err) {
        showToast(err.message);
      } finally {
        btn.disabled = false;
      }
    });

    // Calendar controls
    $('cal-hide-humans-btn').addEventListener('click', () => {
      state.calendarHideHumans = !state.calendarHideHumans;
      localStorage.setItem('littlenote_cal_hide_humans', state.calendarHideHumans ? '1' : '0');
      renderCalendar();
      renderCalendarDayPanel();
    });

    $('cal-prev-btn').addEventListener('click', () => {
      state.calendarMonth = shiftMonth(state.calendarMonth, -1);
      state.calendarSelectedDate = '';
      loadCalendar();
    });
    $('cal-next-btn').addEventListener('click', () => {
      state.calendarMonth = shiftMonth(state.calendarMonth, 1);
      state.calendarSelectedDate = '';
      loadCalendar();
    });
    $('cal-today-btn').addEventListener('click', () => {
      state.calendarMonth = state.today.slice(0, 7);
      state.calendarSelectedDate = state.today;
      loadCalendar();
    });
    $('calendar-project-filter').addEventListener('change', (e) => {
      state.calendarProjectId = e.target.value;
      loadCalendar();
    });
    $('cal-jump-chat-btn').addEventListener('click', async () => {
      const d = state.calendarSelectedDate;
      if (!d) return;
      state.filters.date_from = d;
      state.filters.date_to = d;
      state.filters.project_id = state.calendarProjectId;
      $('filter-date-from').value = d;
      $('filter-date-to').value = d;
      $('filter-project').value = state.calendarProjectId;
      syncAllSoftSelects();
      switchView('board');
      setRailActive('chat');
      await refreshMessagesOnly();
      $('chat-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Left rail navigation
    document.querySelectorAll('.rail-btn[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nav = btn.dataset.nav;
        if (nav === 'members') {
          closeAgentForm();
          renderMembersModal();
          $('members-modal').classList.remove('hidden');
          return;
        }
        if (nav === 'settings') {
          renderSettingsModal();
          $('settings-modal').classList.remove('hidden');
          return;
        }
        if (nav === 'calendar') {
          switchView('calendar');
          setRailActive('calendar');
          loadCalendar();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        if (nav === 'archived') {
          state.showArchived = true;
          switchView('projects');
          setRailActive('archived');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        if (nav === 'projects') {
          state.showArchived = false;
          switchView('projects');
          setRailActive('projects');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        switchView('board');
        setRailActive(nav);
        if (nav === 'chat') {
          $('chat-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });
  }

  async function initSession() {
    const data = await api('session', null, 'GET');
    state.configured = Boolean(data.configured);
    state.csrf = data.csrf || '';
    state.authenticated = Boolean(data.authenticated);
    state.today = data.today || localDateString();
    if (data.workspace_name) state.workspaceName = data.workspace_name;
    renderWorkspaceTitle();

    if (!state.configured) {
      $('app-view').classList.add('hidden');
      $('login-view').classList.add('hidden');
      $('setup-view').classList.remove('hidden');
      $('setup-owner').focus();
      applyLanguage();
      return;
    }

    $('setup-view').classList.add('hidden');

    if (!state.authenticated) {
      $('app-view').classList.add('hidden');
      $('login-view').classList.remove('hidden');
      $('login-password').focus();
      applyLanguage();
      return;
    }

    state.owner = data.owner || null;
    state.defaultMemberId = data.default_member_id || 'owner';
    state.members = data.members || [];
    state.membersById = {};
    state.members.forEach((m) => { state.membersById[m.id] = m; });
    state.mcpUrl = resolveLiveUrl(data.mcp_url || '', 'mcp.php');
    state.boardUrl = resolveLiveUrl(data.board_url || '', './');
    state.mcpToken = data.mcp_token || '';

    const params = new URLSearchParams(window.location.search);
    const agentParam = (params.get('agent') || '').trim().toLowerCase();
    state.urlAgentParam = agentParam;
    state.activeMemberId = (state.membersById[agentParam] && state.membersById[agentParam].active)
      ? agentParam
      : state.defaultMemberId;

    $('composer-work-date').value = state.today;
    $('login-view').classList.add('hidden');
    $('app-view').classList.remove('hidden');

    applyLanguage();
    await loadBoard(true);
    checkPrivateExposure();
  }

  enhanceSoftSelect($('composer-project'), false);
  enhanceSoftSelect($('filter-member'), false);
  enhanceSoftSelect($('filter-mention'), false);
  enhanceSoftSelect($('filter-project'), false);
  enhanceSoftSelect($('calendar-project-filter'), true);

  applyLanguage();
  bindEvents();
  initSession().catch((err) => {
    $('login-view').classList.remove('hidden');
    $('login-error').textContent = err.message;
    $('login-error').classList.remove('hidden');
  });
})();
