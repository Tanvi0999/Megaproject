(function () {
  const STORAGE_KEY = 'studentpath_teacher_sidebar_collapsed';

  const NAV_ITEMS = [
    { key: 'dashboard', label: 'Dashboard', icon: 'dashboard', href: 'teacher-dashboard.html' },
    { key: 'attendance', label: 'Attendance Prediction', icon: 'event_upcoming', href: 'att-pre.html' },
    { key: 'marks', label: 'Marks Prediction', icon: 'query_stats', href: 'mark-pre.html' },
    { key: 'career', label: 'Career Recommendation', icon: 'explore', href: 'career.html' },
    { key: 'records', label: 'Student Records', icon: 'school', href: 'std-rec.html' }
  ];

  function isCollapsed() {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch (e) {
      return false;
    }
  }

  function applyCollapsedState(collapsed) {
    document.documentElement.classList.toggle('sp-sidebar-collapsed', collapsed);
    if (document.body) {
      document.body.classList.toggle('sp-sidebar-collapsed', collapsed);
    }

    const icon = document.getElementById('sp-sidebar-toggle-icon');
    const button = document.getElementById('sp-sidebar-toggle');
    if (icon) {
      icon.textContent = collapsed ? 'chevron_right' : 'chevron_left';
    }
    if (button) {
      const label = collapsed ? 'Expand navigation' : 'Collapse navigation';
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
      button.setAttribute('aria-expanded', String(!collapsed));
    }
  }

  function toggleTeacherSidebar() {
    const next = !document.documentElement.classList.contains('sp-sidebar-collapsed');
    try {
      localStorage.setItem(STORAGE_KEY, String(next));
    } catch (e) {
      // ignore storage errors
    }
    applyCollapsedState(next);
  }

  function handleLogout() {
    if (typeof window.logoutTeacher === 'function') {
      window.logoutTeacher();
      return;
    }
    try {
      sessionStorage.clear();
      localStorage.removeItem('currentUser');
      localStorage.removeItem('studentpath_teacher');
      localStorage.removeItem('teacher_name');
      localStorage.removeItem('keycloak_token');
    } catch (e) {
      console.error('Error clearing logout data:', e);
    }
    window.top.location.href = '/login';
  }

  function getInitialTeacherProfile() {
    let user = null;
    const objectKeys = ['currentUser', 'studentpath_teacher', 'authenticatedTeacher', 'facultyUser', 'user', 'studentpath_auth'];
    for (const key of objectKeys) {
      try {
        const raw = sessionStorage.getItem(key) || localStorage.getItem(key);
        if (!raw) continue;
        if (raw.trim().startsWith('{')) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            user = parsed;
            break;
          }
        } else if (raw.trim()) {
          user = { name: raw.trim() };
          break;
        }
      } catch (e) {
        // ignore invalid JSON
      }
    }

    const storedName =
      sessionStorage.getItem('teacher_name') ||
      localStorage.getItem('teacher_name') ||
      sessionStorage.getItem('teacherName') ||
      localStorage.getItem('teacherName') ||
      (user && (user.name || user.fullName || user.username)) ||
      'Authenticated Faculty';

    const storedRole =
      sessionStorage.getItem('teacherRole') ||
      localStorage.getItem('teacherRole') ||
      (user && (user.role || user.title || user.facultyId || user.dept || user.department)) ||
      'Session Active';

    return {
      name: String(storedName).trim() || 'Authenticated Faculty',
      role: String(storedRole).trim() || 'Session Active'
    };
  }

  function updateSidebarProfile() {
    const profile = getInitialTeacherProfile();
    const nameEl = document.getElementById('sidebar-user-name');
    const roleEl = document.getElementById('sidebar-user-role');
    if (nameEl) nameEl.textContent = profile.name;
    if (roleEl) roleEl.textContent = profile.role;
  }

  function renderTeacherSidebar() {
    const aside = document.getElementById('sp-teacher-sidebar');
    if (!aside) return;

    const activeKey = aside.getAttribute('data-active') || 'dashboard';
    const collapsed = isCollapsed();
    const toggleLabel = collapsed ? 'Expand navigation' : 'Collapse navigation';

    const navHtml = NAV_ITEMS.map((item) => {
      const active = item.key === activeKey;
      const href = active ? 'javascript:void(0)' : item.href;
      const activeClass = active ? ' is-active' : '';
      const ariaCurrent = active ? ' aria-current="page"' : '';
      return `<a class="sp-sidebar-link${activeClass}" data-nav-key="${item.key}" href="${href}" title="${item.label}"${ariaCurrent}>` +
        `<span class="material-symbols-outlined">${item.icon}</span>` +
        `<span class="sp-sidebar-label">${item.label}</span>` +
        `</a>`;
    }).join('');

    aside.innerHTML =
      `<div class="sp-sidebar-top">` +
        `<div class="sp-sidebar-brand">` +
          `<div class="sp-sidebar-brand-info">` +
            `<div class="sp-sidebar-brand-row">` +
              `<div class="sp-sidebar-logo">` +
                `<span class="material-symbols-outlined">school</span>` +
              `</div>` +
              `<span class="sp-sidebar-brand-name">StudentPath</span>` +
            `</div>` +
            `<p class="sp-sidebar-subtitle">Intelligent Profiling &amp; Telemetry</p>` +
          `</div>` +
          `<button id="sp-sidebar-toggle" class="sp-sidebar-toggle" type="button" aria-label="${toggleLabel}" title="${toggleLabel}" aria-expanded="${!collapsed}">` +
            `<span id="sp-sidebar-toggle-icon" class="material-symbols-outlined">${collapsed ? 'chevron_right' : 'chevron_left'}</span>` +
          `</button>` +
        `</div>` +
        `<nav class="sp-sidebar-nav" aria-label="Teacher Navigation">${navHtml}</nav>` +
      `</div>` +
      `<div class="sp-sidebar-footer">` +
        `<div class="sp-sidebar-profile">` +
          `<div class="sp-sidebar-avatar" id="sidebar-user-avatar">` +
            `<span class="material-symbols-outlined">person</span>` +
          `</div>` +
          `<div class="sp-sidebar-profile-details">` +
            `<p class="sp-sidebar-user-name" id="sidebar-user-name">Authenticated Faculty</p>` +
            `<p class="sp-sidebar-user-role" id="sidebar-user-role">Session Active</p>` +
          `</div>` +
        `</div>` +
        `<div class="sp-sidebar-actions">` +
          `<button type="button" class="sp-sidebar-action-btn" title="Settings" aria-label="Settings">` +
            `<span class="material-symbols-outlined">settings</span>` +
            `<span class="sp-sidebar-action-label">Settings</span>` +
          `</button>` +
          `<button type="button" id="sp-sidebar-logout-btn" class="sp-sidebar-action-btn" title="Logout" aria-label="Logout">` +
            `<span class="material-symbols-outlined">logout</span>` +
            `<span class="sp-sidebar-action-label">Logout</span>` +
          `</button>` +
        `</div>` +
      `</div>`;

    const toggleBtn = document.getElementById('sp-sidebar-toggle');
    if (toggleBtn) toggleBtn.addEventListener('click', toggleTeacherSidebar);

    const logoutBtn = document.getElementById('sp-sidebar-logout-btn');
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);

    applyCollapsedState(collapsed);
    updateSidebarProfile();
  }

  // Apply persisted collapsed state immediately to avoid layout jump on navigation
  applyCollapsedState(isCollapsed());

  window.toggleTeacherSidebar = toggleTeacherSidebar;

  // Render immediately if the sidebar placeholder is already in the DOM
  if (document.getElementById('sp-teacher-sidebar')) {
    renderTeacherSidebar();
  } else {
    document.addEventListener('DOMContentLoaded', renderTeacherSidebar);
  }

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      applyCollapsedState(isCollapsed());
    }
    updateSidebarProfile();
  });
})();
