'use strict';

(function () {
  const STORAGE_KEYS = {
    INITIALIZED: 'stridelog_standalone_init_v1',
    ACTIVITIES: 'stridelog_standalone_activities_v1',
    WORKOUTS: 'stridelog_standalone_workouts_v1',
    WATER: 'stridelog_standalone_water_v1',
    PROFILE: 'stridelog_standalone_profile_v1',
  };

  const DEFAULT_PROFILE = {
    displayName: 'Alex Morgan',
    fitnessFocus: 'General Fitness',
    dailyActivityGoalMinutes: 60,
    dailyActivityCountGoal: 2,
    dailyWorkoutGoalMinutes: 30,
    dailyWaterGoalMl: 2500,
    weeklyActiveDaysGoal: 5,
  };

  const VIEW_LABELS = {
    dashboard: 'Dashboard',
    activities: 'Activity Tracker',
    workouts: 'Workout Tracker',
    water: 'Water Intake',
    goals: 'Daily Goals',
    reports: 'Progress Reports',
    profile: 'User Profile',
  };

  const charts = {
    dashTrend: null,
    waterTrend: null,
    repTrend: null,
    repCategory: null,
  };

  let activeView = 'dashboard';
  let actFilter = 'All';
  let actSearch = '';
  let wrkFilter = 'All';
  let reportPreset = '7d';
  let toastTimer = null;

  // Date Helpers
  function formatLocalDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getTodayDate() {
    return formatLocalDate(new Date());
  }

  function getShiftDate(offset) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return formatLocalDate(d);
  }

  function getCurrentTime() {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  function formatDisplayDate(dateStr) {
    const parts = String(dateStr).split('-').map(Number);
    if (parts.length !== 3 || !parts[0]) return dateStr;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function formatShortDate(dateStr) {
    const parts = String(dateStr).split('-').map(Number);
    if (parts.length !== 3 || !parts[0]) return dateStr;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function getDateRangeArray(startStr, endStr) {
    const list = [];
    const sParts = startStr.split('-').map(Number);
    const eParts = endStr.split('-').map(Number);
    if (sParts.length !== 3 || eParts.length !== 3) return list;
    const cursor = new Date(sParts[0], sParts[1] - 1, sParts[2]);
    const end = new Date(eParts[0], eParts[1] - 1, eParts[2]);
    let guard = 0;
    while (cursor <= end && guard < 366) {
      list.push(formatLocalDate(cursor));
      cursor.setDate(cursor.getDate() + 1);
      guard += 1;
    }
    return list;
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function generateId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  }

  // Seed & Storage
  function createSeedState() {
    const today = getTodayDate();
    const d1 = getShiftDate(-1);
    const d2 = getShiftDate(-2);
    const d3 = getShiftDate(-3);
    const d4 = getShiftDate(-4);
    const d5 = getShiftDate(-5);
    const d6 = getShiftDate(-6);

    return {
      activities: [
        { id: 'act_1', name: 'Morning Brisk Walk', category: 'Walking', duration: 28, date: today, notes: 'Neighborhood loop before work', createdAt: Date.now() - 10800000 },
        { id: 'act_2', name: 'Evening Mobility Flow', category: 'Yoga', duration: 20, date: d1, notes: 'Hip and shoulder recovery routine', createdAt: Date.now() - 86400000 },
        { id: 'act_3', name: '5K Riverside Run', category: 'Running', duration: 32, date: d2, notes: 'Steady aerobic pace', createdAt: Date.now() - 172800000 },
        { id: 'act_4', name: 'Commute Bike Ride', category: 'Cycling', duration: 40, date: d3, notes: 'Round-trip park trail', createdAt: Date.now() - 259200000 },
        { id: 'act_5', name: 'Lunchtime Walk', category: 'Walking', duration: 25, date: d4, notes: 'Outdoor step break', createdAt: Date.now() - 345600000 },
        { id: 'act_6', name: 'Weekend Trail Jog', category: 'Running', duration: 45, date: d6, notes: 'Easy hills with light cooldown', createdAt: Date.now() - 518400000 },
      ],
      workouts: [
        { id: 'wrk_1', title: 'Upper Body Strength', type: 'Strength Training', duration: 35, intensity: 'Moderate', date: today, notes: 'Push-ups, rows, overhead press', createdAt: Date.now() - 5400000 },
        { id: 'wrk_2', title: 'Core & Stability Circuit', type: 'Core & Mobility', duration: 25, intensity: 'Moderate', date: d1, notes: 'Planks, dead bugs, bird-dogs', createdAt: Date.now() - 90000000 },
        { id: 'wrk_3', title: 'Interval Conditioning', type: 'HIIT', duration: 22, intensity: 'Vigorous', date: d3, notes: '30s work / 30s rest intervals', createdAt: Date.now() - 265000000 },
        { id: 'wrk_4', title: 'Lower Body Resistance', type: 'Strength Training', duration: 40, intensity: 'Vigorous', date: d5, notes: 'Squats, lunges, calf raises', createdAt: Date.now() - 432000000 },
      ],
      waterLogs: [
        { id: 'wat_1', amountMl: 500, date: today, time: '07:45', note: 'Morning bottle', createdAt: Date.now() - 14400000 },
        { id: 'wat_2', amountMl: 500, date: today, time: '11:15', note: 'Post-walk hydration', createdAt: Date.now() - 8400000 },
        { id: 'wat_3', amountMl: 500, date: today, time: '14:30', note: 'Afternoon glass', createdAt: Date.now() - 3600000 },
        { id: 'wat_4', amountMl: 2200, date: d1, time: '19:00', note: 'Daily total', createdAt: Date.now() - 86400000 },
        { id: 'wat_5', amountMl: 2600, date: d2, time: '20:00', note: 'Daily total', createdAt: Date.now() - 172800000 },
        { id: 'wat_6', amountMl: 2100, date: d3, time: '19:30', note: 'Daily total', createdAt: Date.now() - 259200000 },
        { id: 'wat_7', amountMl: 2500, date: d4, time: '20:15', note: 'Daily total', createdAt: Date.now() - 345600000 },
        { id: 'wat_8', amountMl: 1900, date: d5, time: '18:45', note: 'Daily total', createdAt: Date.now() - 432000000 },
        { id: 'wat_9', amountMl: 2700, date: d6, time: '20:30', note: 'Daily total', createdAt: Date.now() - 518400000 },
      ],
      profile: Object.assign({}, DEFAULT_PROFILE),
    };
  }

  function safeParse(raw, fallback) {
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function loadState() {
    try {
      if (!localStorage.getItem(STORAGE_KEYS.INITIALIZED)) {
        const seed = createSeedState();
        saveState(seed);
        return seed;
      }
      return {
        activities: safeParse(localStorage.getItem(STORAGE_KEYS.ACTIVITIES), []),
        workouts: safeParse(localStorage.getItem(STORAGE_KEYS.WORKOUTS), []),
        waterLogs: safeParse(localStorage.getItem(STORAGE_KEYS.WATER), []),
        profile: Object.assign({}, DEFAULT_PROFILE, safeParse(localStorage.getItem(STORAGE_KEYS.PROFILE), DEFAULT_PROFILE)),
      };
    } catch (_) {
      return createSeedState();
    }
  }

  function saveState(nextState) {
    try {
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(nextState.activities));
      localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(nextState.workouts));
      localStorage.setItem(STORAGE_KEYS.WATER, JSON.stringify(nextState.waterLogs));
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(nextState.profile));
    } catch (_) {
      // Ignore quota errors
    }
  }

  let state = loadState();

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.hidden = true;
    }, 2800);
  }

  // Navigation
  function switchView(view) {
    activeView = view;
    document.querySelectorAll('.view-section').forEach(function (sec) {
      sec.classList.toggle('is-active', sec.id === 'view-' + view);
    });
    document.querySelectorAll('.nav-link').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.view === view);
    });
    const titleEl = document.getElementById('topbar-title');
    if (titleEl) titleEl.textContent = VIEW_LABELS[view] || 'Dashboard';

    const topCta = document.getElementById('topbar-cta');
    if (topCta) topCta.dataset.view = view === 'workouts' ? 'workouts' : 'activities';

    closeDrawer();
    renderAll();
  }

  function openDrawer() {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('drawer-backdrop');
    if (sidebar) sidebar.classList.add('is-open');
    if (backdrop) backdrop.hidden = false;
  }

  function closeDrawer() {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('drawer-backdrop');
    if (sidebar) sidebar.classList.remove('is-open');
    if (backdrop) backdrop.hidden = true;
  }

  // Chart Builders
  function destroyChart(key) {
    if (charts[key]) {
      charts[key].destroy();
      charts[key] = null;
    }
  }

  function renderStackedTrendChart(key, canvasId, labels, actMins, wrkMins) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined') return;
    destroyChart(key);
    charts[key] = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Activities (min)',
            data: actMins,
            backgroundColor: '#0f766e',
            borderRadius: 4,
            barPercentage: 0.65,
          },
          {
            label: 'Workouts (min)',
            data: wrkMins,
            backgroundColor: '#34d399',
            borderRadius: 4,
            barPercentage: 0.65,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { stacked: true, grid: { display: false }, border: { display: false } },
          y: {
            stacked: true,
            beginAtZero: true,
            border: { display: false },
            grid: { color: '#f1f5f9' },
            ticks: {
              callback: function (v) { return v + 'm'; },
            },
          },
        },
        plugins: {
          legend: { position: 'top', align: 'end' },
        },
      },
    });
  }

  function renderWaterChart(labels, volumes, goalMl) {
    const canvas = document.getElementById('water-trend-chart');
    if (!canvas || typeof Chart === 'undefined') return;
    destroyChart('waterTrend');
    charts.waterTrend = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Water (ml)',
            data: volumes,
            backgroundColor: volumes.map(function (v) { return v >= goalMl ? '#0284c7' : '#7dd3fc'; }),
            borderRadius: 4,
            barPercentage: 0.6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, border: { display: false } },
          y: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: '#f1f5f9' },
            ticks: { callback: function (v) { return v + 'ml'; } },
          },
        },
      },
    });
  }

  function renderCategoryDoughnut(labels, values) {
    const canvas = document.getElementById('rep-category-chart');
    if (!canvas || typeof Chart === 'undefined') return;
    destroyChart('repCategory');
    if (!values.length) return;
    charts.repCategory = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [
          {
            data: values,
            backgroundColor: ['#0f766e', '#0284c7', '#059669', '#d97706', '#475569', '#94a3b8'],
            borderColor: '#ffffff',
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: { legend: { position: 'bottom' } },
      },
    });
  }

  // Renderers
  function renderSidebarProfile() {
    const p = state.profile;
    const initials =
      p.displayName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(function (w) { return (w[0] || '').toUpperCase(); })
        .join('') || 'U';
    document.getElementById('sidebar-initials').textContent = initials;
    document.getElementById('sidebar-name').textContent = p.displayName;
    document.getElementById('sidebar-focus').textContent = p.fitnessFocus;
    const profAvatar = document.getElementById('prof-avatar');
    if (profAvatar) profAvatar.textContent = initials;
  }

  function renderDashboard() {
    const today = getTodayDate();
    const p = state.profile;
    const todayAct = state.activities.filter(function (a) { return a.date === today; });
    const todayWrk = state.workouts.filter(function (w) { return w.date === today; });
    const todayWat = state.waterLogs.filter(function (w) { return w.date === today; });

    const actMins = todayAct.reduce(function (s, a) { return s + a.duration; }, 0);
    const wrkMins = todayWrk.reduce(function (s, w) { return s + w.duration; }, 0);
    const totalMins = actMins + wrkMins;
    const waterMl = todayWat.reduce(function (s, w) { return s + w.amountMl; }, 0);
    const sessionsCount = todayAct.length + todayWrk.length;

    const actPct = Math.min(100, Math.round((totalMins / Math.max(1, p.dailyActivityGoalMinutes)) * 100));
    const wrkPct = Math.min(100, Math.round((wrkMins / Math.max(1, p.dailyWorkoutGoalMinutes)) * 100));
    const watPct = Math.min(100, Math.round((waterMl / Math.max(1, p.dailyWaterGoalMl)) * 100));
    const sesPct = Math.min(100, Math.round((sessionsCount / Math.max(1, p.dailyActivityCountGoal)) * 100));
    const overallPct = Math.round((actPct + wrkPct + watPct) / 3);

    document.getElementById('dash-date-line').textContent = `${formatDisplayDate(today)} · ${p.fitnessFocus}`;
    document.getElementById('dash-welcome').textContent = `Welcome back, ${p.displayName}`;
    document.getElementById('dash-subtitle').textContent =
      totalMins >= p.dailyActivityGoalMinutes && wrkMins >= p.dailyWorkoutGoalMinutes && waterMl >= p.dailyWaterGoalMl
        ? 'All daily activity, workout, and hydration targets are complete for today.'
        : `You are at ${overallPct}% overall daily goal completion with ${totalMins} active minutes logged today.`;

    const banner = document.getElementById('dash-goal-banner');
    if (totalMins >= p.dailyActivityGoalMinutes) {
      banner.hidden = false;
      banner.textContent = `Daily active minutes goal achieved (${totalMins} / ${p.dailyActivityGoalMinutes} min). Consistent movement adds up!`;
    } else {
      banner.hidden = true;
    }

    document.getElementById('kpi-active-mins').textContent = totalMins;
    document.getElementById('kpi-active-goal').textContent = `Goal: ${p.dailyActivityGoalMinutes} min`;
    document.getElementById('kpi-active-pct').textContent = `${actPct}%`;
    document.getElementById('kpi-active-bar').style.width = `${actPct}%`;

    document.getElementById('kpi-workout-mins').textContent = wrkMins;
    document.getElementById('kpi-workout-meta').textContent = `${todayWrk.length} session${todayWrk.length === 1 ? '' : 's'} · Goal ${p.dailyWorkoutGoalMinutes} min`;
    document.getElementById('kpi-workout-pct').textContent = `${wrkPct}%`;
    document.getElementById('kpi-workout-bar').style.width = `${wrkPct}%`;

    document.getElementById('kpi-water-ml').textContent = waterMl;
    document.getElementById('kpi-water-goal').textContent = `Goal: ${p.dailyWaterGoalMl} ml`;
    document.getElementById('kpi-water-pct').textContent = `${watPct}%`;
    document.getElementById('kpi-water-bar').style.width = `${watPct}%`;

    document.getElementById('kpi-sessions-count').textContent = sessionsCount;
    document.getElementById('kpi-sessions-target').textContent = `/ ${p.dailyActivityCountGoal}`;
    document.getElementById('kpi-sessions-pct').textContent = `${sesPct}%`;
    document.getElementById('kpi-sessions-bar').style.width = `${sesPct}%`;

    // Today summary list
    const combined = todayAct
      .map(function (a) {
        return { title: a.name, meta: `Activity · ${a.category} · ${a.duration} min`, notes: a.notes, view: 'activities', createdAt: a.createdAt };
      })
      .concat(
        todayWrk.map(function (w) {
          return { title: w.title, meta: `Workout · ${w.type} · ${w.duration} min`, notes: w.notes, view: 'workouts', createdAt: w.createdAt };
        })
      )
      .sort(function (a, b) { return b.createdAt - a.createdAt; });

    document.getElementById('dash-today-count').textContent = `${combined.length} logged item${combined.length === 1 ? '' : 's'} for today`;
    const listEl = document.getElementById('dash-today-list');
    if (combined.length === 0) {
      listEl.innerHTML = '<div class="empty-state"><p>No activities recorded today yet</p><span>Use + Log Activity to start tracking today\'s progress.</span></div>';
    } else {
      listEl.innerHTML = combined
        .slice(0, 6)
        .map(function (item) {
          return `<div class="record-item">
            <div class="record-main">
              <div class="record-title">${escapeHtml(item.title)}</div>
              <div class="record-meta">${escapeHtml(item.meta)}</div>
              ${item.notes ? `<div class="record-notes">${escapeHtml(item.notes)}</div>` : ''}
            </div>
            <button type="button" class="text-link" data-view="${item.view}">Edit</button>
          </div>`;
        })
        .join('');
    }

    if (activeView === 'dashboard') {
      const dates = getDateRangeArray(getShiftDate(-6), today);
      const labels = dates.map(function (d) { return d === today ? 'Today' : formatShortDate(d); });
      const actSeries = dates.map(function (d) {
        return state.activities.filter(function (a) { return a.date === d; }).reduce(function (s, a) { return s + a.duration; }, 0);
      });
      const wrkSeries = dates.map(function (d) {
        return state.workouts.filter(function (w) { return w.date === d; }).reduce(function (s, w) { return s + w.duration; }, 0);
      });
      renderStackedTrendChart('dashTrend', 'dash-trend-chart', labels, actSeries, wrkSeries);
    }
  }

  function renderActivities() {
    const filtered = state.activities
      .filter(function (a) {
        if (actFilter !== 'All' && a.category !== actFilter) return false;
        if (actSearch.trim()) {
          const q = actSearch.toLowerCase();
          return a.name.toLowerCase().includes(q) || a.category.toLowerCase().includes(q) || (a.notes || '').toLowerCase().includes(q);
        }
        return true;
      })
      .sort(function (a, b) {
        return b.date !== a.date ? b.date.localeCompare(a.date) : b.createdAt - a.createdAt;
      });

    const totalMins = filtered.reduce(function (s, a) { return s + a.duration; }, 0);
    document.getElementById('act-list-meta').textContent = `${filtered.length} record${filtered.length === 1 ? '' : 's'} · ${totalMins} total minutes`;

    const listEl = document.getElementById('act-list');
    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state">
        <p>${state.activities.length === 0 ? 'No activities logged yet' : 'No matching activities'}</p>
        <span>${state.activities.length === 0 ? 'Record your first walk, run, bike ride, or yoga session.' : 'Adjust your search or category filter.'}</span>
      </div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map(function (entry) {
        return `<div class="record-item">
          <div class="record-main">
            <div class="record-title">${escapeHtml(entry.name)}</div>
            <div class="record-meta">${escapeHtml(entry.category)} · ${entry.duration} min · ${formatDisplayDate(entry.date)}</div>
            ${entry.notes ? `<div class="record-notes">${escapeHtml(entry.notes)}</div>` : ''}
          </div>
          <div class="record-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-edit-act="${entry.id}">Edit</button>
            <button type="button" class="btn btn-danger-outline btn-sm" data-del-act="${entry.id}">Delete</button>
          </div>
        </div>`;
      })
      .join('');
  }

  function renderWorkouts() {
    const filtered = state.workouts
      .filter(function (w) { return wrkFilter === 'All' || w.type === wrkFilter; })
      .sort(function (a, b) {
        return b.date !== a.date ? b.date.localeCompare(a.date) : b.createdAt - a.createdAt;
      });

    const totalMins = filtered.reduce(function (s, w) { return s + w.duration; }, 0);
    document.getElementById('wrk-list-meta').textContent = `${filtered.length} session${filtered.length === 1 ? '' : 's'} · ${totalMins} min total`;

    const listEl = document.getElementById('wrk-list');
    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state">
        <p>${state.workouts.length === 0 ? 'No workouts recorded yet' : 'No workouts match this type'}</p>
        <span>Use the form to log a workout session.</span>
      </div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map(function (entry) {
        return `<div class="record-item">
          <div class="record-main">
            <div class="record-title">${escapeHtml(entry.title)}</div>
            <div class="record-meta">${escapeHtml(entry.type)} · ${escapeHtml(entry.intensity)} intensity · ${entry.duration} min · ${formatDisplayDate(entry.date)}</div>
            ${entry.notes ? `<div class="record-notes">${escapeHtml(entry.notes)}</div>` : ''}
          </div>
          <div class="record-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-edit-wrk="${entry.id}">Edit</button>
            <button type="button" class="btn btn-danger-outline btn-sm" data-del-wrk="${entry.id}">Delete</button>
          </div>
        </div>`;
      })
      .join('');
  }

  function renderWater() {
    const today = getTodayDate();
    const goalMl = state.profile.dailyWaterGoalMl;
    const todayLogs = state.waterLogs
      .filter(function (w) { return w.date === today; })
      .sort(function (a, b) { return b.createdAt - a.createdAt; });

    const totalMl = todayLogs.reduce(function (s, w) { return s + w.amountMl; }, 0);
    const pct = Math.min(100, Math.round((totalMl / Math.max(1, goalMl)) * 100));
    const remaining = Math.max(0, goalMl - totalMl);

    document.getElementById('water-today-total').textContent = totalMl;
    document.getElementById('water-today-goal').textContent = `/ ${goalMl} ml (${(totalMl / 1000).toFixed(2)} L)`;
    document.getElementById('water-remaining-text').textContent =
      remaining === 0 ? 'Daily hydration goal reached. Great consistency!' : `${remaining} ml remaining to reach today's target`;
    document.getElementById('water-gauge-fill').style.height = `${pct}%`;
    document.getElementById('water-gauge-box').setAttribute('aria-valuenow', String(pct));
    document.getElementById('water-pct-label').textContent = `${pct}%`;
    document.getElementById('water-goal-input').value = goalMl;

    const banner = document.getElementById('water-goal-banner');
    if (remaining === 0) {
      banner.hidden = false;
      banner.textContent = `You have met your ${goalMl} ml hydration target for today.`;
    } else {
      banner.hidden = true;
    }

    document.getElementById('water-log-count').textContent = `${todayLogs.length} entr${todayLogs.length === 1 ? 'y' : 'ies'}`;
    const listEl = document.getElementById('water-today-list');
    if (todayLogs.length === 0) {
      listEl.innerHTML = '<div class="empty-state"><p>No water logged today yet</p><span>Use the quick-add buttons above to log water intake.</span></div>';
    } else {
      listEl.innerHTML = todayLogs
        .map(function (entry) {
          return `<div class="record-item">
            <div class="record-main">
              <div class="record-title">+${entry.amountMl} ml</div>
              <div class="record-meta">${escapeHtml(entry.time)} · ${escapeHtml(entry.note || 'Water intake')}</div>
            </div>
            <button type="button" class="btn btn-danger-outline btn-sm" data-del-wat="${entry.id}">Remove</button>
          </div>`;
        })
        .join('');
    }

    if (activeView === 'water') {
      const dates = getDateRangeArray(getShiftDate(-6), today);
      const labels = dates.map(function (d) { return d === today ? 'Today' : formatShortDate(d); });
      const vols = dates.map(function (d) {
        return state.waterLogs.filter(function (w) { return w.date === d; }).reduce(function (s, w) { return s + w.amountMl; }, 0);
      });
      renderWaterChart(labels, vols, goalMl);
    }
  }

  function renderGoals() {
    const today = getTodayDate();
    const p = state.profile;
    const todayAct = state.activities.filter(function (a) { return a.date === today; });
    const todayWrk = state.workouts.filter(function (w) { return w.date === today; });
    const todayWat = state.waterLogs.filter(function (w) { return w.date === today; });

    const totalActiveMins =
      todayAct.reduce(function (s, a) { return s + a.duration; }, 0) +
      todayWrk.reduce(function (s, w) { return s + w.duration; }, 0);
    const totalWrkMins = todayWrk.reduce(function (s, w) { return s + w.duration; }, 0);
    const totalSessions = todayAct.length + todayWrk.length;
    const totalWater = todayWat.reduce(function (s, w) { return s + w.amountMl; }, 0);

    const last7 = getDateRangeArray(getShiftDate(-6), today);
    const activeDays = last7.filter(function (d) {
      return state.activities.some(function (a) { return a.date === d; }) || state.workouts.some(function (w) { return w.date === d; });
    }).length;

    const goals = [
      { label: 'Daily Active Minutes', cur: totalActiveMins, target: p.dailyActivityGoalMinutes, unit: 'min', fill: 'fill-teal', msg: 'Daily movement target met — strong effort today.' },
      { label: 'Daily Workout Duration', cur: totalWrkMins, target: p.dailyWorkoutGoalMinutes, unit: 'min', fill: 'fill-emerald', msg: 'Workout duration goal completed for today.' },
      { label: 'Daily Activity Sessions', cur: totalSessions, target: p.dailyActivityCountGoal, unit: 'sessions', fill: 'fill-amber', msg: 'Daily session frequency target achieved.' },
      { label: 'Daily Water Intake', cur: totalWater, target: p.dailyWaterGoalMl, unit: 'ml', fill: 'fill-sky', msg: 'Hydration target complete — well hydrated today.' },
      { label: 'Weekly Active Days (Last 7 Days)', cur: activeDays, target: p.weeklyActiveDaysGoal, unit: 'days', fill: 'fill-teal', msg: 'Weekly consistency target reached.' },
    ];

    const achievedCount = goals.filter(function (g) { return g.cur >= g.target; }).length;
    document.getElementById('goals-achieved-summary').textContent = `${achievedCount} / ${goals.length} achieved`;

    document.getElementById('goals-progress-list').innerHTML = goals
      .map(function (g) {
        const pct = Math.min(100, Math.round((g.cur / Math.max(1, g.target)) * 100));
        const done = g.cur >= g.target;
        return `<div class="goal-row">
          <div class="goal-row-head">
            <strong>${escapeHtml(g.label)}</strong>
            <span><strong>${g.cur}</strong> / ${g.target} ${g.unit} (${pct}%)</span>
          </div>
          <div class="progress-track"><div class="progress-fill ${g.fill}" style="width:${pct}%"></div></div>
          ${done ? `<div class="goal-achieved">✓ ${escapeHtml(g.msg)}</div>` : `<div class="meta-text">${g.target - g.cur} ${g.unit} left to reach target</div>`}
        </div>`;
      })
      .join('');

    document.getElementById('goal-active-mins').value = p.dailyActivityGoalMinutes;
    document.getElementById('goal-workout-mins').value = p.dailyWorkoutGoalMinutes;
    document.getElementById('goal-sessions').value = p.dailyActivityCountGoal;
    document.getElementById('goal-weekly-days').value = p.weeklyActiveDaysGoal;
    document.getElementById('goal-water-ml').value = p.dailyWaterGoalMl;
  }

  function getReportDateBounds() {
    const today = getTodayDate();
    if (reportPreset === '7d') return { start: getShiftDate(-6), end: today };
    if (reportPreset === '14d') return { start: getShiftDate(-13), end: today };
    if (reportPreset === '30d') return { start: getShiftDate(-29), end: today };
    const s = document.getElementById('report-start-date').value || getShiftDate(-6);
    const e = document.getElementById('report-end-date').value || today;
    return s <= e ? { start: s, end: e } : { start: e, end: s };
  }

  function renderReports() {
    const today = getTodayDate();
    const bounds = getReportDateBounds();
    const dates = getDateRangeArray(bounds.start, bounds.end);

    document.getElementById('report-range-label').textContent = `Showing ${formatDisplayDate(bounds.start)} to ${formatDisplayDate(bounds.end)} (${dates.length} days)`;

    const rAct = state.activities.filter(function (a) { return a.date >= bounds.start && a.date <= bounds.end; });
    const rWrk = state.workouts.filter(function (w) { return w.date >= bounds.start && w.date <= bounds.end; });
    const rWat = state.waterLogs.filter(function (w) { return w.date >= bounds.start && w.date <= bounds.end; });

    const actMins = rAct.reduce(function (s, a) { return s + a.duration; }, 0);
    const wrkMins = rWrk.reduce(function (s, w) { return s + w.duration; }, 0);
    const totalMins = actMins + wrkMins;
    const totalWat = rWat.reduce(function (s, w) { return s + w.amountMl; }, 0);
    const activeDays = dates.filter(function (d) {
      return rAct.some(function (a) { return a.date === d; }) || rWrk.some(function (w) { return w.date === d; });
    }).length;

    document.getElementById('rep-total-mins').textContent = totalMins;
    document.getElementById('rep-avg-mins').textContent = `${dates.length ? Math.round(totalMins / dates.length) : 0} min daily avg`;
    document.getElementById('rep-workout-mins').textContent = wrkMins;
    document.getElementById('rep-workout-count').textContent = `${rWrk.length} session${rWrk.length === 1 ? '' : 's'}`;
    document.getElementById('rep-active-days').textContent = activeDays;
    document.getElementById('rep-total-days').textContent = `/ ${dates.length} days`;
    document.getElementById('rep-entry-count').textContent = `${rAct.length + rWrk.length} total entries`;
    document.getElementById('rep-total-water').textContent = (totalWat / 1000).toFixed(1);
    document.getElementById('rep-avg-water').textContent = `${dates.length ? Math.round(totalWat / dates.length) : 0} ml daily avg`;

    const combined = rAct
      .map(function (a) { return { date: a.date, name: a.name, kind: 'Activity', cat: a.category, duration: a.duration, notes: a.notes, createdAt: a.createdAt }; })
      .concat(rWrk.map(function (w) { return { date: w.date, name: w.title, kind: 'Workout', cat: `${w.type} · ${w.intensity}`, duration: w.duration, notes: w.notes, createdAt: w.createdAt }; }))
      .sort(function (a, b) { return b.date !== a.date ? b.date.localeCompare(a.date) : b.createdAt - a.createdAt; });

    document.getElementById('rep-history-meta').textContent = `${combined.length} recorded session${combined.length === 1 ? '' : 's'} in range`;
    const tableWrap = document.getElementById('rep-history-table-wrap');
    if (combined.length === 0) {
      tableWrap.innerHTML = '<div class="empty-state"><p>No history in selected date range</p><span>Try selecting a wider date range or logging an activity.</span></div>';
    } else {
      tableWrap.innerHTML = `<table class="data-table">
        <thead><tr><th>Date</th><th>Session</th><th>Category</th><th>Notes</th><th>Duration</th></tr></thead>
        <tbody>${combined
          .map(function (row) {
            return `<tr>
              <td>${formatDisplayDate(row.date)}</td>
              <td><strong>${escapeHtml(row.name)}</strong></td>
              <td>${escapeHtml(row.kind)} · ${escapeHtml(row.cat)}</td>
              <td>${escapeHtml(row.notes || '—')}</td>
              <td><strong>${row.duration} min</strong></td>
            </tr>`;
          })
          .join('')}</tbody>
      </table>`;
    }

    if (activeView === 'reports') {
      const labels = dates.map(function (d) { return d === today ? 'Today' : formatShortDate(d); });
      const actSeries = dates.map(function (d) {
        return rAct.filter(function (a) { return a.date === d; }).reduce(function (s, a) { return s + a.duration; }, 0);
      });
      const wrkSeries = dates.map(function (d) {
        return rWrk.filter(function (w) { return w.date === d; }).reduce(function (s, w) { return s + w.duration; }, 0);
      });
      renderStackedTrendChart('repTrend', 'rep-trend-chart', labels, actSeries, wrkSeries);

      const catTotals = {};
      rAct.forEach(function (a) { catTotals[a.category] = (catTotals[a.category] || 0) + a.duration; });
      if (wrkMins > 0) catTotals.Workout = (catTotals.Workout || 0) + wrkMins;
      const catLabels = Object.keys(catTotals).filter(function (k) { return catTotals[k] > 0; });
      const catVals = catLabels.map(function (k) { return catTotals[k]; });
      renderCategoryDoughnut(catLabels, catVals);
    }
  }

  function renderProfile() {
    const p = state.profile;
    document.getElementById('prof-name').value = p.displayName;
    document.getElementById('prof-focus').value = p.fitnessFocus;
    document.getElementById('prof-act-goal').value = p.dailyActivityGoalMinutes;
    document.getElementById('prof-wrk-goal').value = p.dailyWorkoutGoalMinutes;
    document.getElementById('prof-sessions').value = p.dailyActivityCountGoal;
    document.getElementById('prof-water').value = p.dailyWaterGoalMl;
    document.getElementById('prof-weekly').value = p.weeklyActiveDaysGoal;

    document.getElementById('prof-stat-act').textContent = state.activities.length;
    document.getElementById('prof-stat-wrk').textContent = state.workouts.length;
    document.getElementById('prof-stat-wat').textContent = state.waterLogs.length;
  }

  function renderAll() {
    renderSidebarProfile();
    renderDashboard();
    renderActivities();
    renderWorkouts();
    renderWater();
    renderGoals();
    renderReports();
    renderProfile();
  }

  // Event Wiring
  document.addEventListener('DOMContentLoaded', function () {
    const today = getTodayDate();
    document.getElementById('act-date').value = today;
    document.getElementById('act-date').max = today;
    document.getElementById('wrk-date').value = today;
    document.getElementById('wrk-date').max = today;
    document.getElementById('report-start-date').value = getShiftDate(-6);
    document.getElementById('report-end-date').value = today;

    document.getElementById('open-menu-btn').addEventListener('click', openDrawer);
    document.getElementById('close-menu-btn').addEventListener('click', closeDrawer);
    document.getElementById('drawer-backdrop').addEventListener('click', closeDrawer);

    document.body.addEventListener('click', function (e) {
      const viewBtn = e.target.closest('[data-view]');
      if (viewBtn) {
        switchView(viewBtn.dataset.view);
        return;
      }

      const quickWater = e.target.closest('[data-quick-water]');
      if (quickWater) {
        const ml = Number(quickWater.dataset.quickWater);
        state.waterLogs.unshift({
          id: generateId('wat'),
          amountMl: ml,
          date: getTodayDate(),
          time: getCurrentTime(),
          note: 'Quick add',
          createdAt: Date.now(),
        });
        saveState(state);
        renderAll();
        showToast(`Logged +${ml} ml water`);
        return;
      }

      const editAct = e.target.closest('[data-edit-act]');
      if (editAct) {
        const found = state.activities.find(function (a) { return a.id === editAct.dataset.editAct; });
        if (found) {
          document.getElementById('act-edit-id').value = found.id;
          document.getElementById('act-category').value = found.category;
          document.getElementById('act-name').value = found.name;
          document.getElementById('act-duration').value = found.duration;
          document.getElementById('act-date').value = found.date;
          document.getElementById('act-notes').value = found.notes || '';
          document.getElementById('act-form-heading').textContent = 'Edit Activity';
          document.getElementById('act-submit-btn').textContent = 'Save Changes';
          document.getElementById('act-cancel-btn').hidden = false;
        }
        return;
      }

      const delAct = e.target.closest('[data-del-act]');
      if (delAct) {
        state.activities = state.activities.filter(function (a) { return a.id !== delAct.dataset.delAct; });
        saveState(state);
        renderAll();
        showToast('Activity deleted');
        return;
      }

      const editWrk = e.target.closest('[data-edit-wrk]');
      if (editWrk) {
        const found = state.workouts.find(function (w) { return w.id === editWrk.dataset.editWrk; });
        if (found) {
          document.getElementById('wrk-edit-id').value = found.id;
          document.getElementById('wrk-type').value = found.type;
          document.getElementById('wrk-title').value = found.title;
          document.getElementById('wrk-duration').value = found.duration;
          document.getElementById('wrk-date').value = found.date;
          document.getElementById('wrk-intensity').value = found.intensity;
          document.getElementById('wrk-notes').value = found.notes || '';
          document.getElementById('wrk-form-heading').textContent = 'Edit Workout Session';
          document.getElementById('wrk-submit-btn').textContent = 'Save Workout';
          document.getElementById('wrk-cancel-btn').hidden = false;
        }
        return;
      }

      const delWrk = e.target.closest('[data-del-wrk]');
      if (delWrk) {
        state.workouts = state.workouts.filter(function (w) { return w.id !== delWrk.dataset.delWrk; });
        saveState(state);
        renderAll();
        showToast('Workout deleted');
        return;
      }

      const delWat = e.target.closest('[data-del-wat]');
      if (delWat) {
        state.waterLogs = state.waterLogs.filter(function (w) { return w.id !== delWat.dataset.delWat; });
        saveState(state);
        renderAll();
        showToast('Water entry removed');
      }
    });

    // Activity Form
    function resetActivityForm() {
      document.getElementById('act-edit-id').value = '';
      document.getElementById('act-name').value = '';
      document.getElementById('act-duration').value = '30';
      document.getElementById('act-date').value = getTodayDate();
      document.getElementById('act-notes').value = '';
      document.getElementById('act-form-heading').textContent = 'Record Activity';
      document.getElementById('act-submit-btn').textContent = 'Add Activity';
      document.getElementById('act-cancel-btn').hidden = true;
      document.getElementById('act-form-error').hidden = true;
    }

    document.getElementById('act-cancel-btn').addEventListener('click', resetActivityForm);

    document.getElementById('activity-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const errEl = document.getElementById('act-form-error');
      const editId = document.getElementById('act-edit-id').value;
      const category = document.getElementById('act-category').value;
      const name = document.getElementById('act-name').value.trim();
      const duration = Number(document.getElementById('act-duration').value);
      const date = document.getElementById('act-date').value;
      const notes = document.getElementById('act-notes').value.trim();

      if (!name) {
        errEl.textContent = 'Please enter an activity name.';
        errEl.hidden = false;
        return;
      }
      if (!Number.isFinite(duration) || duration <= 0 || duration > 1440) {
        errEl.textContent = 'Duration must be between 1 and 1440 minutes.';
        errEl.hidden = false;
        return;
      }
      if (!date) {
        errEl.textContent = 'Please select a valid date.';
        errEl.hidden = false;
        return;
      }

      if (editId) {
        state.activities = state.activities.map(function (a) {
          return a.id === editId ? Object.assign({}, a, { name: name, category: category, duration: Math.round(duration), date: date, notes: notes }) : a;
        });
        showToast(`Updated "${name}"`);
      } else {
        state.activities.unshift({
          id: generateId('act'),
          name: name,
          category: category,
          duration: Math.round(duration),
          date: date,
          notes: notes,
          createdAt: Date.now(),
        });
        showToast(`Recorded "${name}" (${Math.round(duration)} min)`);
      }
      saveState(state);
      resetActivityForm();
      renderAll();
    });

    document.getElementById('act-filter-bar').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-act-filter]');
      if (!btn) return;
      actFilter = btn.dataset.actFilter;
      document.querySelectorAll('[data-act-filter]').forEach(function (b) {
        b.classList.toggle('is-active', b.dataset.actFilter === actFilter);
      });
      renderActivities();
    });

    document.getElementById('act-search').addEventListener('input', function (e) {
      actSearch = e.target.value;
      renderActivities();
    });

    // Workout Form
    function resetWorkoutForm() {
      document.getElementById('wrk-edit-id').value = '';
      document.getElementById('wrk-title').value = '';
      document.getElementById('wrk-duration').value = '35';
      document.getElementById('wrk-date').value = getTodayDate();
      document.getElementById('wrk-notes').value = '';
      document.getElementById('wrk-form-heading').textContent = 'Add Workout Session';
      document.getElementById('wrk-submit-btn').textContent = 'Add Workout';
      document.getElementById('wrk-cancel-btn').hidden = true;
      document.getElementById('wrk-form-error').hidden = true;
    }

    document.getElementById('wrk-cancel-btn').addEventListener('click', resetWorkoutForm);

    document.getElementById('workout-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const errEl = document.getElementById('wrk-form-error');
      const editId = document.getElementById('wrk-edit-id').value;
      const type = document.getElementById('wrk-type').value;
      const title = document.getElementById('wrk-title').value.trim();
      const duration = Number(document.getElementById('wrk-duration').value);
      const date = document.getElementById('wrk-date').value;
      const intensity = document.getElementById('wrk-intensity').value;
      const notes = document.getElementById('wrk-notes').value.trim();

      if (!title) {
        errEl.textContent = 'Please enter a workout session title.';
        errEl.hidden = false;
        return;
      }
      if (!Number.isFinite(duration) || duration <= 0 || duration > 1440) {
        errEl.textContent = 'Workout duration must be between 1 and 1440 minutes.';
        errEl.hidden = false;
        return;
      }
      if (!date) {
        errEl.textContent = 'Please select a valid date.';
        errEl.hidden = false;
        return;
      }

      if (editId) {
        state.workouts = state.workouts.map(function (w) {
          return w.id === editId ? Object.assign({}, w, { title: title, type: type, duration: Math.round(duration), intensity: intensity, date: date, notes: notes }) : w;
        });
        showToast(`Updated workout "${title}"`);
      } else {
        state.workouts.unshift({
          id: generateId('wrk'),
          title: title,
          type: type,
          duration: Math.round(duration),
          intensity: intensity,
          date: date,
          notes: notes,
          createdAt: Date.now(),
        });
        showToast(`Added workout "${title}" (${Math.round(duration)} min)`);
      }
      saveState(state);
      resetWorkoutForm();
      renderAll();
    });

    document.getElementById('wrk-filter-type').addEventListener('change', function (e) {
      wrkFilter = e.target.value;
      renderWorkouts();
    });

    // Water Forms
    document.getElementById('water-custom-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const errEl = document.getElementById('water-form-error');
      const amount = Number(document.getElementById('water-custom-amount').value);
      const note = document.getElementById('water-custom-note').value.trim() || 'Custom intake';
      if (!Number.isFinite(amount) || amount < 10 || amount > 5000) {
        errEl.textContent = 'Enter a valid amount between 10 ml and 5000 ml.';
        errEl.hidden = false;
        return;
      }
      errEl.hidden = true;
      state.waterLogs.unshift({
        id: generateId('wat'),
        amountMl: Math.round(amount),
        date: getTodayDate(),
        time: getCurrentTime(),
        note: note,
        createdAt: Date.now(),
      });
      document.getElementById('water-custom-note').value = '';
      saveState(state);
      renderAll();
      showToast(`Logged +${Math.round(amount)} ml water`);
    });

    document.getElementById('water-goal-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const errEl = document.getElementById('water-goal-error');
      const goal = Number(document.getElementById('water-goal-input').value);
      if (!Number.isFinite(goal) || goal < 500 || goal > 10000) {
        errEl.textContent = 'Water goal must be between 500 ml and 10,000 ml.';
        errEl.hidden = false;
        return;
      }
      errEl.hidden = true;
      state.profile.dailyWaterGoalMl = Math.round(goal);
      saveState(state);
      renderAll();
      showToast(`Daily water goal updated to ${Math.round(goal)} ml`);
    });

    // Goals Form
    document.getElementById('goals-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const errEl = document.getElementById('goals-form-error');
      const am = Number(document.getElementById('goal-active-mins').value);
      const wm = Number(document.getElementById('goal-workout-mins').value);
      const ac = Number(document.getElementById('goal-sessions').value);
      const wd = Number(document.getElementById('goal-weekly-days').value);
      const wl = Number(document.getElementById('goal-water-ml').value);

      if (am < 5 || am > 600 || wm < 5 || wm > 480 || ac < 1 || ac > 20 || wd < 1 || wd > 7 || wl < 500 || wl > 10000) {
        errEl.textContent = 'Please verify all goal numbers are within valid ranges.';
        errEl.hidden = false;
        return;
      }
      errEl.hidden = true;
      state.profile.dailyActivityGoalMinutes = Math.round(am);
      state.profile.dailyWorkoutGoalMinutes = Math.round(wm);
      state.profile.dailyActivityCountGoal = Math.round(ac);
      state.profile.weeklyActiveDaysGoal = Math.round(wd);
      state.profile.dailyWaterGoalMl = Math.round(wl);
      saveState(state);
      renderAll();
      showToast('Daily goals saved');
    });

    // Reports Range & CSV
    document.getElementById('report-preset-bar').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-range]');
      if (!btn) return;
      reportPreset = btn.dataset.range;
      document.querySelectorAll('[data-range]').forEach(function (b) {
        b.classList.toggle('is-active', b.dataset.range === reportPreset);
      });
      document.getElementById('custom-range-row').hidden = reportPreset !== 'custom';
      renderReports();
    });

    document.getElementById('report-start-date').addEventListener('change', renderReports);
    document.getElementById('report-end-date').addEventListener('change', renderReports);

    document.getElementById('export-csv-btn').addEventListener('click', function () {
      const bounds = getReportDateBounds();
      const rows = state.activities
        .filter(function (a) { return a.date >= bounds.start && a.date <= bounds.end; })
        .map(function (a) { return [a.date, 'Activity', a.name, a.category, a.duration, a.notes || '']; })
        .concat(
          state.workouts
            .filter(function (w) { return w.date >= bounds.start && w.date <= bounds.end; })
            .map(function (w) { return [w.date, 'Workout', w.title, `${w.type} (${w.intensity})`, w.duration, w.notes || '']; })
        )
        .sort(function (a, b) { return b[0].localeCompare(a[0]); });

      const csv = ['Date,Type,Title,Category,Duration (min),Notes']
        .concat(rows.map(function (r) {
          return [r[0], r[1], `"${String(r[2]).replace(/"/g, '""')}"`, `"${String(r[3]).replace(/"/g, '""')}"`, r[4], `"${String(r[5]).replace(/"/g, '""')}"`].join(',');
        }))
        .join('\n');

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `stridelog-report-${bounds.start}-to-${bounds.end}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });

    // Profile Form & Data Management
    document.getElementById('profile-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const errEl = document.getElementById('prof-form-error');
      const name = document.getElementById('prof-name').value.trim();
      const focus = document.getElementById('prof-focus').value;
      const am = Number(document.getElementById('prof-act-goal').value);
      const wm = Number(document.getElementById('prof-wrk-goal').value);
      const ac = Number(document.getElementById('prof-sessions').value);
      const wl = Number(document.getElementById('prof-water').value);
      const wd = Number(document.getElementById('prof-weekly').value);

      if (!name) {
        errEl.textContent = 'Display name cannot be empty.';
        errEl.hidden = false;
        return;
      }
      if (am < 5 || am > 600 || wm < 5 || wm > 480 || ac < 1 || ac > 20 || wl < 500 || wl > 10000 || wd < 1 || wd > 7) {
        errEl.textContent = 'Please check that all numeric goals are within valid ranges.';
        errEl.hidden = false;
        return;
      }
      errEl.hidden = true;
      state.profile = {
        displayName: name,
        fitnessFocus: focus,
        dailyActivityGoalMinutes: Math.round(am),
        dailyWorkoutGoalMinutes: Math.round(wm),
        dailyActivityCountGoal: Math.round(ac),
        dailyWaterGoalMl: Math.round(wl),
        weeklyActiveDaysGoal: Math.round(wd),
      };
      saveState(state);
      renderAll();
      showToast('Profile settings saved');
    });

    document.getElementById('reset-sample-btn').addEventListener('click', function () {
      const currentName = state.profile.displayName;
      state = createSeedState();
      if (currentName) state.profile.displayName = currentName;
      saveState(state);
      renderAll();
      showToast('7-day sample data restored');
    });

    document.getElementById('clear-data-btn').addEventListener('click', function () {
      document.getElementById('clear-confirm-box').hidden = false;
    });

    document.getElementById('clear-confirm-no').addEventListener('click', function () {
      document.getElementById('clear-confirm-box').hidden = true;
    });

    document.getElementById('clear-confirm-yes').addEventListener('click', function () {
      state.activities = [];
      state.workouts = [];
      state.waterLogs = [];
      saveState(state);
      document.getElementById('clear-confirm-box').hidden = true;
      renderAll();
      showToast('All activity, workout, and water records cleared');
    });

    renderAll();
  });
})();
