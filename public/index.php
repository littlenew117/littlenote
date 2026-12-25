<?php
declare(strict_types=1);
require __DIR__ . '/../src/bootstrap.php';
headersSecure();
?><!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>LittleNote · Shared Workspace</title>
  <link rel="icon" href="data:,">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap">
  <link rel="stylesheet" href="style.css?v=1.0.0">
</head>
<body>
  <!-- First-Run Setup Wizard -->
  <div id="setup-view" class="auth-shell hidden" aria-label="LittleNote Setup">
    <div class="auth-topbar">
      <button type="button" class="lang-toggle" data-lang-toggle aria-label="Switch language">
        <span class="lang-opt" data-lang-opt="en">EN</span>
        <span class="lang-sep">/</span>
        <span class="lang-opt" data-lang-opt="zh">中文</span>
      </button>
    </div>
    <div class="auth-card setup-card">
      <div class="login-mark" aria-hidden="true">
        <span class="brand-dot"></span>
        <span>LittleNote</span>
      </div>
      <h1 data-i18n="setup_title">Set up your workspace</h1>
      <p class="login-sub" data-i18n="setup_sub">One step to initialize SQLite storage, MCP access, and your default AI agents.</p>
      <form id="setup-form" class="modal-form" autocomplete="off">
        <div class="field-group">
          <label class="field-label" for="setup-workspace" data-i18n="setup_workspace_label">Workspace Name</label>
          <input id="setup-workspace" name="workspace_name" type="text" maxlength="80" value="LittleNote" required data-i18n-placeholder="setup_workspace_placeholder" placeholder="LittleNote">
        </div>
        <div class="field-group">
          <label class="field-label" for="setup-owner" data-i18n="setup_owner_label">Your Name (Owner)</label>
          <input id="setup-owner" name="owner_name" type="text" maxlength="60" required data-i18n-placeholder="setup_owner_placeholder" placeholder="e.g. Alex">
        </div>
        <div class="form-row-2">
          <div class="field-group">
            <label class="field-label" for="setup-password" data-i18n="setup_password_label">Admin Password</label>
            <input id="setup-password" name="password" type="password" minlength="8" autocomplete="new-password" required data-i18n-placeholder="setup_password_placeholder" placeholder="Min. 8 characters">
          </div>
          <div class="field-group">
            <label class="field-label" for="setup-password-confirm" data-i18n="setup_password_confirm_label">Confirm Password</label>
            <input id="setup-password-confirm" name="password_confirm" type="password" minlength="8" autocomplete="new-password" required data-i18n-placeholder="setup_password_confirm_placeholder" placeholder="Re-enter password">
          </div>
        </div>
        <label class="checkbox-row">
          <input id="setup-sample-project" type="checkbox" checked>
          <span data-i18n="setup_sample_checkbox">Create a sample project card to explore</span>
        </label>
        <p id="setup-error" class="form-error hidden" role="alert"></p>
        <button id="setup-submit" type="submit" class="btn-primary full-width" data-i18n="setup_submit">Create Workspace</button>
      </form>
    </div>
  </div>

  <!-- Sign-in View -->
  <div id="login-view" class="auth-shell hidden" aria-label="Sign in to LittleNote">
    <div class="auth-topbar">
      <button type="button" class="lang-toggle" data-lang-toggle aria-label="Switch language">
        <span class="lang-opt" data-lang-opt="en">EN</span>
        <span class="lang-sep">/</span>
        <span class="lang-opt" data-lang-opt="zh">中文</span>
      </button>
    </div>
    <div class="auth-card">
      <div class="login-mark" aria-hidden="true">
        <span class="brand-dot"></span>
        <span id="login-brand-name">LittleNote</span>
      </div>
      <h1 data-i18n="login_title">Sign in to workspace</h1>
      <p class="login-sub" data-i18n="login_sub">Enter your workspace password to access project cards and the shared feed.</p>
      <form id="login-form" method="post" action="api.php?action=login" autocomplete="on">
        <input type="text" name="username" value="owner" autocomplete="username" class="sr-only" tabindex="-1" aria-hidden="true">
        <label class="field-label" for="login-password" data-i18n="login_password_label">Workspace Password</label>
        <input id="login-password" name="password" type="password" autocomplete="current-password" required data-i18n-placeholder="login_password_placeholder" placeholder="Enter password">
        <p id="login-error" class="form-error hidden" role="alert"></p>
        <button id="login-submit" type="submit" class="btn-primary full-width" data-i18n="login_submit">Sign In</button>
      </form>
    </div>
  </div>

  <!-- Main Workspace -->
  <div id="app-view" class="app-shell hidden">
    <aside class="icon-rail" data-i18n-aria="nav_label" aria-label="Navigation">
      <div class="rail-brand" id="rail-brand" title="LittleNote">
        <span class="brand-dot"></span>
      </div>
      <nav class="rail-nav">
        <button type="button" class="rail-btn is-active" data-nav="all" data-i18n-title="nav_board" data-i18n-aria="nav_board" title="Workspace" aria-label="Workspace">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.8"/><rect x="14" y="3" width="7" height="7" rx="1.8"/><rect x="3" y="14" width="7" height="7" rx="1.8"/><rect x="14" y="14" width="7" height="7" rx="1.8"/></svg>
        </button>
        <button type="button" class="rail-btn" data-nav="projects" data-i18n-title="nav_projects" data-i18n-aria="nav_projects" title="Project Details" aria-label="Project Details">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4.6a2 2 0 0 1 1.5.7L12.6 7H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/></svg>
        </button>
        <button type="button" class="rail-btn" data-nav="chat" data-i18n-title="nav_feed" data-i18n-aria="nav_feed" title="Shared Feed" aria-label="Shared Feed">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-2.9-.4-4.1-1L3 21l1.5-5.1A8.5 8.5 0 1 1 21 12Z"/><path d="M8.5 11.5h7M8.5 14.5h4.5"/></svg>
        </button>
        <button type="button" class="rail-btn" data-nav="calendar" data-i18n-title="nav_calendar" data-i18n-aria="nav_calendar" title="Activity Calendar" aria-label="Activity Calendar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M8 2.5v4M16 2.5v4M3 9.5h18"/></svg>
        </button>
        <button type="button" class="rail-btn" data-nav="archived" data-i18n-title="nav_archived" data-i18n-aria="nav_archived" title="Archived Projects" aria-label="Archived Projects">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="4" rx="1.2"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></svg>
          <span id="archived-badge" class="rail-badge hidden">0</span>
        </button>
        <button type="button" class="rail-btn" data-nav="members" data-i18n-title="nav_members" data-i18n-aria="nav_members" title="MCP &amp; Agents" aria-label="MCP &amp; Agents">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>
        </button>
        <button type="button" class="rail-btn" data-nav="settings" data-i18n-title="nav_settings" data-i18n-aria="nav_settings" title="Settings" aria-label="Settings">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>
        </button>
      </nav>
      <div class="rail-footer">
        <button id="logout-btn" type="button" class="rail-btn" data-i18n-title="nav_logout" data-i18n-aria="nav_logout" title="Sign Out" aria-label="Sign Out">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>
        </button>
      </div>
    </aside>

    <main class="workspace">
      <header class="topbar">
        <div class="topbar-left">
          <h1 id="workspace-title" class="workspace-title">LittleNote</h1>
          <span class="workspace-subtitle" data-i18n="workspace_subtitle">Project context &amp; shared team feed</span>
        </div>
        <div class="topbar-right">
          <button type="button" class="lang-toggle" data-lang-toggle aria-label="Switch language">
            <span class="lang-opt" data-lang-opt="en">EN</span>
            <span class="lang-sep">/</span>
            <span class="lang-opt" data-lang-opt="zh">中文</span>
          </button>
          <button id="open-mcp-top-btn" type="button" class="btn-ghost" data-i18n="btn_mcp_agents">MCP &amp; Agents</button>
          <button id="refresh-btn" type="button" class="btn-ghost" data-i18n="btn_refresh" data-i18n-title="btn_refresh_title" title="Refresh latest data">Refresh</button>
          <div id="member-switcher" class="member-switcher">
            <button id="active-member-pill" type="button" class="member-pill" aria-haspopup="menu" aria-expanded="false" data-i18n-title="active_member_title" title="Active posting identity"></button>
            <div id="member-switcher-menu" class="member-switcher-menu hidden" role="menu"></div>
          </div>
        </div>
      </header>

      <!-- Security Self-Check Banner (shown only if ./private/config.php returns HTTP 200) -->
      <div id="security-warning-banner" class="security-banner hidden" role="alert">
        <div class="security-banner-body">
          <strong data-i18n="sec_warn_title">Security Warning: /private/ is web-accessible</strong>
          <p data-i18n="sec_warn_desc">Your server returned HTTP 200 for ./private/config.php. Block /private/ immediately in Nginx (Apache users are protected automatically by .htaccess):</p>
          <div class="security-snippet-row">
            <code id="nginx-deny-snippet">location ^~ /private/ { deny all; }</code>
            <button id="copy-nginx-snippet-btn" type="button" class="btn-ghost btn-sm" data-i18n="btn_copy">Copy</button>
          </div>
        </div>
        <button id="dismiss-security-banner-btn" type="button" class="icon-close" data-i18n-aria="btn_dismiss" aria-label="Dismiss">×</button>
      </div>

      <div id="global-toast" class="toast hidden" role="status" aria-live="polite"></div>

      <!-- Projects Section -->
      <section id="projects-section" class="board-section" aria-labelledby="projects-heading">
        <div class="section-head">
          <div class="section-title-group">
            <h2 id="projects-heading" data-i18n="projects_heading">Projects</h2>
            <span id="projects-count" class="count-pill">0</span>
            <button id="toggle-archived-btn" type="button" class="chip-toggle hidden"></button>
          </div>
          <div class="section-actions">
            <button id="view-all-projects-btn" type="button" class="btn-ghost" data-i18n="btn_view_all_projects">View All Details</button>
            <button id="new-project-btn" type="button" class="btn-lime" data-i18n="btn_new_project">+ New Project</button>
          </div>
        </div>
        <div id="projects-grid" class="projects-grid is-compact"></div>
      </section>

      <!-- Shared Feed Section -->
      <section id="chat-section" class="board-section" aria-labelledby="chat-heading">
        <div class="section-head">
          <div class="section-title-group">
            <h2 id="chat-heading" data-i18n="feed_heading">Shared Feed</h2>
            <span id="chat-meta" class="muted-note"></span>
          </div>
        </div>

        <form id="composer-form" class="composer-card">
          <div class="composer-top">
            <div id="composer-avatar" class="composer-author"></div>
            <textarea id="composer-body" rows="3" maxlength="5000" data-i18n-placeholder="composer_placeholder" placeholder="Share an update, confirmed decision, or today's progress…"></textarea>
          </div>
          <div class="composer-controls">
            <select id="composer-project" data-i18n-aria="composer_project_aria" aria-label="Related project">
              <option value="">No project</option>
            </select>
            <label class="date-input-wrap" data-i18n-title="composer_date_title" title="Work date (defaults to today; adjust to backdate)">
              <span data-i18n="composer_date_label">Work Date</span>
              <input id="composer-work-date" type="date">
            </label>
            <input id="composer-links" type="text" class="links-input" data-i18n-placeholder="composer_links_placeholder" placeholder="Result URLs (optional, space or newline separated)">
            <button id="composer-submit" type="submit" class="btn-primary" data-i18n="composer_submit">Post Update</button>
          </div>
          <p id="composer-error" class="form-error hidden" role="alert"></p>
        </form>

        <div class="filter-bar">
          <input id="filter-q" type="search" class="filter-search" data-i18n-placeholder="filter_search_placeholder" placeholder="Search keywords or URLs…">
          <select id="filter-member" data-i18n-aria="filter_member_aria" aria-label="Filter by member">
            <option value="">All members</option>
          </select>
          <select id="filter-project" data-i18n-aria="filter_project_aria" aria-label="Filter by project">
            <option value="">All projects</option>
          </select>
          <input id="filter-date-from" type="date" data-i18n-aria="filter_date_from" data-i18n-title="filter_date_from" aria-label="From date" title="From date">
          <span class="date-sep" data-i18n="filter_date_sep">to</span>
          <input id="filter-date-to" type="date" data-i18n-aria="filter_date_to" data-i18n-title="filter_date_to" aria-label="To date" title="To date">
          <button id="filter-today-btn" type="button" class="btn-ghost" data-i18n="btn_today">Today</button>
          <button id="filter-reset-btn" type="button" class="btn-ghost" data-i18n="btn_reset">Reset</button>
        </div>

        <div id="messages-list" class="messages-list"></div>
        <div class="load-more-wrap">
          <button id="load-more-btn" type="button" class="btn-ghost hidden" data-i18n="btn_load_more">Load older messages</button>
        </div>
      </section>

      <!-- Activity Calendar Section -->
      <section id="calendar-section" class="board-section hidden" aria-labelledby="calendar-heading">
        <div class="section-head">
          <div class="section-title-group">
            <h2 id="calendar-heading" data-i18n="calendar_heading">Activity Calendar</h2>
            <span id="calendar-month-label" class="count-pill"></span>
          </div>
          <div class="calendar-toolbar">
            <button id="cal-hide-humans-btn" type="button" class="btn-icon-circle" title="Hide human members (agents only)" aria-label="Toggle human members" aria-pressed="false">
              <svg class="icon-human-on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M5.5 19.5a6.5 6.5 0 0 1 13 0"/></svg>
              <svg class="icon-human-off hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M5.5 19.5a6.5 6.5 0 0 1 13 0"/><line x1="4" y1="4" x2="20" y2="20"/></svg>
            </button>
            <select id="calendar-project-filter" data-i18n-aria="calendar_project_aria" aria-label="Filter calendar by project">
              <option value="">All projects</option>
            </select>
            <div class="calendar-nav-group">
              <button id="cal-prev-btn" type="button" class="btn-ghost" data-i18n="cal_prev">Prev</button>
              <button id="cal-today-btn" type="button" class="btn-lime" data-i18n="cal_this_month">This Month</button>
              <button id="cal-next-btn" type="button" class="btn-ghost" data-i18n="cal_next">Next</button>
            </div>
          </div>
        </div>

        <div class="calendar-card">
          <div id="calendar-weekdays" class="calendar-weekdays">
            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
          </div>
          <div id="calendar-grid" class="calendar-grid"></div>
        </div>

        <div class="calendar-day-panel">
          <div class="section-head">
            <div class="section-title-group">
              <h3 id="calendar-day-title" class="day-panel-title">Daily Activity</h3>
              <span id="calendar-day-count" class="count-pill">0</span>
            </div>
            <button id="cal-jump-chat-btn" type="button" class="btn-ghost" data-i18n="cal_jump_feed">Filter this day in Feed</button>
          </div>
          <div id="calendar-day-messages" class="messages-list"></div>
        </div>
      </section>
    </main>
  </div>

  <!-- Create / Edit Project Modal -->
  <div id="project-modal" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="project-modal-title">
    <div class="modal-card">
      <div class="modal-head">
        <div>
          <h3 id="project-modal-title">Edit Project Card</h3>
          <p id="project-modal-sub" class="modal-sub"></p>
        </div>
        <button type="button" class="icon-close" data-close-modal="project-modal" data-i18n-aria="btn_close" aria-label="Close">×</button>
      </div>
      <div id="project-conflict-box" class="conflict-box hidden" role="alert">
        <p id="project-conflict-text"></p>
        <div class="conflict-actions">
          <button id="conflict-load-latest" type="button" class="btn-ghost" data-i18n="btn_load_latest">Load latest version</button>
        </div>
      </div>
      <form id="project-form" class="modal-form">
        <div class="icon-upload-row">
          <div id="proj-icon-preview" class="project-icon lg"></div>
          <div class="icon-upload-controls">
            <span class="field-label" data-i18n="proj_icon_label">Project Icon</span>
            <div class="icon-upload-btns">
              <input id="proj-icon-url" type="url" class="icon-url-input" data-i18n-placeholder="proj_icon_placeholder" placeholder="Paste image URL (https://...) or upload">
              <input id="proj-icon-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" class="sr-only">
              <button id="proj-icon-pick-btn" type="button" class="btn-ghost" data-i18n="btn_upload">Upload</button>
              <button id="proj-icon-clear-btn" type="button" class="btn-ghost hidden" data-i18n="btn_remove">Remove</button>
            </div>
            <span class="muted-note" data-i18n="proj_icon_hint">Paste an HTTPS image URL or upload PNG / JPG / WebP / SVG locally.</span>
          </div>
        </div>
        <div class="color-picker-row">
          <div class="color-picker-left">
            <span class="field-label" data-i18n="proj_color_label">Tag Color</span>
            <div id="proj-color-swatches" class="color-swatches" role="radiogroup" aria-label="Project tag color"></div>
          </div>
          <span id="proj-color-preview" class="badge">Project</span>
        </div>
        <div class="form-row-2">
          <div class="field-group">
            <label class="field-label" for="proj-name" data-i18n="proj_name_label">Project Name *</label>
            <input id="proj-name" type="text" maxlength="120" required data-i18n-placeholder="proj_name_placeholder" placeholder="e.g. Website Redesign">
          </div>
          <div class="field-group">
            <label class="field-label" for="proj-platform" data-i18n="proj_platform_label">Platform (optional)</label>
            <input id="proj-platform" type="text" maxlength="120" data-i18n-placeholder="proj_platform_placeholder" placeholder="Web / iOS / macOS">
          </div>
        </div>
        <div class="field-group">
          <label class="field-label" for="proj-summary-text" data-i18n="proj_summary_label">Summary</label>
          <textarea id="proj-summary-text" rows="3" maxlength="2000" data-i18n-placeholder="proj_summary_placeholder" placeholder="What this project is, who it's for, and its core purpose"></textarea>
        </div>
        <div class="field-group">
          <label class="field-label" for="proj-goal" data-i18n="proj_goal_label">Goal</label>
          <textarea id="proj-goal" rows="2" maxlength="2000" data-i18n-placeholder="proj_goal_placeholder" placeholder="Target outcome or milestone"></textarea>
        </div>
        <div class="field-group">
          <label class="field-label" for="proj-focus" data-i18n="proj_focus_label">Current Focus</label>
          <textarea id="proj-focus" rows="2" maxlength="2000" data-i18n-placeholder="proj_focus_placeholder" placeholder="Active priorities or immediate direction"></textarea>
        </div>
        <div class="field-group">
          <label class="field-label" for="proj-decisions" data-i18n="proj_decisions_label">Confirmed Decisions</label>
          <textarea id="proj-decisions" rows="2" maxlength="4000" data-i18n-placeholder="proj_decisions_placeholder" placeholder="Long-term decisions agreed with the team"></textarea>
        </div>
        <div class="form-row-2">
          <div class="field-group">
            <label class="field-label" for="proj-shipped" data-i18n="proj_shipped_label">Shipped Features (optional)</label>
            <textarea id="proj-shipped" rows="2" maxlength="4000" data-i18n-placeholder="proj_shipped_placeholder" placeholder="Only features that are live"></textarea>
          </div>
          <div class="field-group">
            <label class="field-label" for="proj-selling" data-i18n="proj_selling_label">Key Highlights (optional)</label>
            <textarea id="proj-selling" rows="2" maxlength="4000" data-i18n-placeholder="proj_selling_placeholder" placeholder="Messaging &amp; positioning highlights"></textarea>
          </div>
        </div>
        <div id="proj-summary-wrap" class="field-group hidden">
          <label class="field-label" for="proj-summary" data-i18n="proj_change_summary_label">Change Summary (optional, posted to feed)</label>
          <input id="proj-summary" type="text" maxlength="400" data-i18n-placeholder="proj_change_summary_placeholder" placeholder="Leave blank to list changed fields automatically">
        </div>
        <p id="project-form-error" class="form-error hidden" role="alert"></p>
        <div id="project-dup-action" class="hidden">
          <button id="open-dup-project-btn" type="button" class="btn-ghost" data-i18n="btn_open_existing">Open existing project card</button>
        </div>
        <div class="modal-footer">
          <button id="proj-archive-btn" type="button" class="btn-danger-ghost hidden"></button>
          <div class="modal-footer-right">
            <button type="button" class="btn-ghost" data-close-modal="project-modal" data-i18n="btn_cancel">Cancel</button>
            <button id="proj-save-btn" type="submit" class="btn-primary" data-i18n="btn_save">Save</button>
          </div>
        </div>
      </form>
    </div>
  </div>

  <!-- MCP & Agents Modal -->
  <div id="members-modal" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="members-modal-title">
    <div class="modal-card modal-wide">
      <div class="modal-head">
        <div>
          <h3 id="members-modal-title" data-i18n="members_modal_title">MCP &amp; Agents</h3>
          <p class="modal-sub" data-i18n="members_modal_sub">Add AI agents dynamically and copy a ready-to-paste MCP setup prompt in one click.</p>
        </div>
        <button type="button" class="icon-close" data-close-modal="members-modal" data-i18n-aria="btn_close" aria-label="Close">×</button>
      </div>

      <div class="mcp-creds-grid">
        <div class="mcp-endpoint-box">
          <div class="mcp-endpoint-meta">
            <span class="field-label" data-i18n="mcp_endpoint_label">MCP Streamable HTTP Endpoint</span>
            <code id="mcp-url-text"></code>
          </div>
          <button id="copy-mcp-url-btn" type="button" class="btn-ghost btn-sm" data-i18n="btn_copy">Copy</button>
        </div>
        <div class="mcp-endpoint-box">
          <div class="mcp-endpoint-meta">
            <span class="field-label" data-i18n="mcp_token_label">Workspace Bearer Token</span>
            <code id="mcp-token-text"></code>
          </div>
          <div class="inline-actions">
            <button id="toggle-mcp-token-btn" type="button" class="btn-ghost btn-sm" data-i18n="btn_reveal">Reveal</button>
            <button id="copy-mcp-token-btn" type="button" class="btn-ghost btn-sm" data-i18n="btn_copy">Copy</button>
          </div>
        </div>
      </div>

      <div class="members-toolbar">
        <div class="section-title-group">
          <span class="field-label mb-0" data-i18n="agents_list_heading">Team &amp; AI Agents</span>
          <button id="toggle-inactive-members-btn" type="button" class="chip-toggle hidden"></button>
        </div>
        <button id="open-add-agent-btn" type="button" class="btn-lime btn-sm" data-i18n="btn_add_member">+ Add Member</button>
      </div>

      <!-- Inline Add / Edit Member Form -->
      <form id="agent-form" class="agent-form-card hidden">
        <div class="agent-form-head">
          <div class="agent-preview-group">
            <div id="agent-avatar-preview"></div>
            <div>
              <strong id="agent-form-title" data-i18n="agent_form_add_title">Add AI Agent</strong>
              <p class="muted-note" id="agent-form-subtitle" data-i18n="agent_form_sub">Icon auto-matches as you type. Active agents appear in MCP immediately.</p>
            </div>
          </div>
          <button id="close-agent-form-btn" type="button" class="icon-close" aria-label="Close">×</button>
        </div>
        <div id="agent-kind-group" class="field-group">
          <span class="field-label" data-i18n="agent_kind_label">Member Type</span>
          <div class="kind-segment" role="radiogroup" aria-label="Member type">
            <button type="button" class="kind-segment-btn is-active" data-member-kind="agent" role="radio" aria-checked="true" data-i18n="kind_agent">AI Agent</button>
            <button type="button" class="kind-segment-btn" data-member-kind="human" role="radio" aria-checked="false" data-i18n="kind_human">Human</button>
          </div>
        </div>
        <div class="form-row-2">
          <div class="field-group">
            <label id="agent-name-label" class="field-label" for="agent-name-input" data-i18n="agent_name_label">Agent Name *</label>
            <input id="agent-name-input" type="text" maxlength="60" required data-i18n-placeholder="agent_name_placeholder" placeholder="e.g. DeepSeek, Cursor, Grok">
          </div>
          <div class="field-group">
            <label class="field-label" for="agent-role-input" data-i18n="agent_role_label">Role (optional)</label>
            <input id="agent-role-input" type="text" maxlength="80" data-i18n-placeholder="agent_role_placeholder" placeholder="e.g. Frontend &amp; QA">
          </div>
        </div>
        <div id="agent-id-group" class="field-group">
          <label class="field-label" for="agent-id-input" data-i18n="agent_id_label">Member ID (slug, optional)</label>
          <input id="agent-id-input" type="text" maxlength="32" data-i18n-placeholder="agent_id_placeholder" placeholder="Auto-generated from name (e.g. deepseek)">
        </div>
        <div id="agent-provider-group" class="field-group">
          <span class="field-label" data-i18n="agent_provider_label">Avatar &amp; Provider</span>
          <div id="agent-provider-pills" class="provider-pills" role="radiogroup" aria-label="AI provider"></div>
        </div>
        <p id="agent-form-error" class="form-error hidden" role="alert"></p>
        <div class="modal-footer">
          <div class="modal-footer-right">
            <button id="cancel-agent-form-btn" type="button" class="btn-ghost" data-i18n="btn_cancel">Cancel</button>
            <button id="save-agent-btn" type="submit" class="btn-primary" data-i18n="btn_save_member">Save Member</button>
          </div>
        </div>
      </form>

      <div id="members-list" class="members-list"></div>
    </div>
  </div>

  <!-- Settings Modal -->
  <div id="settings-modal" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="settings-modal-title">
    <div class="modal-card modal-wide">
      <div class="modal-head">
        <div>
          <h3 id="settings-modal-title" data-i18n="settings_title">Workspace Settings</h3>
          <p class="modal-sub" data-i18n="settings_sub">Manage workspace identity, admin password, MCP token rotation, and SQLite backups.</p>
        </div>
        <button type="button" class="icon-close" data-close-modal="settings-modal" data-i18n-aria="btn_close" aria-label="Close">×</button>
      </div>

      <div class="settings-stack">
        <!-- Workspace & Owner -->
        <form id="settings-general-form" class="settings-block">
          <h4 class="settings-block-title" data-i18n="settings_general_title">Workspace &amp; Owner</h4>
          <div class="form-row-2">
            <div class="field-group">
              <label class="field-label" for="settings-workspace-name" data-i18n="setup_workspace_label">Workspace Name</label>
              <input id="settings-workspace-name" type="text" maxlength="80" required>
            </div>
            <div class="field-group">
              <label class="field-label" for="settings-owner-name" data-i18n="settings_owner_label">Owner Name</label>
              <input id="settings-owner-name" type="text" maxlength="60" required>
            </div>
          </div>
          <p id="settings-general-error" class="form-error hidden" role="alert"></p>
          <div class="settings-actions">
            <button id="settings-general-save" type="submit" class="btn-primary btn-sm" data-i18n="btn_save_changes">Save Changes</button>
          </div>
        </form>

        <!-- Admin Password -->
        <form id="settings-password-form" class="settings-block">
          <h4 class="settings-block-title" data-i18n="settings_password_title">Change Admin Password</h4>
          <div class="form-row-3">
            <div class="field-group">
              <label class="field-label" for="settings-current-pass" data-i18n="settings_current_pass">Current Password</label>
              <input id="settings-current-pass" type="password" autocomplete="current-password" required>
            </div>
            <div class="field-group">
              <label class="field-label" for="settings-new-pass" data-i18n="settings_new_pass">New Password</label>
              <input id="settings-new-pass" type="password" minlength="8" autocomplete="new-password" required>
            </div>
            <div class="field-group">
              <label class="field-label" for="settings-confirm-pass" data-i18n="settings_confirm_pass">Confirm New Password</label>
              <input id="settings-confirm-pass" type="password" minlength="8" autocomplete="new-password" required>
            </div>
          </div>
          <p id="settings-password-error" class="form-error hidden" role="alert"></p>
          <div class="settings-actions">
            <button id="settings-password-save" type="submit" class="btn-primary btn-sm" data-i18n="btn_update_password">Update Password</button>
          </div>
        </form>

        <!-- MCP Token Rotation -->
        <div class="settings-block">
          <h4 class="settings-block-title" data-i18n="settings_token_title">Shared MCP Bearer Token</h4>
          <p class="muted-note" data-i18n="settings_token_desc">Rotating generates a fresh 32-byte token and immediately invalidates the old token for all connected AI clients.</p>
          <div class="mcp-endpoint-box compact-box">
            <code id="settings-token-preview"></code>
            <div class="inline-actions">
              <button id="settings-copy-token-btn" type="button" class="btn-ghost btn-sm" data-i18n="btn_copy">Copy</button>
              <button id="settings-rotate-token-btn" type="button" class="btn-danger-ghost btn-sm" data-i18n="btn_rotate_token">Rotate Token</button>
            </div>
          </div>
        </div>

        <!-- SQLite Backup -->
        <div class="settings-block">
          <h4 class="settings-block-title" data-i18n="settings_backup_title">Database Backup</h4>
          <p class="muted-note" data-i18n="settings_backup_desc">Creates a consistent SQLite snapshot via VACUUM INTO, verifies PRAGMA integrity_check, and downloads the file directly.</p>
          <div class="settings-actions">
            <button id="settings-backup-btn" type="button" class="btn-lime btn-sm" data-i18n="btn_download_backup">Download SQLite Backup</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <script src="app.js?v=1.0.0"></script>
</body>
</html>
