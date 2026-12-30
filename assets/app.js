(function () {
  const DATA = window.JAVA_REVIEW_DATA;
  const STORAGE_KEY = 'java_review_ncut_2026_v1';

  const DEFAULT_STATE = {
    theme: 'light',
    activeView: 'plan', // 'plan' | 'objective' | 'generator' | 'templates' | 'blueprint' | 'chapter' | 'wrong' | 'mock' | 'cheatsheet'
    activeDay: 'day1',
    activeChapter: 'L01',
    quizMode: 'practice', // 'practice' | 'test'
    filter: 'all',
    objFilter: 'all',
    objAutoNext: false,
    shuffleOptions: true,
    shuffleSeed: 1,
    genCategory: 'all',
    genAutoNext: false,
    activeTemplate: 'TPL-1',
    templateCloze: {},
    templatePassed: {},
    showLibrarySprint: true,
    showKeyPoints: true,
    checkedTasks: {},
    answers: {}, // qId -> { value, correct, revealed, userCode, rubricChecked }
    wrongBook: {}, // qId -> true
    mockHistory: []
  };

  let state = loadState();
  let currentList = [];
  let currentIndex = 0;
  let testSessionSubmitted = {}; // chapterId -> boolean (for 'test' mode)
  let wrongDrillActive = false;
  let cheatSearch = '';
  let traceUnitFilter = 'all';
  let objShuffledIds = null;
  let objIndex = 0;

  // Random MCQ Generator runtime state
  let genMode = 'single'; // 'single' | 'batch'
  let genCurrentQ = null;
  let genCurrentAns = null;
  let genStats = { done: 0, correct: 0, streak: 0, bestStreak: 0 };
  let genBatch = null;

  // Guided Coding Templates runtime state
  let tplClozeChecked = {};
  let tplVarStep = {};
  let tplVarShowCode = {};

  // Subjective Java Runner & Deep Review Guide runtime state
  let designRunResults = {}; // qId -> runResult
  let reviewGuideTab = 'units'; // 'units' | 'comparisons' | 'playbooks'
  let reviewGuideUnit = 'all';

  // Mock exam runtime state
  let mockSession = null;
  let mockTimerId = null;

  const $ = (sel) => document.querySelector(sel);

  function cloneDefault() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefault();
      const parsed = JSON.parse(raw);
      return Object.assign(cloneDefault(), parsed);
    } catch {
      return cloneDefault();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Save failed', e);
    }
  }

  function showToast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2300);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatInline(text) {
    const escaped = escapeHtml(text);
    return escaped
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
  }

  const JAVA_KEYWORDS = new Set([
    'abstract', 'assert', 'boolean', 'break', 'byte', 'case', 'catch', 'char', 'class',
    'continue', 'default', 'do', 'double', 'else', 'enum', 'extends', 'final', 'finally',
    'float', 'for', 'if', 'implements', 'import', 'instanceof', 'int', 'interface', 'long',
    'native', 'new', 'package', 'private', 'protected', 'public', 'return', 'short', 'static',
    'super', 'switch', 'synchronized', 'this', 'throw', 'throws', 'transient', 'try', 'void',
    'volatile', 'while', 'true', 'false', 'null'
  ]);

  const JAVA_TYPES = new Set([
    'String', 'Object', 'Integer', 'Double', 'Float', 'Long', 'Boolean', 'Character', 'Math',
    'System', 'Vector', 'Thread', 'Runnable', 'Exception', 'RuntimeException', 'IOException',
    'ArithmeticException', 'NullPointerException', 'IllegalArgumentException', 'ClassCastException',
    'NumberFormatException', 'InterruptedException', 'SQLException', 'BufferedReader', 'BufferedWriter',
    'FileReader', 'FileWriter', 'FileInputStream', 'FileOutputStream', 'InputStreamReader',
    'OutputStreamWriter', 'InputStream', 'OutputStream', 'Reader', 'Writer', 'ServerSocket',
    'Socket', 'DatagramSocket', 'InetAddress', 'Connection', 'Statement', 'ResultSet', 'DriverManager'
  ]);

  function highlightJavaLine(line) {
    let i = 0;
    let out = '';
    const len = line.length;
    while (i < len) {
      // Line comment
      if (line[i] === '/' && line[i + 1] === '/') {
        out += '<span class="tok-cmt">' + escapeHtml(line.slice(i)) + '</span>';
        break;
      }
      // Block comment single-line segment
      if (line[i] === '/' && line[i + 1] === '*') {
        const end = line.indexOf('*/', i + 2);
        const seg = end >= 0 ? line.slice(i, end + 2) : line.slice(i);
        out += '<span class="tok-cmt">' + escapeHtml(seg) + '</span>';
        i += seg.length;
        continue;
      }
      // String or char literal
      if (line[i] === '"' || line[i] === "'") {
        const q = line[i];
        let j = i + 1;
        while (j < len) {
          if (line[j] === '\\') { j += 2; continue; }
          if (line[j] === q) { j++; break; }
          j++;
        }
        out += '<span class="tok-str">' + escapeHtml(line.slice(i, j)) + '</span>';
        i = j;
        continue;
      }
      // Annotation
      if (line[i] === '@' && /[A-Za-z_]/.test(line[i + 1] || '')) {
        let j = i + 1;
        while (j < len && /[A-Za-z0-9_]/.test(line[j])) j++;
        out += '<span class="tok-ann">' + escapeHtml(line.slice(i, j)) + '</span>';
        i = j;
        continue;
      }
      // Number
      if (/[0-9]/.test(line[i]) && (i === 0 || !/[A-Za-z0-9_$]/.test(line[i - 1]))) {
        let j = i;
        while (j < len && /[0-9.xXa-fA-FlLfFdD]/.test(line[j])) j++;
        out += '<span class="tok-num">' + escapeHtml(line.slice(i, j)) + '</span>';
        i = j;
        continue;
      }
      // Identifier / Keyword / Type
      if (/[A-Za-z_$]/.test(line[i])) {
        let j = i + 1;
        while (j < len && /[A-Za-z0-9_$]/.test(line[j])) j++;
        const word = line.slice(i, j);
        if (JAVA_KEYWORDS.has(word)) {
          out += '<span class="tok-kw">' + escapeHtml(word) + '</span>';
        } else if (JAVA_TYPES.has(word)) {
          out += '<span class="tok-type">' + escapeHtml(word) + '</span>';
        } else {
          out += escapeHtml(word);
        }
        i = j;
        continue;
      }
      out += escapeHtml(line[i]);
      i++;
    }
    return out;
  }

  function renderCodeBlock(code, label = 'Java') {
    const lines = code.split('\n');
    const htmlLines = lines
      .map((ln, idx) => `<div class="code-line"><span class="code-ln">${idx + 1}</span><span>${highlightJavaLine(ln) || ' '}</span></div>`)
      .join('');
    const encoded = encodeURIComponent(code);
    return `
      <div class="code-wrapper">
        <div class="code-header">
          <span>${escapeHtml(label)}</span>
          <button type="button" class="code-copy-btn" data-copy="${encoded}">复制代码</button>
        </div>
        <pre class="code-pre"><code>${htmlLines}</code></pre>
      </div>
    `;
  }

  function normalizeOutput(str) {
    return String(str || '')
      .replace(/\r\n/g, '\n')
      .trim()
      .split(/\s*(?:\n|\/)\s*/)
      .map((s) => s.trim().replace(/\s*,\s*/g, ',').replace(/\s+/g, ' '))
      .filter(Boolean)
      .join('\n');
  }

  function checkOutputAnswer(q, userInput) {
    const normUser = normalizeOutput(userInput);
    if (!normUser) return false;
    return q.expected.some((exp) => {
      const normExp = normalizeOutput(exp);
      if (normUser === normExp) return true;
      const flatUser = normUser.replace(/\n/g, ' ').replace(/,/g, ' ').replace(/\s+/g, ' ');
      const flatExp = normExp.replace(/\n/g, ' ').replace(/,/g, ' ').replace(/\s+/g, ' ');
      return flatUser === flatExp;
    });
  }

  function checkFillAnswer(q, userInput) {
    const clean = (s) => String(s || '').trim().replace(/^["'“”‘’]|["'“”‘’]$/g, '').trim();
    const rawUser = String(userInput || '').trim();
    if (!rawUser) return false;
    const uClean = clean(rawUser);
    return q.expected.some((exp) => {
      const eRaw = String(exp).trim();
      const eClean = clean(eRaw);
      return rawUser === eRaw || uClean === eClean;
    });
  }

  function getChapterHeat(cid) {
    if (cid === 'PAST' || cid === 'REV') return 3;
    const h = (DATA.heatmap || []).find((x) => x.ch === cid);
    return h ? h.heat : 2;
  }

  function heatBadgeHtml(heat) {
    if (heat === 3) return '<span class="badge badge-danger">🔥 真题必考 ★★★</span>';
    if (heat === 2) return '<span class="badge badge-warning">⭐ 高频 ★★☆</span>';
    return '<span class="badge">📌 了解 ★☆☆</span>';
  }

  function getChapterQuestions(chapterId) {
    return DATA.questions.filter((q) => q.chapter === chapterId);
  }

  function getChapterStats(chapterId) {
    const list = getChapterQuestions(chapterId);
    let done = 0;
    let correct = 0;
    list.forEach((q) => {
      const a = state.answers[q.id];
      if (a && a.revealed) {
        done++;
        if (a.correct) correct++;
      }
    });
    return {
      total: list.length,
      done,
      correct,
      acc: done ? Math.round((correct / done) * 100) : null
    };
  }

  function getDayStats(dayId) {
    const day = DATA.days.find((d) => d.id === dayId);
    let qTotal = 0, qDone = 0, qCorrect = 0, tTotal = 0, tDone = 0;
    day.chapters.forEach((cid) => {
      const s = getChapterStats(cid);
      qTotal += s.total;
      qDone += s.done;
      qCorrect += s.correct;
    });
    day.sessions.forEach((sess) => {
      sess.tasks.forEach((t) => {
        tTotal++;
        if (state.checkedTasks[t.id]) tDone++;
      });
    });
    return { qTotal, qDone, qCorrect, tTotal, tDone };
  }

  function getAllTaskCount() {
    let total = 0, done = 0;
    DATA.days.forEach((d) =>
      d.sessions.forEach((s) =>
        s.tasks.forEach((t) => {
          total++;
          if (state.checkedTasks[t.id]) done++;
        })
      )
    );
    return { total, done };
  }

  function typeLabel(t) {
    if (t === 'single') return '单选题';
    if (t === 'judge') return '判断题';
    if (t === 'fill') return '填空题';
    if (t === 'short') return '简答题';
    if (t === 'code_output') return '代码阅读';
    if (t === 'design') return '代码设计';
    return t;
  }

  function difficultyStars(d) {
    return '★'.repeat(d) + '☆'.repeat(3 - d);
  }

  // ==================== SIDEBAR & THEME ====================
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const btn = $('#themeToggleBtn');
    const mBtn = $('#mobileThemeBtn');
    if (btn) btn.textContent = state.theme === 'dark' ? '☀ 浅色模式' : '🌙 深色模式';
    if (mBtn) mBtn.textContent = state.theme === 'dark' ? '☀' : '🌙';
  }

  function renderSidebar() {
    // Overall stats
    let done = 0, correct = 0;
    const total = DATA.questions.length;
    DATA.questions.forEach((q) => {
      const a = state.answers[q.id];
      if (a && a.revealed) {
        done++;
        if (a.correct) correct++;
      }
    });
    const pct = total ? Math.round((done / total) * 100) : 0;
    $('#overallDoneText').textContent = `${done} / ${total}`;
    $('#overallProgressBar').style.width = `${pct}%`;
    $('#overallAccText').textContent = done ? `正确率 ${Math.round((correct / done) * 100)}%` : '正确率 --';

    const tasks = getAllTaskCount();
    $('#overallPlanText').textContent = `计划 ${tasks.done}/${tasks.total}`;

    const wrongIds = Object.keys(state.wrongBook).filter((id) => state.wrongBook[id]);
    $('#wrongCountBadge').textContent = wrongIds.length;

    const objBadge = $('#objCountBadge');
    if (objBadge) {
      const objTotal = DATA.questions.filter((q) => q.type === 'single' || q.type === 'judge' || q.type === 'fill').length;
      objBadge.textContent = `${objTotal}题`;
    }

    // Nav active state
    document.querySelectorAll('.nav-item[data-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === state.activeView);
    });
    const pastNavBtn = document.querySelector('.nav-item[data-jump-past]');
    if (pastNavBtn) {
      pastNavBtn.classList.toggle('active', state.activeView === 'chapter' && state.activeChapter === 'PAST');
    }

    // Render chapters grouped by day
    const container = $('#sidebarChapters');
    let html = '';
    DATA.days.forEach((day) => {
      html += `<div class="nav-label">${day.label} · ${escapeHtml(day.title.slice(0, 8))}</div>`;
      day.chapters.forEach((cid) => {
        const ch = DATA.chapters.find((c) => c.id === cid);
        const st = getChapterStats(cid);
        const active = state.activeView === 'chapter' && state.activeChapter === cid;
        const badgeCls = st.done === st.total && st.total > 0
          ? (st.correct === st.total ? 'badge-success' : 'badge-primary')
          : '';
        const badgeTxt = st.done === st.total && st.total > 0 ? `${st.done}/${st.total} ✓` : `${st.done}/${st.total}`;
        html += `
          <button class="nav-item ${active ? 'active' : ''}" data-chapter="${cid}">
            <span class="chapter-code">${cid}</span>
            <span class="nav-text">${escapeHtml(ch.name.replace(/^第\d+讲\s*·\s*|^review-a\s*·\s*|^🔥\s*/, ''))}</span>
            <span class="badge ${badgeCls}">${badgeTxt}</span>
          </button>
        `;
      });
    });
    container.innerHTML = html;

    container.querySelectorAll('[data-chapter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openChapter(btn.dataset.chapter);
        closeMobileSidebar();
      });
    });
  }

  function closeMobileSidebar() {
    $('#sidebar').classList.remove('open');
    $('#sidebarOverlay').classList.remove('open');
  }

  // ==================== OPTION SHUFFLER HELPERS ====================
  function getDisplayOptions(q, context) {
    const rawOpts = Array.isArray(q.options) ? q.options : [];
    const identity = {
      options: rawOpts,
      answer: q.answer,
      origIndices: rawOpts.map((_, i) => i)
    };
    if (context === 'generator' || context === 'generator_batch') return identity;
    if (q.type !== 'single' || rawOpts.length <= 2) return identity;
    if (!state.shuffleOptions || !window.JAVA_MCQ_GEN) return identity;
    return window.JAVA_MCQ_GEN.shuffleOptionsFor(q, state.shuffleSeed || 1);
  }

  function renderShuffleControlsHtml() {
    return `
      <div class="pill-group" style="align-items:center;">
        <label class="toggle-chip" title="自动打乱单选题 A/B/C/D 选项顺序，防止背选项位置">
          <input type="checkbox" class="js-shuffle-opt-chk" ${state.shuffleOptions ? 'checked' : ''} />
          <span>🔀 打乱选项</span>
        </label>
        ${state.shuffleOptions ? `<button type="button" class="btn btn-sm js-reshuffle-opt-btn" title="立刻重新随机排列全部单选题选项">🎲 重排</button>` : ''}
      </div>
    `;
  }

  function bindShuffleControls(root) {
    root.querySelectorAll('.js-shuffle-opt-chk').forEach((chk) => {
      chk.addEventListener('change', (e) => {
        state.shuffleOptions = e.target.checked;
        saveState();
        showToast(state.shuffleOptions ? '已开启：全局随机打乱单选 A/B/C/D 选项顺序！' : '已关闭选项打乱，恢复题库原顺序');
        render();
      });
    });
    root.querySelectorAll('.js-reshuffle-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.shuffleSeed = ((state.shuffleSeed || 1) % 99999) + 1;
        saveState();
        showToast('已重新随机打乱全部 A/B/C/D 选项顺序！');
        render();
      });
    });
  }

  // ==================== VIEW ROUTER ====================
  function render() {
    renderSidebar();
    const main = $('#mainContent');
    if (state.activeView === 'plan') {
      renderPlanView(main);
    } else if (state.activeView === 'objective') {
      renderObjectiveView(main);
    } else if (state.activeView === 'generator') {
      renderGeneratorView(main);
    } else if (state.activeView === 'templates') {
      renderTemplatesView(main);
    } else if (state.activeView === 'review_guide') {
      renderReviewGuideView(main);
    } else if (state.activeView === 'blueprint') {
      renderBlueprintView(main);
    } else if (state.activeView === 'chapter') {
      renderChapterView(main);
    } else if (state.activeView === 'wrong') {
      renderWrongView(main);
    } else if (state.activeView === 'mock') {
      renderMockView(main);
    } else if (state.activeView === 'cheatsheet') {
      renderCheatSheetView(main);
    }
  }

  // ==================== VIEW 1: 3-DAY PLAN ====================
  function renderPlanView(root) {
    const day = DATA.days.find((d) => d.id === state.activeDay) || DATA.days[0];
    const dayTabsHtml = DATA.days.map((d) => {
      const st = getDayStats(d.id);
      const isAct = d.id === day.id;
      return `
        <button class="day-tab ${isAct ? 'active' : ''}" data-day="${d.id}">
          <div class="day-tab-top">
            <span class="day-pill">${d.label}</span>
            <span class="badge ${st.qDone === st.qTotal ? 'badge-success' : 'badge-primary'}">${st.qDone}/${st.qTotal} 题</span>
          </div>
          <div class="day-tab-title">${escapeHtml(d.title)}</div>
          <div class="day-tab-sub">任务 ${st.tDone}/${st.tTotal} · 目标正确率 ≥ ${d.targetAccuracy}%</div>
        </button>
      `;
    }).join('');

    const sessionsHtml = day.sessions.map((sess) => {
      const tasksHtml = sess.tasks.map((t) => {
        const checked = !!state.checkedTasks[t.id];
        return `
          <label class="task-item ${checked ? 'done' : ''}">
            <input type="checkbox" data-task-id="${t.id}" ${checked ? 'checked' : ''} />
            <span>${formatInline(t.text)}</span>
          </label>
        `;
      }).join('');
      return `
        <div class="session-block">
          <div class="session-header">
            <span class="session-period">${escapeHtml(sess.period)}</span>
            <span class="session-title">${escapeHtml(sess.title)}</span>
          </div>
          <div class="task-list">${tasksHtml}</div>
        </div>
      `;
    }).join('');

    const chaptersHtml = day.chapters.map((cid) => {
      const ch = DATA.chapters.find((c) => c.id === cid);
      const st = getChapterStats(cid);
      const pct = st.total ? Math.round((st.done / st.total) * 100) : 0;
      return `
        <div class="chapter-mini-card">
          <div class="chapter-mini-top">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="chapter-code">${ch.id}</span>
              <span class="chapter-mini-name">${escapeHtml(ch.name)}</span>
              ${heatBadgeHtml(getChapterHeat(ch.id))}
            </div>
            <span class="badge ${st.acc !== null && st.acc >= 85 ? 'badge-success' : ''}">
              ${st.done}/${st.total}${st.acc !== null ? ` · ${st.acc}%` : ''}
            </span>
          </div>
          <p class="chapter-mini-desc">${escapeHtml(ch.summary)}</p>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          <div class="chapter-mini-actions">
            <a href="${ch.slideUrl}" target="_blank" rel="noopener" style="font-size:12.5px;">📖 查看原课件 ↗</a>
            <button class="btn btn-primary btn-sm" data-open-ch="${ch.id}">
              ${st.done === 0 ? '开始本章刷题 →' : (st.done < st.total ? '继续刷题 →' : '复盘本章 →')}
            </button>
          </div>
        </div>
      `;
    }).join('');

    const sprint = DATA.librarySprint;
    let sprintHtml = '';
    if (sprint && Array.isArray(sprint.blocks)) {
      const sDone = sprint.blocks.filter((b) => state.checkedTasks[b.id]).length;
      const blocksHtml = sprint.blocks.map((b) => {
        const chk = !!state.checkedTasks[b.id];
        return `
          <label class="sprint-item ${chk ? 'done' : ''}">
            <input type="checkbox" data-task-id="${b.id}" ${chk ? 'checked' : ''} />
            <div>
              <div class="sprint-time">${escapeHtml(b.time)}</div>
              <div class="sprint-title">${escapeHtml(b.title)}</div>
              <div class="sprint-detail">${formatInline(b.detail)}</div>
            </div>
          </label>
        `;
      }).join('');
      sprintHtml = `
        <section class="library-sprint-card">
          <div class="sprint-header">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                <strong style="font-size:16.5px;">${escapeHtml(sprint.title)}</strong>
                <span class="badge ${sDone === sprint.blocks.length ? 'badge-success' : 'badge-primary'}">打卡 ${sDone}/${sprint.blocks.length}</span>
              </div>
              <div style="font-size:13px;color:var(--text-muted);">${escapeHtml(sprint.subtitle)}</div>
            </div>
            <div class="pill-group">
              <button type="button" class="btn btn-sm btn-primary" id="sprintGoGenBtn">🎲 无限随机生成器</button>
              <button type="button" class="btn btn-sm" id="sprintGoTplBtn">🧩 编程保底模板</button>
              <button type="button" class="btn btn-sm btn-ghost" id="toggleSprintBtn">${state.showLibrarySprint ? '收起 ▲' : '展开 ▼'}</button>
            </div>
          </div>
          ${state.showLibrarySprint ? `<div class="sprint-grid">${blocksHtml}</div>` : ''}
        </section>
      `;
    }

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">📅 Java 程序设计 · 3 天同步复习计划（真题强化版）</h1>
          <p class="page-desc">对齐 12 讲正课 + review-a + 北工大往年真题（共 14 章、${DATA.questions.length} 题 + 无限随机单选 + 4 套编程保底模板），勾选进度自动保存。</p>
        </div>
        <div class="pill-group">
          <button class="btn btn-success" id="quickObjBtn">🛡️ 客观题抢分专场</button>
          <button class="btn" id="quickGenBtn">🎲 无限随机单选</button>
          <button class="btn" id="quickTplBtn">🧩 编程保底引导</button>
          <button class="btn btn-primary" id="quickStartMockBtn">🎯 100分全真模拟卷</button>
        </div>
      </div>

      ${sprintHtml}

      <div class="day-tabs">${dayTabsHtml}</div>

      <div class="plan-grid">
        <section class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <div>
              <h2 style="margin:0;font-size:18px;">${day.label} 执行日程：${escapeHtml(day.title)}</h2>
              <p style="margin:2px 0 0;font-size:13px;color:var(--text-muted);">${escapeHtml(day.subtitle)}</p>
            </div>
          </div>
          ${sessionsHtml}
        </section>

        <section class="card">
          <h2 style="margin:0 0 14px;font-size:18px;">${day.label} 同步刷题章节</h2>
          ${chaptersHtml}
        </section>
      </div>
    `;

    root.querySelectorAll('.day-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeDay = btn.dataset.day;
        saveState();
        render();
      });
    });

    root.querySelectorAll('input[data-task-id]').forEach((chk) => {
      chk.addEventListener('change', () => {
        state.checkedTasks[chk.dataset.taskId] = chk.checked;
        saveState();
        render();
      });
    });

    root.querySelectorAll('[data-open-ch]').forEach((btn) => {
      btn.addEventListener('click', () => openChapter(btn.dataset.openCh));
    });

    const quickMock = $('#quickStartMockBtn');
    if (quickMock) {
      quickMock.addEventListener('click', () => {
        state.activeView = 'mock';
        saveState();
        render();
      });
    }
    const quickGen = $('#quickGenBtn');
    if (quickGen) {
      quickGen.addEventListener('click', () => {
        state.activeView = 'generator';
        saveState();
        render();
      });
    }
    const quickTpl = $('#quickTplBtn');
    if (quickTpl) {
      quickTpl.addEventListener('click', () => {
        state.activeView = 'templates';
        saveState();
        render();
      });
    }
    const quickObj = $('#quickObjBtn');
    if (quickObj) {
      quickObj.addEventListener('click', () => {
        state.activeView = 'objective';
        saveState();
        render();
      });
    }
    const sprintGen = $('#sprintGoGenBtn');
    if (sprintGen) {
      sprintGen.addEventListener('click', () => {
        state.activeView = 'generator';
        saveState();
        render();
      });
    }
    const sprintTpl = $('#sprintGoTplBtn');
    if (sprintTpl) {
      sprintTpl.addEventListener('click', () => {
        state.activeView = 'templates';
        saveState();
        render();
      });
    }
    const toggleSprint = $('#toggleSprintBtn');
    if (toggleSprint) {
      toggleSprint.addEventListener('click', () => {
        state.showLibrarySprint = !state.showLibrarySprint;
        saveState();
        render();
      });
    }
  }

  // ==================== VIEW 1.2: OBJECTIVE SCORE-BOOSTER DRILL ====================
  function isObjectiveQuestion(q) {
    return q.type === 'single' || q.type === 'judge' || q.type === 'fill';
  }

  function getObjectiveList() {
    let list = DATA.questions.filter(isObjectiveQuestion);
    if (objShuffledIds) {
      const map = new Map(list.map((q) => [q.id, q]));
      list = objShuffledIds.map((id) => map.get(id)).filter(Boolean);
    }
    const f = state.objFilter || 'all';
    if (f === 'single') return list.filter((q) => q.type === 'single');
    if (f === 'fill') return list.filter((q) => q.type === 'fill');
    if (f === 'judge') return list.filter((q) => q.type === 'judge');
    if (f === 'unanswered') return list.filter((q) => !(state.answers[q.id] && state.answers[q.id].revealed));
    if (f === 'hot') return list.filter((q) => getChapterHeat(q.chapter) === 3);
    if (f === 'wrong') return list.filter((q) => state.wrongBook[q.id] || (state.answers[q.id] && state.answers[q.id].revealed && !state.answers[q.id].correct));
    return list;
  }

  function renderObjectiveView(root) {
    const allObj = DATA.questions.filter(isObjectiveQuestion);
    const singles = allObj.filter((q) => q.type === 'single');
    const fills = allObj.filter((q) => q.type === 'fill');
    const judges = allObj.filter((q) => q.type === 'judge');

    let done = 0, correct = 0;
    allObj.forEach((q) => {
      const a = state.answers[q.id];
      if (a && a.revealed) { done++; if (a.correct) correct++; }
    });
    const acc = done ? Math.round((correct / done) * 100) : null;

    const list = getObjectiveList();
    currentList = list;
    if (objIndex >= list.length) objIndex = Math.max(0, list.length - 1);

    const filters = [
      { id: 'all', label: `全部客观题 (${allObj.length})` },
      { id: 'single', label: `仅单选 (${singles.length})` },
      { id: 'fill', label: `仅填空 (${fills.length})` },
      { id: 'judge', label: `仅判断 (${judges.length})` },
      { id: 'unanswered', label: '只看未做' },
      { id: 'hot', label: '🔥 只看★★★必考章' },
      { id: 'wrong', label: '只看错题' }
    ];

    const dotsHtml = list.map((q, idx) => {
      const a = state.answers[q.id];
      let cls = idx === objIndex ? 'current' : '';
      if (a && a.revealed) cls += a.correct ? ' correct' : ' wrong';
      return `<button class="q-dot ${cls}" data-obj-goto="${idx}" title="${q.id}">${idx + 1}</button>`;
    }).join('');

    let cardHtml = '';
    if (list.length === 0) {
      cardHtml = `
        <div class="card empty-state">
          <div class="empty-icon">🎉</div>
          <div style="font-weight:700;font-size:16px;margin-bottom:6px;">当前筛选下已经全部刷完啦！</div>
          <p style="margin:0 0 14px;">切换回「全部客观题」或直接来一套 50 题纯客观保底卷检验实力吧～</p>
          <div class="pill-group" style="justify-content:center;">
            <button class="btn" data-obj-filter="all">查看全部客观题</button>
            <button class="btn btn-primary" id="emptyObjExamBtn">🛡️ 启动 50 题客观保底卷</button>
          </div>
        </div>
      `;
    } else {
      cardHtml = renderQuestionCard(list[objIndex], {
        index: objIndex,
        total: list.length,
        hideFeedback: false,
        context: 'objective'
      });
    }

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">🛡️ 客观题保底抢分专场（共 ${allObj.length} 题）</h1>
          <p class="page-desc">屏蔽主观程序设计题，集中爆刷单选、填空、判断！已掌握 ${correct}/${allObj.length} 题${acc !== null ? `（已做 ${done} 题，正确率 ${acc}%）` : ''}。</p>
        </div>
        <div class="pill-group">
          <button class="btn btn-primary" id="startObj50Btn">🛡️ 50题纯客观保底卷（自动判分）</button>
        </div>
      </div>

      <div class="keypoints-box" style="background:var(--success-soft);border-color:rgba(5,150,105,0.3);">
        <div style="font-weight:750;font-size:14.5px;margin-bottom:4px;">💡 主观大题保不住时的稳过抢分公式（目标 70+）</div>
        <div style="font-size:13.5px;line-height:1.65;">
          <strong>一、选择题（20分）+ 二、填空题（10分）</strong> 目标 <strong>27～30 分</strong> →
          <strong>四、程序阅读（15分）</strong> 目标 <strong>13～15 分</strong> →
          <strong>三、简答题（15分）</strong> 背 4 套四段模板拿 <strong>11～14 分</strong> →
          <strong>五、程序设计（40分）</strong> 拿稳 15 分数组循环 + 25 分写出接口/抽象类/构造框架混 8～12 分 = <strong>总分轻松 70～85+</strong>！
        </div>
      </div>

      <div class="quiz-toolbar">
        <div class="pill-group">
          ${filters.map((f) => `<button class="filter-pill ${(state.objFilter || 'all') === f.id ? 'active' : ''}" data-obj-filter="${f.id}">${f.label}</button>`).join('')}
        </div>
        <div class="pill-group" style="align-items:center;">
          ${renderShuffleControlsHtml()}
          <label class="toggle-chip">
            <input type="checkbox" id="objAutoNextChk" ${state.objAutoNext ? 'checked' : ''} />
            <span>答对自动下一题</span>
          </label>
          <button class="btn btn-sm" id="objShuffleBtn">${objShuffledIds ? '↩ 恢复题号顺序' : '🎲 打乱题目顺序'}</button>
        </div>
      </div>

      ${list.length ? `<div class="q-nav-grid" style="max-height:126px;overflow-y:auto;padding:4px 2px;">${dotsHtml}</div>` : ''}

      ${cardHtml}
    `;

    bindShuffleControls(root);

    $('#startObj50Btn').addEventListener('click', () => {
      state.activeView = 'mock';
      saveState();
      startMockExam('obj50');
    });

    const emptyExamBtn = $('#emptyObjExamBtn');
    if (emptyExamBtn) {
      emptyExamBtn.addEventListener('click', () => {
        state.activeView = 'mock';
        saveState();
        startMockExam('obj50');
      });
    }

    root.querySelectorAll('[data-obj-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.objFilter = btn.dataset.objFilter;
        objIndex = 0;
        saveState();
        render();
      });
    });

    $('#objAutoNextChk').addEventListener('change', (e) => {
      state.objAutoNext = e.target.checked;
      saveState();
      showToast(state.objAutoNext ? '已开启：答对后自动跳下一题' : '已关闭自动切题');
    });

    $('#objShuffleBtn').addEventListener('click', () => {
      if (objShuffledIds) {
        objShuffledIds = null;
        showToast('已恢复按章节顺序排列');
      } else {
        objShuffledIds = shuffle(allObj.map((q) => q.id));
        showToast('已随机打乱全部客观题顺序！');
      }
      objIndex = 0;
      render();
    });

    root.querySelectorAll('[data-obj-goto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        objIndex = Number(btn.dataset.objGoto);
        render();
      });
    });

    if (list.length) {
      bindQuestionCardEvents(root, list[objIndex], {
        hideFeedback: false,
        context: 'objective'
      });
    }
  }

  // ==================== VIEW 1.5: BLUEPRINT, TRACEABILITY & DOWNLOADS ====================
  function renderBlueprintView(root) {
    const bpCards = (DATA.pastBlueprint || []).map((b) => `
      <div class="stat-tile">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="stat-label" style="font-weight:700;color:var(--primary);">${escapeHtml(b.section)}</span>
          <span class="badge badge-primary">${b.points} 分</span>
        </div>
        <div style="font-size:15px;font-weight:800;margin:4px 0;">${escapeHtml(b.count)}</div>
        <div style="font-size:12px;color:var(--text-muted);line-height:1.5;">${escapeHtml(b.style)}</div>
      </div>
    `).join('');

    const dlCards = (DATA.downloads || []).map((d) => `
      <div class="download-card">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
            <strong style="font-size:14px;">${escapeHtml(d.name)}</strong>
            <span class="badge badge-primary">${escapeHtml(d.fmt)}</span>
          </div>
          <div style="font-size:12.5px;color:var(--text-muted);">${escapeHtml(d.desc)}</div>
        </div>
        <a class="btn btn-primary btn-sm" href="${encodeURI(d.file)}" download style="text-decoration:none;">⬇ 下载 ${escapeHtml(d.fmt)}</a>
      </div>
    `).join('');

    const heatCards = (DATA.heatmap || []).map((h) => {
      const st = getChapterStats(h.ch);
      return `
        <div class="heat-card heat-${h.heat}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <div><span class="chapter-code">${h.ch}</span> <strong style="font-size:13.5px;">${escapeHtml(h.unit)}</strong></div>
            ${heatBadgeHtml(h.heat)}
          </div>
          <div style="font-size:13px;font-weight:600;">${escapeHtml(h.topic)}</div>
          <div style="font-size:12px;color:var(--text-muted);">常考题型：${escapeHtml(h.examTypes)}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;">
            <span style="font-size:12px;color:var(--primary);">${escapeHtml(h.tip)}</span>
            <button class="btn btn-sm" data-bp-ch="${h.ch}">刷本章 (${st.done}/${st.total}) →</button>
          </div>
        </div>
      `;
    }).join('');

    const units = ['all', '第一/三单元', '第二知识单元', '第三知识单元', '第四知识单元', '第五知识单元', '第三+四单元'];
    const rows = (DATA.pastTraceability || []).filter((r) => traceUnitFilter === 'all' || r.unit === traceUnitFilter);
    const tableRows = rows.map((r) => `
      <tr>
        <td><strong>${escapeHtml(r.no)}</strong></td>
        <td>${formatInline(r.summary)}</td>
        <td><span class="badge">${escapeHtml(r.unit)}</span></td>
        <td><span class="chapter-code">${r.lesson}</span> ${escapeHtml(r.ref)}</td>
        <td>${formatInline(r.point)}</td>
        <td><button class="btn btn-sm btn-primary" data-jump-qid="${r.qid}">练此题</button></td>
      </tr>
    `).join('');

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">🗺 往年真题考点溯源、考频热力图 &amp; 资料下载</h1>
          <p class="page-desc">基于北方工业大学往年期末真题（第 3～8 页）与 review-a 提炼的 100 分命题蓝图，一键直达对应习题与 Word/PDF 资料。</p>
        </div>
        <button class="btn btn-primary" id="bpGoPastBtn">🔥 进入往年真题演练（34题）</button>
      </div>

      <section class="card">
        <h2 style="margin:0 0 12px;font-size:17px;">📦 备考文档一键下载（PDF / DOCX / MD）</h2>
        <div class="download-grid">${dlCards}</div>
      </section>

      <section class="card">
        <h2 style="margin:0 0 12px;font-size:17px;">📊 北工大期末 100 分整卷结构蓝图</h2>
        <div class="stats-grid">${bpCards}</div>
      </section>

      <section class="card">
        <h2 style="margin:0 0 12px;font-size:17px;">🔥 全书 12 讲知识点覆盖与考频热力图</h2>
        <div class="heatmap-grid">${heatCards}</div>
      </section>

      <section class="card">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">
          <h2 style="margin:0;font-size:17px;">🎯 往年真题逐题考点溯源总表（共 ${(DATA.pastTraceability || []).length} 条）</h2>
          <div class="pill-group">
            ${units.map((u) => `<button class="filter-pill ${traceUnitFilter === u ? 'active' : ''}" data-trace-unit="${u}">${u === 'all' ? '全部单元' : u}</button>`).join('')}
          </div>
        </div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>题号</th>
                <th>真题核心内容</th>
                <th>所属单元</th>
                <th>对应课件讲次与章节</th>
                <th>具体考点与命题套路</th>
                <th>同步刷题</th>
              </tr>
            </thead>
            <tbody>${tableRows}</tbody>
          </table>
        </div>
      </section>
    `;

    $('#bpGoPastBtn').addEventListener('click', () => openChapter('PAST'));
    root.querySelectorAll('[data-bp-ch]').forEach((btn) => {
      btn.addEventListener('click', () => openChapter(btn.dataset.bpCh));
    });
    root.querySelectorAll('[data-trace-unit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        traceUnitFilter = btn.dataset.traceUnit;
        renderBlueprintView(root);
      });
    });
    root.querySelectorAll('[data-jump-qid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = DATA.questions.find((item) => item.id === btn.dataset.jumpQid);
        if (!q) return;
        state.activeView = 'chapter';
        state.activeChapter = q.chapter;
        state.filter = 'all';
        const chQs = getChapterQuestions(q.chapter);
        currentIndex = Math.max(0, chQs.findIndex((x) => x.id === q.id));
        saveState();
        render();
      });
    });
  }

  // ==================== VIEW 2: CHAPTER QUIZ ====================
  function openChapter(chapterId) {
    state.activeView = 'chapter';
    state.activeChapter = chapterId;
    state.filter = 'all';
    wrongDrillActive = false;
    currentIndex = 0;
    saveState();
    render();
  }

  function getFilteredChapterQuestions(chapterId) {
    const all = getChapterQuestions(chapterId);
    if (state.filter === 'unanswered') {
      return all.filter((q) => !(state.answers[q.id] && state.answers[q.id].revealed));
    }
    if (state.filter === 'wrong') {
      return all.filter((q) => state.wrongBook[q.id] || (state.answers[q.id] && state.answers[q.id].revealed && !state.answers[q.id].correct));
    }
    if (state.filter === 'concept') {
      return all.filter((q) => q.type === 'single' || q.type === 'judge');
    }
    if (state.filter === 'fill') {
      return all.filter((q) => q.type === 'fill');
    }
    if (state.filter === 'short') {
      return all.filter((q) => q.type === 'short');
    }
    if (state.filter === 'code_output') {
      return all.filter((q) => q.type === 'code_output');
    }
    if (state.filter === 'design') {
      return all.filter((q) => q.type === 'design');
    }
    return all;
  }

  function renderChapterView(root) {
    const ch = DATA.chapters.find((c) => c.id === state.activeChapter) || DATA.chapters[0];
    const st = getChapterStats(ch.id);
    currentList = getFilteredChapterQuestions(ch.id);
    if (currentIndex >= currentList.length) currentIndex = Math.max(0, currentList.length - 1);

    const isTestMode = state.quizMode === 'test';
    const isTestSubmitted = !!testSessionSubmitted[ch.id];

    const keyPointsHtml = ch.keyPoints.map((kp) => `<li>${formatInline(kp)}</li>`).join('');

    const filters = [
      { id: 'all', label: `全部 (${st.total})` },
      { id: 'unanswered', label: '未做' },
      { id: 'wrong', label: '错题' },
      { id: 'concept', label: '单选/判断' },
      { id: 'fill', label: '填空' },
      { id: 'short', label: '简答' },
      { id: 'code_output', label: '代码阅读' },
      { id: 'design', label: '代码设计' }
    ];

    const navDotsHtml = currentList.map((q, idx) => {
      const ans = state.answers[q.id];
      let cls = '';
      if (idx === currentIndex) cls += ' current';
      if (ans) {
        if (!isTestMode || isTestSubmitted) {
          if (ans.revealed) cls += ans.correct ? ' correct' : ' wrong';
        } else if (ans.value !== undefined && ans.value !== '') {
          cls += ' answered';
        }
      }
      return `<button class="q-dot ${cls}" data-goto="${idx}" title="${q.id}">${idx + 1}</button>`;
    }).join('');

    let bodyHtml = '';
    if (currentList.length === 0) {
      bodyHtml = `
        <div class="card empty-state">
          <div class="empty-icon">🎉</div>
          <div style="font-weight:700;font-size:16px;margin-bottom:6px;">当前筛选条件下没有题目</div>
          <p style="margin:0 0 14px;">切换回「全部」即可浏览本章所有题目。</p>
          <button class="btn btn-primary" data-set-filter="all">查看本章全部题目</button>
        </div>
      `;
    } else {
      bodyHtml = renderQuestionCard(currentList[currentIndex], {
        index: currentIndex,
        total: currentList.length,
        hideFeedback: isTestMode && !isTestSubmitted,
        context: 'chapter'
      });
    }

    root.innerHTML = `
      <div class="page-header">
        <div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;">
            <span class="badge badge-primary">${escapeHtml(ch.unit)}</span>
            <span class="chapter-code">${ch.id}</span>
            ${heatBadgeHtml(getChapterHeat(ch.id))}
            <a href="${ch.slideUrl}" target="_blank" rel="noopener" style="font-size:13px;">📖 打开本讲原课件 ↗</a>
          </div>
          <h1 class="page-title">${escapeHtml(ch.name)}</h1>
          <p class="page-desc">已掌握 ${st.correct} / ${st.total} 题${st.done ? `（已做 ${st.done} 题，正确率 ${st.acc}%）` : ''}</p>
        </div>
        <div class="pill-group">
          <button class="btn ${!isTestMode ? 'btn-primary' : ''}" id="modePracticeBtn">练习模式</button>
          <button class="btn ${isTestMode ? 'btn-primary' : ''}" id="modeTestBtn">自测模式</button>
          ${isTestMode && !isTestSubmitted ? `<button class="btn btn-success" id="submitChapterTestBtn">交卷判分</button>` : ''}
          <button class="btn btn-ghost text-danger" id="resetChapterBtn">重刷本章</button>
        </div>
      </div>

      <div class="keypoints-box">
        <div class="keypoints-header" id="toggleKeyPoints">
          <span>📌 本章核心考点与防坑速览（刷题前花 30 秒扫一遍）</span>
          <span>${state.showKeyPoints ? '收起 ▲' : '展开 ▼'}</span>
        </div>
        ${state.showKeyPoints ? `<ul class="keypoints-list">${keyPointsHtml}</ul>` : ''}
        ${ch.id === 'REV' ? `<div style="margin-top:10px;"><button type="button" class="btn btn-primary btn-sm" id="revOpenDeepGuideBtn">📚 展开期末专题深度知识精讲（5大单元 + 易混红黑对照表） →</button></div>` : ''}
      </div>

      <div class="quiz-toolbar">
        <div class="pill-group">
          ${filters.map((f) => `<button class="filter-pill ${state.filter === f.id ? 'active' : ''}" data-set-filter="${f.id}">${f.label}</button>`).join('')}
        </div>
        <div class="pill-group" style="align-items:center;">
          ${renderShuffleControlsHtml()}
          <span style="font-size:12px;color:var(--text-soft);">快捷键：1-4 选答案 · ← / → 切题</span>
        </div>
      </div>

      ${currentList.length ? `<div class="q-nav-grid">${navDotsHtml}</div>` : ''}

      ${bodyHtml}
    `;

    bindShuffleControls(root);

    $('#toggleKeyPoints').addEventListener('click', () => {
      state.showKeyPoints = !state.showKeyPoints;
      saveState();
      render();
    });

    const revDeepBtn = $('#revOpenDeepGuideBtn');
    if (revDeepBtn) {
      revDeepBtn.addEventListener('click', () => {
        state.activeView = 'review_guide';
        saveState();
        render();
      });
    }

    $('#modePracticeBtn').addEventListener('click', () => {
      state.quizMode = 'practice';
      saveState();
      render();
    });

    $('#modeTestBtn').addEventListener('click', () => {
      state.quizMode = 'test';
      testSessionSubmitted[ch.id] = false;
      saveState();
      render();
    });

    const submitTestBtn = $('#submitChapterTestBtn');
    if (submitTestBtn) {
      submitTestBtn.addEventListener('click', () => {
        const allQ = getChapterQuestions(ch.id);
        let correctCount = 0;
        allQ.forEach((q) => {
          const a = state.answers[q.id];
          if (!a) return;
          if (q.type === 'single' || q.type === 'judge') {
            a.correct = a.value === q.answer;
            a.revealed = true;
          } else if (q.type === 'fill') {
            a.correct = checkFillAnswer(q, a.value);
            a.revealed = true;
          } else if (q.type === 'code_output') {
            a.correct = checkOutputAnswer(q, a.value);
            a.revealed = true;
          } else if (q.type === 'design' || q.type === 'short') {
            a.revealed = true;
          }
          if (a.correct) correctCount++;
          else if (a.revealed) state.wrongBook[q.id] = true;
        });
        testSessionSubmitted[ch.id] = true;
        saveState();
        showToast(`本章自测交卷完成：答对 ${correctCount} / ${allQ.length} 题！`);
        render();
      });
    }

    $('#resetChapterBtn').addEventListener('click', () => {
      if (!confirm(`确定清空 ${ch.id} 本章的作答记录并重刷吗？（错题本不会自动删除）`)) return;
      getChapterQuestions(ch.id).forEach((q) => delete state.answers[q.id]);
      testSessionSubmitted[ch.id] = false;
      currentIndex = 0;
      saveState();
      showToast('已重置本章作答记录');
      render();
    });

    root.querySelectorAll('[data-set-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.setFilter;
        currentIndex = 0;
        saveState();
        render();
      });
    });

    root.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentIndex = Number(btn.dataset.goto);
        render();
      });
    });

    if (currentList.length) {
      bindQuestionCardEvents(root, currentList[currentIndex], {
        hideFeedback: isTestMode && !isTestSubmitted,
        context: 'chapter'
      });
    }
  }

  // ==================== SHARED QUESTION CARD RENDERER ====================
  function renderQuestionCard(q, opts) {
    const isGenSingle = opts.context === 'generator';
    const isGenBatch = opts.context === 'generator_batch';
    const isEphemeral = isGenSingle || isGenBatch;
    const ans = opts.context === 'mock'
      ? (mockSession.answers[q.id] || {})
      : (isGenSingle
        ? (genCurrentAns || {})
        : (isGenBatch
          ? (genBatch.answers[q.id] || {})
          : (state.answers[q.id] || {})));
    const revealed = !opts.hideFeedback && !!ans.revealed;
    const inWrong = !isEphemeral && !!state.wrongBook[q.id];
    const letters = ['A', 'B', 'C', 'D'];
    const disp = (q.type === 'single' || q.type === 'judge')
      ? getDisplayOptions(q, opts.context)
      : null;

    let interactionHtml = '';

    if (q.type === 'single' || q.type === 'judge') {
      interactionHtml = `<div class="options-list">` + disp.options.map((opt, visIdx) => {
        const origIdx = disp.origIndices[visIdx];
        let cls = '';
        if (revealed) {
          if (origIdx === q.answer) cls = 'is-correct';
          else if (ans.value === origIdx) cls = 'is-wrong';
        } else if (ans.value === origIdx) {
          cls = 'selected';
        }
        const isLocked = (revealed && opts.context !== 'mock' && !isGenBatch)
          || (opts.context === 'mock' && mockSession.submitted)
          || (isGenBatch && genBatch.submitted);
        const disabled = isLocked ? 'disabled' : '';
        return `
          <button type="button" class="option-btn ${cls}" data-opt="${origIdx}" data-visual-idx="${visIdx}" ${disabled}>
            <span class="option-letter">${letters[visIdx]}</span>
            <span>${formatInline(opt)}</span>
          </button>
        `;
      }).join('') + `</div>`;
    } else if (q.type === 'fill') {
      const val = ans.value || '';
      const disabled = (revealed && opts.context !== 'mock') || (opts.context === 'mock' && mockSession.submitted);
      interactionHtml = `
        <div class="output-box">
          <input type="text" class="fill-input" id="fillAnswerInput"
            placeholder="请输入你的答案"
            value="${escapeHtml(val)}" ${disabled ? 'disabled' : ''} autocomplete="off" />
          <div class="input-hint">提示：按 Enter 直接核对；字符串/字符答案带或不带引号均可识别。</div>
          ${!disabled && !opts.hideFeedback ? `
            <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-primary" id="submitFillBtn">核对填空</button>
              <button class="btn btn-ghost" id="revealFillBtn">直接看答案</button>
            </div>
          ` : ''}
        </div>
      `;
    } else if (q.type === 'short') {
      const userText = ans.userCode !== undefined ? ans.userCode : '';
      const checks = ans.rubricChecked || {};
      const showRef = !!ans.showRef || revealed;
      const disabled = opts.context === 'mock' && mockSession.submitted;
      interactionHtml = `
        <div class="output-box">
          <label style="display:block;font-size:13px;font-weight:700;margin-bottom:6px;">✍ 简答题作答区（建议分条按踩分点书写）：</label>
          <textarea class="output-input" id="designCodeInput" rows="5"
            placeholder="${escapeHtml(q.placeholder || '在此分条写出你的要点...')}"
            ${disabled ? 'disabled' : ''}>${escapeHtml(userText)}</textarea>
          <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-primary" id="toggleDesignRefBtn">${showRef ? '隐藏踩分点与参考答案' : '展开踩分点自查 & 参考答案'}</button>
            ${!disabled ? `
              <button class="btn ${ans.correct === true ? 'btn-success' : ''}" id="markDesignPassBtn">${ans.correct === true ? '✅ 已自评：掌握' : '✅ 我已掌握（记为通过）'}</button>
              <button class="btn ${ans.correct === false ? 'btn-danger-outline' : ''}" id="markDesignWeakBtn">${ans.correct === false ? '📌 已自评：需巩固' : '📌 需巩固（加入错题本）'}</button>
            ` : ''}
          </div>
        </div>
      `;
      if (showRef) {
        const rubricItems = q.checklist.map((item, idx) => {
          const isChk = !!checks[idx];
          return `
            <label class="task-item ${isChk ? 'done' : ''}">
              <input type="checkbox" data-rubric-idx="${idx}" ${isChk ? 'checked' : ''} />
              <span>${formatInline(item)}</span>
            </label>
          `;
        }).join('');
        interactionHtml += `
          <div class="rubric-box">
            <div class="rubric-title">📋 5 分阅卷踩分点逐项自查：</div>
            <div class="task-list">${rubricItems}</div>
          </div>
          <div class="model-answer-box"><strong>📖 标准满分参考答案：</strong>\n${formatInline(q.modelAnswer)}</div>
        `;
      }
    } else if (q.type === 'code_output') {
      const val = ans.value || '';
      const disabled = (revealed && opts.context !== 'mock') || (opts.context === 'mock' && mockSession.submitted);
      interactionHtml = `
        <div class="output-box">
          <textarea class="output-input" id="outputAnswerInput" rows="3"
            placeholder="请输入输出结果（多行可换行或用 / 分隔）"
            ${disabled ? 'disabled' : ''}>${escapeHtml(val)}</textarea>
          <div class="input-hint">提示：多行输出支持直接回车换行，也可以用 <code>/</code> 分隔；系统会自动忽略多余空格。</div>
          ${!disabled && !opts.hideFeedback ? `
            <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-primary" id="submitOutputBtn">核对输出</button>
              <button class="btn btn-ghost" id="revealOutputBtn">直接看追踪解析</button>
            </div>
          ` : ''}
        </div>
      `;
    } else if (q.type === 'design') {
      const userCode = ans.userCode !== undefined ? ans.userCode : (q.starterCode || '');
      const checks = ans.rubricChecked || {};
      const showRef = !!ans.showRef || revealed;
      const disabled = opts.context === 'mock' && mockSession.submitted;
      const runRes = designRunResults[q.id] || null;
      const diagByLine = {};
      if (runRes && Array.isArray(runRes.diagnostics)) {
        runRes.diagnostics.forEach((d) => {
          const prev = diagByLine[d.line];
          if (!prev || d.severity === 'error') diagByLine[d.line] = d;
        });
      }
      const lineCount = Math.max(10, String(userCode).split('\n').length);
      const gutterHtml = Array.from({ length: lineCount }, (_, idx) => {
        const ln = idx + 1;
        const d = diagByLine[ln];
        const cls = d ? (d.severity === 'error' ? 'has-error' : 'has-warn') : '';
        const titleAttr = d ? `title="${escapeHtml(d.title)}" data-jump-line="${ln}"` : '';
        return `<div class="ide-gutter-ln ${cls}" ${titleAttr}>${d && d.severity === 'error' ? '●' : ''}${ln}</div>`;
      }).join('');

      let runPanelHtml = '';
      if (runRes) {
        const errCnt = (runRes.diagnostics || []).filter((d) => d.severity === 'error').length;
        const panelCls = runRes.ok
          ? 'ok'
          : (errCnt > 0 || runRes.runtimeError ? 'err' : (runRes.passedCount > 0 ? 'partial' : 'err'));
        let headline = '';
        if (runRes.phase === 'diag_only') {
          headline = errCnt === 0
            ? `✅ 语法与结构检查通过${(runRes.diagnostics || []).length ? `（另有 ${runRes.diagnostics.length} 条考点优化建议）` : '，未发现语法错误！'}`
            : `❌ 发现 ${errCnt} 处语法/编译错误（点击行号直接定位修改）`;
        } else if (runRes.ok) {
          headline = `🎉 全部测试通过 (${runRes.passedCount}/${runRes.totalCount}) · 预估得分 ${runRes.estimatedPts}/${runRes.maxPts} 分！`;
        } else if (errCnt > 0) {
          headline = `❌ 发现 ${errCnt} 处编译/语法错误，请点击下方行号修改后重测`;
        } else if (runRes.runtimeError) {
          headline = `💥 运行时异常：${runRes.runtimeError}`;
        } else {
          headline = `⚠️ 通过 ${runRes.passedCount} / ${runRes.totalCount} 个测试用例 · 预估步骤分 ${runRes.estimatedPts}/${runRes.maxPts} 分`;
        }

        const diagListHtml = (runRes.diagnostics || []).length
          ? `<div class="diag-list">${runRes.diagnostics.map((d) => `
              <div class="diag-item ${d.severity === 'warning' ? 'warning' : ''}">
                <div class="diag-item-top">
                  <button type="button" class="diag-line-btn" data-jump-line="${d.line}">📍 第 ${d.line} 行</button>
                  <span class="badge ${d.severity === 'error' ? 'badge-danger' : 'badge-warning'}">${d.severity === 'error' ? '编译/语法错误' : '考点提醒'}</span>
                  <strong>${escapeHtml(d.title)}</strong>
                </div>
                <div style="color:var(--text-muted);">${escapeHtml(d.detail)}</div>
                ${d.fixHint ? `<div style="margin-top:3px;color:var(--primary);font-weight:600;">💡 修复建议：${escapeHtml(d.fixHint)}</div>` : ''}
              </div>
            `).join('')}</div>`
          : '';

        const rtErrHtml = runRes.runtimeError
          ? `<div class="diag-item" style="margin:8px 0;"><strong>💥 运行期报错：</strong><code>${escapeHtml(runRes.runtimeError)}</code></div>`
          : '';

        const testsHtml = (runRes.tests || []).length
          ? `
            <div class="data-table-wrap" style="margin-top:10px;background:var(--surface);">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>测试项</th>
                    <th>输入 / 调用</th>
                    <th>期望结果</th>
                    <th>你的结果</th>
                    <th>状态</th>
                  </tr>
                </thead>
                <tbody>
                  ${runRes.tests.map((t) => `
                    <tr>
                      <td><strong>${escapeHtml(t.name)}</strong></td>
                      <td><code class="inline-code">${escapeHtml(t.input)}</code></td>
                      <td>${escapeHtml(t.expected)}</td>
                      <td>${escapeHtml(t.actual)}</td>
                      <td><span class="badge ${t.passed ? 'badge-success' : 'badge-danger'}">${t.passed ? '✅ 通过' : '❌ 未通过'}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `
          : '';

        const stdoutVal = (runRes.stdout || runRes.realJdkStdout || '').trim();
        const stdoutHtml = stdoutVal
          ? `<div style="margin-top:10px;"><div style="font-size:12px;font-weight:700;color:var(--text-muted);">控制台输出（System.out）：</div><div class="stdout-box">${escapeHtml(stdoutVal)}</div></div>`
          : '';

        const rawJavacHtml = runRes.rawJavacOutput
          ? `<details style="margin-top:8px;font-size:12px;"><summary style="cursor:pointer;color:var(--text-muted);">查看原始 javac 编译器输出</summary><pre class="stdout-box" style="color:#fca5a5;">${escapeHtml(runRes.rawJavacOutput)}</pre></details>`
          : '';

        runPanelHtml = `
          <div class="run-panel ${panelCls}">
            <div class="run-header">
              <strong style="font-size:14.5px;">${escapeHtml(headline)}</strong>
              <span class="badge badge-primary">${escapeHtml(runRes.engine || 'Java 引擎')}</span>
            </div>
            ${rtErrHtml}
            ${diagListHtml}
            ${testsHtml}
            ${stdoutHtml}
            ${rawJavacHtml}
          </div>
        `;
      }

      const hasRunner = !!(window.JAVA_RUNNER && window.JAVA_RUNNER.hasSuite(q.id));
      interactionHtml = `
        <div class="output-box">
          <div class="ide-shell">
            <div class="ide-toolbar">
              <span class="ide-toolbar-title">💻 Java 代码编辑与自动评测台（Tab 缩进 · 点击报错行号直达修改）</span>
              <div class="pill-group">
                ${!disabled && hasRunner ? `<button type="button" class="btn btn-success btn-sm" id="runDesignBtn">▶ 编译并运行测试</button>` : ''}
                ${!disabled && hasRunner ? `<button type="button" class="btn btn-sm" id="runDesignCloudBtn" title="优先连接本机 local-java-judge.mjs 或云端真实 javac 校验">☁️ 真实 JDK 验证</button>` : ''}
                ${!disabled ? `<button type="button" class="btn btn-sm" id="diagDesignBtn">🔍 诊断语法错误</button>` : ''}
                ${!disabled ? `<button type="button" class="btn btn-sm btn-ghost" style="color:#cbd5e1;" id="resetDesignCodeBtn">↺ 重置代码</button>` : ''}
              </div>
            </div>
            <div class="ide-editor-wrap">
              <div class="ide-gutter" id="ideGutter">${gutterHtml}</div>
              <textarea class="ide-textarea" id="designCodeInput" spellcheck="false" ${disabled ? 'disabled' : ''}>${escapeHtml(userCode)}</textarea>
            </div>
          </div>

          ${runPanelHtml}

          <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-primary" id="toggleDesignRefBtn">${showRef ? '隐藏参考答案与得分点' : '展开得分点自查 & 参考代码'}</button>
            ${!disabled ? `
              <button class="btn ${ans.correct === true ? 'btn-success' : ''}" id="markDesignPassBtn">${ans.correct === true ? '✅ 已自评：掌握' : '✅ 我已掌握（记为通过）'}</button>
              <button class="btn ${ans.correct === false ? 'btn-danger-outline' : ''}" id="markDesignWeakBtn">${ans.correct === false ? '📌 已自评：需巩固' : '📌 需巩固（加入错题本）'}</button>
            ` : ''}
          </div>
        </div>
      `;
      if (showRef) {
        const rubricItems = q.checklist.map((item, idx) => {
          const isChk = !!checks[idx];
          return `
            <label class="task-item ${isChk ? 'done' : ''}">
              <input type="checkbox" data-rubric-idx="${idx}" ${isChk ? 'checked' : ''} />
              <span>${formatInline(item)}</span>
            </label>
          `;
        }).join('');
        interactionHtml += `
          <div class="rubric-box">
            <div class="rubric-title">📋 阅卷得分点逐项自查：</div>
            <div class="task-list">${rubricItems}</div>
          </div>
          ${renderCodeBlock(q.referenceCode, '标准参考实现 · Java')}
        `;
      }
    }

    let feedbackHtml = '';
    if (revealed) {
      const isOk = !!ans.correct;
      let extra = '';
      if (q.type === 'fill') {
        extra += `<div style="margin-bottom:6px;"><strong>标准答案：</strong><code class="inline-code">${escapeHtml(q.displayAnswer)}</code></div>`;
      } else if (q.type === 'code_output') {
        extra += `<div style="margin:8px 0;"><strong>标准输出：</strong><pre style="margin:6px 0 0;padding:8px 12px;background:var(--surface);border-radius:8px;border:1px solid var(--border);font-family:var(--font-mono);font-size:13px;">${escapeHtml(q.displayAnswer)}</pre></div>`;
        if (q.trace && q.trace.length) {
          extra += `<div style="margin-top:10px;"><strong>逐行执行追踪：</strong><ol class="trace-list">${q.trace.map((t) => `<li>${formatInline(t)}</li>`).join('')}</ol></div>`;
        }
      } else if (q.type === 'single' || q.type === 'judge') {
        extra += `<div style="margin-bottom:6px;"><strong>正确答案：</strong>${letters[disp.answer]}. ${formatInline(disp.options[disp.answer])}</div>`;
      }
      feedbackHtml = `
        <div class="feedback-panel ${isOk ? 'correct' : 'wrong'}">
          <div class="feedback-title">${isOk ? '✅ 回答正确 / 已掌握！' : (isEphemeral ? '❌ 回答有误（看懂解析，立刻再刷一道同款！）' : '❌ 尚未完全掌握（已自动收录到错题本）')}</div>
          ${extra}
          <div style="margin-top:8px;"><strong>考点解析：</strong>${formatInline(q.explanation)}</div>
        </div>
      `;
    }

    const shuffleTag = (!isEphemeral && q.type === 'single' && state.shuffleOptions && q.options.length > 2)
      ? '<span class="badge">🔀 选项已乱序</span>'
      : '';

    const topRightHtml = isEphemeral
      ? '<span class="badge badge-primary">🎲 实时随机生成</span>'
      : `<button type="button" class="btn btn-sm ${inWrong ? 'btn-danger-outline' : 'btn-ghost'}" id="toggleWrongBtn">${inWrong ? '📕 已在错题本' : '☆ 加入错题本'}</button>`;

    const footerHtml = isGenSingle
      ? `
        <div class="q-footer">
          <button type="button" class="btn" id="genReplaySameBtn">🔁 同考点再出一道</button>
          <span style="font-size:13px;color:var(--text-muted);font-family:var(--font-mono);">本次已刷 ${genStats.done} 题 · 连对 ${genStats.streak}</span>
          <button type="button" class="btn btn-primary" id="genNextOneBtn">🎲 生成下一道全新题 →</button>
        </div>
      `
      : `
        <div class="q-footer">
          <button type="button" class="btn" id="prevQBtn" ${opts.index === 0 ? 'disabled' : ''}>← 上一题</button>
          <span style="font-size:13px;color:var(--text-muted);font-family:var(--font-mono);">${opts.index + 1} / ${opts.total}</span>
          <button type="button" class="btn btn-primary" id="nextQBtn" ${opts.index >= opts.total - 1 ? 'disabled' : ''}>下一题 →</button>
        </div>
      `;

    return `
      <article class="card question-card">
        <div class="q-meta">
          <div class="q-tags">
            <span class="q-id">${q.id}</span>
            <span class="badge badge-primary">${typeLabel(q.type)}</span>
            <span class="badge badge-warning">${difficultyStars(q.difficulty)}</span>
            ${shuffleTag}
            <span class="q-source">来源：${escapeHtml(q.source)}</span>
          </div>
          <div class="pill-group">
            ${topRightHtml}
          </div>
        </div>

        <div class="q-prompt">${formatInline(q.prompt)}</div>

        ${q.code ? renderCodeBlock(q.code, 'Java 代码片段') : ''}

        ${interactionHtml}

        ${feedbackHtml}

        ${footerHtml}
      </article>
    `;
  }

  function bindQuestionCardEvents(root, q, opts) {
    // Copy code buttons
    root.querySelectorAll('.code-copy-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const text = decodeURIComponent(btn.dataset.copy);
        if (navigator.clipboard) {
          navigator.clipboard.writeText(text).then(() => showToast('代码已复制到剪贴板'));
        } else {
          showToast('当前环境不支持自动复制，请手动选中复制');
        }
      });
    });

    // Wrong book toggle
    const wbBtn = $('#toggleWrongBtn');
    if (wbBtn) {
      wbBtn.addEventListener('click', () => {
        if (state.wrongBook[q.id]) {
          delete state.wrongBook[q.id];
          showToast(`已将 ${q.id} 移出错题本`);
        } else {
          state.wrongBook[q.id] = true;
          showToast(`已将 ${q.id} 加入错题本`);
        }
        saveState();
        render();
      });
    }

    const isGenSingle = opts.context === 'generator';
    const isGenBatch = opts.context === 'generator_batch';
    const ansStore = opts.context === 'mock'
      ? mockSession.answers
      : (isGenBatch ? genBatch.answers : state.answers);

    // Single / Judge options
    root.querySelectorAll('.option-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.opt);
        if (isGenSingle) {
          if (genCurrentAns && genCurrentAns.revealed) return;
          const isOk = idx === q.answer;
          genCurrentAns = { value: idx, correct: isOk, revealed: true };
          genStats.done++;
          if (isOk) {
            genStats.correct++;
            genStats.streak++;
            if (genStats.streak > genStats.bestStreak) genStats.bestStreak = genStats.streak;
          } else {
            genStats.streak = 0;
          }
          render();
          if (isOk && state.genAutoNext) {
            clearTimeout(window._genNextTimer);
            window._genNextTimer = setTimeout(() => {
              if (state.activeView === 'generator' && genMode === 'single') {
                nextGeneratedQuestion();
              }
            }, 720);
          }
          return;
        }
        if (isGenBatch) {
          if (genBatch.submitted) return;
          genBatch.answers[q.id] = { value: idx, revealed: false };
          render();
          return;
        }
        if (opts.context === 'mock') {
          if (mockSession.submitted) return;
          ansStore[q.id] = { value: idx, revealed: false };
          render();
          return;
        }
        if (opts.hideFeedback) {
          ansStore[q.id] = { value: idx, revealed: false };
        } else {
          const isOk = idx === q.answer;
          ansStore[q.id] = { value: idx, correct: isOk, revealed: true };
          if (!isOk) state.wrongBook[q.id] = true;
          if (opts.context === 'objective' && isOk && state.objAutoNext) {
            saveState();
            render();
            clearTimeout(window._objNextTimer);
            window._objNextTimer = setTimeout(() => {
              if (state.activeView === 'objective' && objIndex < currentList.length - 1) {
                objIndex++;
                render();
              }
            }, 650);
            return;
          }
        }
        saveState();
        render();
      });
    });

    // Fill-in-the-blank input
    const fillInput = $('#fillAnswerInput');
    if (fillInput) {
      fillInput.addEventListener('input', () => {
        ansStore[q.id] = Object.assign({}, ansStore[q.id], { value: fillInput.value });
        if (opts.context !== 'mock') saveState();
      });
      fillInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const btn = $('#submitFillBtn');
          if (btn) btn.click();
        }
      });
    }
    const submitFillBtn = $('#submitFillBtn');
    if (submitFillBtn) {
      submitFillBtn.addEventListener('click', () => {
        const val = ($('#fillAnswerInput').value || '').trim();
        if (!val) { showToast('请先填入你的答案哦'); return; }
        const isOk = checkFillAnswer(q, val);
        ansStore[q.id] = { value: val, correct: isOk, revealed: true };
        if (!isOk) state.wrongBook[q.id] = true;
        saveState();
        render();
        if (opts.context === 'objective' && isOk && state.objAutoNext) {
          clearTimeout(window._objNextTimer);
          window._objNextTimer = setTimeout(() => {
            if (state.activeView === 'objective' && objIndex < currentList.length - 1) {
              objIndex++;
              render();
            }
          }, 650);
        }
      });
    }
    const revealFillBtn = $('#revealFillBtn');
    if (revealFillBtn) {
      revealFillBtn.addEventListener('click', () => {
        const val = ($('#fillAnswerInput').value || '').trim();
        ansStore[q.id] = { value: val, correct: false, revealed: true };
        state.wrongBook[q.id] = true;
        saveState();
        render();
      });
    }

    // Code output input
    const outInput = $('#outputAnswerInput');
    if (outInput) {
      outInput.addEventListener('input', () => {
        ansStore[q.id] = Object.assign({}, ansStore[q.id], { value: outInput.value });
        if (opts.context !== 'mock') saveState();
      });
      outInput.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          const btn = $('#submitOutputBtn');
          if (btn) btn.click();
        }
      });
    }

    const submitOutBtn = $('#submitOutputBtn');
    if (submitOutBtn) {
      submitOutBtn.addEventListener('click', () => {
        const val = ($('#outputAnswerInput').value || '').trim();
        if (!val) {
          showToast('请先输入你的预测输出哦');
          return;
        }
        const isOk = checkOutputAnswer(q, val);
        ansStore[q.id] = { value: val, correct: isOk, revealed: true };
        if (!isOk) state.wrongBook[q.id] = true;
        saveState();
        render();
      });
    }

    const revealOutBtn = $('#revealOutputBtn');
    if (revealOutBtn) {
      revealOutBtn.addEventListener('click', () => {
        const val = ($('#outputAnswerInput').value || '').trim();
        ansStore[q.id] = { value: val, correct: false, revealed: true };
        state.wrongBook[q.id] = true;
        saveState();
        render();
      });
    }

    // Design code editor + Interactive Java Runner bindings
    const codeEditor = $('#designCodeInput');
    const ideGutter = $('#ideGutter');
    function syncIdeGutter() {
      if (!codeEditor || !ideGutter) return;
      const lines = Math.max(10, codeEditor.value.split('\n').length);
      if (ideGutter.children.length !== lines) {
        ideGutter.innerHTML = Array.from({ length: lines }, (_, i) => `<div class="ide-gutter-ln">${i + 1}</div>`).join('');
      }
      ideGutter.scrollTop = codeEditor.scrollTop;
    }
    function jumpToEditorLine(lineNo) {
      if (!codeEditor) return;
      const lines = codeEditor.value.split('\n');
      const target = Math.max(1, Math.min(lines.length, lineNo));
      let startPos = 0;
      for (let i = 0; i < target - 1; i++) startPos += lines[i].length + 1;
      const endPos = startPos + (lines[target - 1] || '').length;
      codeEditor.focus();
      codeEditor.setSelectionRange(startPos, endPos);
      codeEditor.scrollTop = Math.max(0, (target - 4) * 22);
      if (ideGutter) ideGutter.scrollTop = codeEditor.scrollTop;
    }

    if (codeEditor) {
      codeEditor.addEventListener('scroll', () => {
        if (ideGutter) ideGutter.scrollTop = codeEditor.scrollTop;
      });
      codeEditor.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
          e.preventDefault();
          const s = codeEditor.selectionStart;
          const end = codeEditor.selectionEnd;
          codeEditor.value = codeEditor.value.slice(0, s) + '    ' + codeEditor.value.slice(end);
          codeEditor.selectionStart = codeEditor.selectionEnd = s + 4;
          ansStore[q.id] = Object.assign({}, ansStore[q.id], { userCode: codeEditor.value });
          syncIdeGutter();
        }
      });
      codeEditor.addEventListener('input', () => {
        ansStore[q.id] = Object.assign({}, ansStore[q.id], { userCode: codeEditor.value });
        syncIdeGutter();
        if (opts.context !== 'mock') saveState();
      });
    }

    root.querySelectorAll('[data-jump-line]').forEach((el) => {
      el.addEventListener('click', () => jumpToEditorLine(Number(el.dataset.jumpLine)));
    });

    const runDesignBtn = $('#runDesignBtn');
    if (runDesignBtn && window.JAVA_RUNNER) {
      runDesignBtn.addEventListener('click', () => {
        const code = codeEditor ? codeEditor.value : '';
        const res = window.JAVA_RUNNER.runInstant(q, code);
        designRunResults[q.id] = res;
        const cur = ansStore[q.id] || {};
        ansStore[q.id] = Object.assign({}, cur, { userCode: code });
        if (res.ok) {
          ansStore[q.id].correct = true;
          ansStore[q.id].revealed = true;
          showToast(`🎉 全部 ${res.totalCount} 组测试通过！预估得分 ${res.estimatedPts}/${res.maxPts} 分！`);
        } else {
          const errCnt = (res.diagnostics || []).filter((d) => d.severity === 'error').length;
          showToast(errCnt > 0 ? `发现 ${errCnt} 处语法/编译错误，点击行号快速定位！` : `已评测：通过 ${res.passedCount}/${res.totalCount} 组测试`);
        }
        if (opts.context !== 'mock') saveState();
        render();
      });
    }

    const runCloudBtn = $('#runDesignCloudBtn');
    if (runCloudBtn && window.JAVA_RUNNER) {
      runCloudBtn.addEventListener('click', async () => {
        const code = codeEditor ? codeEditor.value : '';
        runCloudBtn.disabled = true;
        runCloudBtn.textContent = '⏳ 正在校验...';
        try {
          const res = await window.JAVA_RUNNER.runWithRealJdk(q, code);
          designRunResults[q.id] = res;
          const cur = ansStore[q.id] || {};
          ansStore[q.id] = Object.assign({}, cur, { userCode: code });
          if (res.ok) {
            ansStore[q.id].correct = true;
            ansStore[q.id].revealed = true;
          }
          if (opts.context !== 'mock') saveState();
          showToast(res.realJdkVerified ? '真实 JDK 编译通过并完成单测！' : (res.ok ? '测试全部通过！' : '请查看下方诊断结果与报错行号'));
          render();
        } catch (err) {
          showToast('校验中断，请改用「▶ 编译并运行测试」');
          runCloudBtn.disabled = false;
          runCloudBtn.textContent = '☁️ 真实 JDK 验证';
        }
      });
    }

    const diagBtn = $('#diagDesignBtn');
    if (diagBtn && window.JAVA_RUNNER) {
      diagBtn.addEventListener('click', () => {
        const code = codeEditor ? codeEditor.value : '';
        const diags = window.JAVA_RUNNER.analyzeDiagnostics(code, q);
        const errCnt = diags.filter((d) => d.severity === 'error').length;
        designRunResults[q.id] = {
          engine: '🔍 Java 语法与考点静态诊断',
          phase: 'diag_only',
          ok: errCnt === 0,
          diagnostics: diags,
          runtimeError: null,
          stdout: '',
          tests: [],
          passedCount: 0,
          totalCount: 0,
          estimatedPts: 0,
          maxPts: q.points || 15
        };
        showToast(errCnt === 0 ? '未检测到语法错误，可以点击「▶ 编译并运行测试」！' : `检测到 ${errCnt} 处错误，点击行号跳转修正！`);
        render();
      });
    }

    const resetCodeBtn = $('#resetDesignCodeBtn');
    if (resetCodeBtn) {
      resetCodeBtn.addEventListener('click', () => {
        if (!confirm('确定将代码恢复为初始模板框架吗？')) return;
        const cur = ansStore[q.id] || {};
        ansStore[q.id] = Object.assign({}, cur, { userCode: q.starterCode || '' });
        delete designRunResults[q.id];
        if (opts.context !== 'mock') saveState();
        render();
      });
    }

    const toggleRefBtn = $('#toggleDesignRefBtn');
    if (toggleRefBtn) {
      toggleRefBtn.addEventListener('click', () => {
        const cur = ansStore[q.id] || {};
        ansStore[q.id] = Object.assign({}, cur, { showRef: !cur.showRef });
        if (opts.context !== 'mock') saveState();
        render();
      });
    }

    root.querySelectorAll('input[data-rubric-idx]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const cur = ansStore[q.id] || {};
        const rubricChecked = Object.assign({}, cur.rubricChecked);
        rubricChecked[chk.dataset.rubricIdx] = chk.checked;
        ansStore[q.id] = Object.assign({}, cur, { rubricChecked });
        if (opts.context !== 'mock') saveState();
        render();
      });
    });

    const passBtn = $('#markDesignPassBtn');
    if (passBtn) {
      passBtn.addEventListener('click', () => {
        const cur = ansStore[q.id] || {};
        ansStore[q.id] = Object.assign({}, cur, {
          userCode: codeEditor ? codeEditor.value : cur.userCode,
          correct: true,
          revealed: true,
          showRef: true
        });
        if (opts.context !== 'mock') saveState();
        showToast('太棒了，已标记为掌握！');
        render();
      });
    }

    const weakBtn = $('#markDesignWeakBtn');
    if (weakBtn) {
      weakBtn.addEventListener('click', () => {
        const cur = ansStore[q.id] || {};
        ansStore[q.id] = Object.assign({}, cur, {
          userCode: codeEditor ? codeEditor.value : cur.userCode,
          correct: false,
          revealed: true,
          showRef: true
        });
        state.wrongBook[q.id] = true;
        saveState();
        showToast('已加入错题本，考前再来默写一次！');
        render();
      });
    }

    // Generator single-mode next buttons
    const genNextBtn = $('#genNextOneBtn');
    if (genNextBtn) {
      genNextBtn.addEventListener('click', () => nextGeneratedQuestion());
    }
    const genSameBtn = $('#genReplaySameBtn');
    if (genSameBtn) {
      genSameBtn.addEventListener('click', () => {
        const catMatch = (q.id || '').split('-')[1];
        const mapKey = {
          ARITH: 'arith', INC: 'inc', ID: 'ident', STR: 'string', ARR: 'array',
          CAT: 'concat', LOG: 'logic', LOOP: 'loop', VEC: 'vector', POLY: 'poly',
          EXC: 'except', MOD: 'mod', ADV: 'adv', KW: 'kw'
        }[catMatch] || state.genCategory;
        nextGeneratedQuestion(mapKey);
      });
    }

    // Navigation
    const prevBtn = $('#prevQBtn');
    const nextBtn = $('#nextQBtn');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (opts.context === 'mock') {
          if (mockSession.index > 0) { mockSession.index--; render(); }
        } else if (isGenBatch) {
          if (genBatch.index > 0) { genBatch.index--; render(); }
        } else if (opts.context === 'objective') {
          if (objIndex > 0) { objIndex--; render(); }
        } else {
          if (currentIndex > 0) { currentIndex--; render(); }
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (opts.context === 'mock') {
          if (mockSession.index < mockSession.questions.length - 1) { mockSession.index++; render(); }
        } else if (isGenBatch) {
          if (genBatch.index < genBatch.questions.length - 1) { genBatch.index++; render(); }
        } else if (opts.context === 'objective') {
          if (objIndex < currentList.length - 1) { objIndex++; render(); }
        } else {
          if (currentIndex < currentList.length - 1) { currentIndex++; render(); }
        }
      });
    }
  }

  // ==================== VIEW 3: WRONG BOOK ====================
  function renderWrongView(root) {
    const wrongQuestions = DATA.questions.filter((q) => state.wrongBook[q.id]);

    if (wrongDrillActive && wrongQuestions.length > 0) {
      currentList = wrongQuestions;
      if (currentIndex >= currentList.length) currentIndex = Math.max(0, currentList.length - 1);
      const q = currentList[currentIndex];
      const dots = currentList.map((item, idx) => {
        const a = state.answers[item.id];
        let cls = idx === currentIndex ? 'current' : '';
        if (a && a.revealed) cls += a.correct ? ' correct' : ' wrong';
        return `<button class="q-dot ${cls}" data-goto="${idx}">${idx + 1}</button>`;
      }).join('');

      root.innerHTML = `
        <div class="page-header">
          <div>
            <h1 class="page-title">📕 错题本集中重刷（剩余 ${wrongQuestions.length} 题）</h1>
            <p class="page-desc">做对后点击下方「已攻克，移出错题本」即可清零。</p>
          </div>
          <div class="pill-group">
            <button class="btn btn-success" id="conquerWrongBtn">✅ 已攻克，移出当前题</button>
            <button class="btn" id="exitWrongDrillBtn">返回错题列表</button>
          </div>
        </div>
        <div class="q-nav-grid">${dots}</div>
        ${renderQuestionCard(q, { index: currentIndex, total: currentList.length, hideFeedback: false, context: 'wrong' })}
      `;

      $('#conquerWrongBtn').addEventListener('click', () => {
        delete state.wrongBook[q.id];
        saveState();
        showToast(`${q.id} 已移出错题本！`);
        render();
      });
      $('#exitWrongDrillBtn').addEventListener('click', () => {
        wrongDrillActive = false;
        render();
      });
      root.querySelectorAll('[data-goto]').forEach((btn) => {
        btn.addEventListener('click', () => { currentIndex = Number(btn.dataset.goto); render(); });
      });
      bindQuestionCardEvents(root, q, { hideFeedback: false, context: 'wrong' });
      return;
    }

    if (wrongQuestions.length === 0) {
      root.innerHTML = `
        <div class="page-header">
          <div>
            <h1 class="page-title">📕 智能错题本</h1>
            <p class="page-desc">答错的题和标记“需巩固”的设计题会自动汇总到这里。</p>
          </div>
        </div>
        <div class="card empty-state">
          <div class="empty-icon">✨</div>
          <div style="font-weight:700;font-size:17px;margin-bottom:6px;">错题本目前干干净净！</div>
          <p style="margin:0 0 16px;">去章节刷题或来一套期末模拟卷检验实力吧。</p>
          <button class="btn btn-primary" id="goPlanBtn">回到 3 天复习计划</button>
        </div>
      `;
      $('#goPlanBtn').addEventListener('click', () => { state.activeView = 'plan'; saveState(); render(); });
      return;
    }

    const listHtml = wrongQuestions.map((q, idx) => {
      const ch = DATA.chapters.find((c) => c.id === q.chapter);
      return `
        <div class="chapter-mini-card">
          <div class="chapter-mini-top">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="q-id">${q.id}</span>
              <span class="badge badge-primary">${typeLabel(q.type)}</span>
              <span style="font-size:12.5px;color:var(--text-soft);">${escapeHtml(ch.name)}</span>
            </div>
            <div class="pill-group">
              <button class="btn btn-primary btn-sm" data-drill-idx="${idx}">重刷此题</button>
              <button class="btn btn-ghost btn-sm" data-remove-wrong="${q.id}">移出</button>
            </div>
          </div>
          <div style="font-size:14px;margin-top:6px;">${formatInline(q.prompt.slice(0, 110))}${q.prompt.length > 110 ? '...' : ''}</div>
        </div>
      `;
    }).join('');

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">📕 智能错题本（共 ${wrongQuestions.length} 题）</h1>
          <p class="page-desc">建议每天晚上花 20 分钟把当天错题全部重刷清零。</p>
        </div>
        <div class="pill-group">
          <button class="btn btn-primary" id="startWrongDrillBtn">🔥 逐题重刷错题（清除原答案）</button>
          <button class="btn btn-ghost text-danger" id="clearWrongBtn">清空错题本</button>
        </div>
      </div>
      <div class="card">${listHtml}</div>
    `;

    $('#startWrongDrillBtn').addEventListener('click', () => {
      wrongQuestions.forEach((q) => {
        if (state.answers[q.id]) {
          state.answers[q.id].revealed = false;
          if (q.type !== 'design') delete state.answers[q.id].value;
        }
      });
      wrongDrillActive = true;
      currentIndex = 0;
      saveState();
      render();
    });

    $('#clearWrongBtn').addEventListener('click', () => {
      if (!confirm('确定清空错题本吗？')) return;
      state.wrongBook = {};
      saveState();
      render();
    });

    root.querySelectorAll('[data-drill-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.drillIdx);
        const q = wrongQuestions[idx];
        if (state.answers[q.id]) {
          state.answers[q.id].revealed = false;
          if (q.type !== 'design') delete state.answers[q.id].value;
        }
        wrongDrillActive = true;
        currentIndex = idx;
        saveState();
        render();
      });
    });

    root.querySelectorAll('[data-remove-wrong]').forEach((btn) => {
      btn.addEventListener('click', () => {
        delete state.wrongBook[btn.dataset.removeWrong];
        saveState();
        render();
      });
    });
  }

  // ==================== VIEW 4: TIMED MOCK EXAM ====================
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function startMockExam(mode = 'full100') {
    if (state.shuffleOptions) {
      state.shuffleSeed = ((state.shuffleSeed || 1) % 99999) + 1;
      saveState();
    }
    let paper = [];
    let durationMin = 90;
    let modeTitle = '🏆 100分全真期末卷（38题）';
    let subtitle = '一、选择20×1 · 二、填空10×1 · 三、简答3×5 · 四、阅读3×5 · 五、设计15+25';

    if (mode === 'full100') {
      const singles = shuffle(DATA.questions.filter((q) => q.type === 'single' || q.type === 'judge')).slice(0, 20);
      const fills = shuffle(DATA.questions.filter((q) => q.type === 'fill')).slice(0, 10);
      const shorts = shuffle(DATA.questions.filter((q) => q.type === 'short')).slice(0, 3);
      const readings = shuffle(DATA.questions.filter((q) => q.type === 'code_output')).slice(0, 3);
      const big25Pool = DATA.questions.filter((q) => q.id === 'REV-13' || q.id === 'PAST-28');
      const small15Pool = DATA.questions.filter((q) => q.type === 'design' && q.id !== 'REV-13' && q.id !== 'PAST-28');
      const d15 = shuffle(small15Pool).slice(0, 1);
      const d25 = shuffle(big25Pool).slice(0, 1);
      paper = [...singles, ...fills, ...shorts, ...readings, ...d15, ...d25];
    } else if (mode === 'obj50') {
      durationMin = 35;
      modeTitle = '🛡️ 50 题纯客观保底冲刺卷（全自动判分）';
      subtitle = '30 道单选 + 15 道填空 + 5 道判断 = 50 题（每题 2 分，满分 100 分）';
      const singles = shuffle(DATA.questions.filter((q) => q.type === 'single')).slice(0, 30);
      const fills = shuffle(DATA.questions.filter((q) => q.type === 'fill')).slice(0, 15);
      const judges = shuffle(DATA.questions.filter((q) => q.type === 'judge')).slice(0, 5);
      paper = [...singles, ...fills, ...judges];
    } else {
      durationMin = 45;
      modeTitle = '⚡ 快速 25 题冲刺卷';
      subtitle = '基础12题 + 填空5题 + 简答2题 + 阅读4题 + 设计2题';
      const concepts = shuffle(DATA.questions.filter((q) => q.type === 'single' || q.type === 'judge')).slice(0, 12);
      const fills = shuffle(DATA.questions.filter((q) => q.type === 'fill')).slice(0, 5);
      const shorts = shuffle(DATA.questions.filter((q) => q.type === 'short')).slice(0, 2);
      const readings = shuffle(DATA.questions.filter((q) => q.type === 'code_output')).slice(0, 4);
      const designs = shuffle(DATA.questions.filter((q) => q.type === 'design')).slice(0, 2);
      paper = [...concepts, ...fills, ...shorts, ...readings, ...designs];
    }

    mockSession = {
      mode,
      modeTitle,
      subtitle,
      questions: paper,
      answers: {},
      index: 0,
      remainingSec: durationMin * 60,
      submitted: false,
      result: null
    };

    clearInterval(mockTimerId);
    mockTimerId = setInterval(() => {
      if (!mockSession || mockSession.submitted) {
        clearInterval(mockTimerId);
        return;
      }
      mockSession.remainingSec--;
      const el = $('#mockTimerEl');
      if (el) {
        el.textContent = formatTime(mockSession.remainingSec);
        if (mockSession.remainingSec <= 300) el.classList.add('urgent');
      }
      if (mockSession.remainingSec <= 0) {
        submitMockExam();
      }
    }, 1000);

    render();
  }

  function formatTime(sec) {
    const m = Math.floor(Math.max(0, sec) / 60);
    const s = Math.max(0, sec) % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function submitMockExam() {
    if (!mockSession || mockSession.submitted) return;
    clearInterval(mockTimerId);

    let score = 0;
    let maxScore = 0;
    let correctCount = 0;
    const wrongIds = [];
    const byUnit = {};

    mockSession.questions.forEach((q) => {
      let weight = 1;
      if (mockSession.mode === 'full100') {
        if (q.type === 'single' || q.type === 'judge' || q.type === 'fill') weight = 1;
        else if (q.type === 'short' || q.type === 'code_output') weight = 5;
        else if (q.type === 'design') weight = (q.id === 'REV-13' || q.id === 'PAST-28') ? 25 : 15;
      } else if (mockSession.mode === 'obj50') {
        weight = 2;
      } else {
        if (q.type === 'design') weight = 10;
        else if (q.type === 'short' || q.type === 'code_output') weight = 5;
        else weight = 2;
      }
      maxScore += weight;
      const ch = DATA.chapters.find((c) => c.id === q.chapter);
      if (!byUnit[ch.unit]) byUnit[ch.unit] = { total: 0, correct: 0, chapters: new Set() };
      byUnit[ch.unit].total++;
      byUnit[ch.unit].chapters.add(ch.id);

      const a = mockSession.answers[q.id] || {};
      let ok = false;
      if (q.type === 'single' || q.type === 'judge') {
        ok = a.value === q.answer;
      } else if (q.type === 'fill') {
        ok = checkFillAnswer(q, a.value);
      } else if (q.type === 'code_output') {
        ok = checkOutputAnswer(q, a.value);
      } else if (q.type === 'design' || q.type === 'short') {
        ok = !!a.correct;
      }
      mockSession.answers[q.id] = Object.assign({}, a, { correct: ok, revealed: true, showRef: true });
      if (ok) {
        score += weight;
        correctCount++;
        byUnit[ch.unit].correct++;
      } else {
        wrongIds.push(q.id);
      }
    });

    const pctScore = (mockSession.mode === 'full100' || mockSession.mode === 'obj50') ? score : Math.round((score / maxScore) * 100);
    mockSession.submitted = true;
    mockSession.result = { pctScore, rawScore: score, maxScore, correctCount, total: mockSession.questions.length, wrongIds, byUnit };

    const modeLabel = mockSession.mode === 'full100' ? '100分全真卷' : (mockSession.mode === 'obj50' ? '50题客观保底卷' : '25题冲刺卷');
    state.mockHistory.unshift({
      date: new Date().toLocaleString(),
      mode: modeLabel,
      score: pctScore,
      correct: correctCount,
      total: mockSession.questions.length
    });
    state.mockHistory = state.mockHistory.slice(0, 10);
    saveState();
    showToast(`模拟卷交卷完成！综合得分 ${pctScore} 分`);
    render();
  }

  function renderMockView(root) {
    if (!mockSession) {
      const histHtml = state.mockHistory.length
        ? state.mockHistory.map((h) => `
            <div style="display:flex;justify-content:space-between;padding:9px 12px;border-bottom:1px solid var(--border);font-size:13.5px;">
              <span>${escapeHtml(h.date)} <span class="badge">${escapeHtml(h.mode || '模拟卷')}</span></span>
              <strong>${h.score} 分（${h.correct}/${h.total} 题）</strong>
            </div>
          `).join('')
        : '<p style="color:var(--text-soft);font-size:13.5px;margin:0;">暂无模拟记录，完成 Day 3 复习后强烈建议来一套 100 分全真卷！</p>';

      root.innerHTML = `
        <div class="page-header">
          <div>
            <h1 class="page-title">🎯 北工大 100 分全真期末模拟卷</h1>
            <p class="page-desc">完全按照往年真卷题型与分值比例随机组卷，自动计时并按知识单元生成薄弱项诊断报告。</p>
          </div>
        </div>

        <div class="card">
          <h2 style="margin:0 0 10px;font-size:18px;">🏆 100 分全真期末卷结构（共 38 题 · 限时 90 分钟）</h2>
          <div class="stats-grid">
            <div class="stat-tile">
              <div class="stat-label">一、选择题（20 分）</div>
              <div class="stat-value">20 题</div>
              <div style="font-size:12px;color:var(--text-soft);">每题 1 分，覆盖五大单元</div>
            </div>
            <div class="stat-tile">
              <div class="stat-label">二、填空题（10 分）</div>
              <div class="stat-value">10 空</div>
              <div style="font-size:12px;color:var(--text-soft);">每空 1 分，必拿满分基础</div>
            </div>
            <div class="stat-tile">
              <div class="stat-label">三、简答题（15 分）</div>
              <div class="stat-value">3 题</div>
              <div style="font-size:12px;color:var(--text-soft);">每题 5 分，四段踩分自查</div>
            </div>
            <div class="stat-tile">
              <div class="stat-label">四、程序阅读（15 分）</div>
              <div class="stat-value">3 题</div>
              <div style="font-size:12px;color:var(--text-soft);">每题 5 分，循环/多态/异常</div>
            </div>
            <div class="stat-tile">
              <div class="stat-label">五、程序设计（40 分）</div>
              <div class="stat-value">2 题</div>
              <div style="font-size:12px;color:var(--text-soft);">15 分数组题 + 25 分 OOP 多态</div>
            </div>
          </div>
          <p style="font-size:13.5px;color:var(--text-muted);margin:0 0 14px;">
            提示：做简答和设计题时请先独立作答，再点击「展开踩分点自查」如实勾选自评，最后点击「交卷判分」。开考时会自动按下方开关重排单选题选项顺序。
          </p>
          <div style="margin-bottom:14px;">${renderShuffleControlsHtml()}</div>
          <div class="pill-group">
            <button class="btn btn-success" id="launchObj50Btn">🛡️ 50 题纯客观保底卷（35 分钟 · 自动判分）</button>
            <button class="btn btn-primary" id="launchFullMockBtn">🏆 100 分全真期末卷（38 题 · 90 分钟）</button>
            <button class="btn" id="launchQuickMockBtn">⚡ 快速冲刺卷（25 题 · 45 分钟）</button>
          </div>
        </div>

        <div class="card">
          <h3 style="margin:0 0 10px;font-size:16px;">最近模拟成绩记录</h3>
          ${histHtml}
        </div>
      `;

      bindShuffleControls(root);
      $('#launchObj50Btn').addEventListener('click', () => startMockExam('obj50'));
      $('#launchFullMockBtn').addEventListener('click', () => startMockExam('full100'));
      $('#launchQuickMockBtn').addEventListener('click', () => startMockExam('quick25'));
      return;
    }

    const q = mockSession.questions[mockSession.index];
    const dots = mockSession.questions.map((item, idx) => {
      const a = mockSession.answers[item.id];
      let cls = idx === mockSession.index ? 'current' : '';
      if (mockSession.submitted) {
        cls += a && a.correct ? ' correct' : ' wrong';
      } else if (a && (a.value !== undefined && a.value !== '' || a.correct !== undefined)) {
        cls += ' answered';
      }
      return `<button class="q-dot ${cls}" data-mock-goto="${idx}">${idx + 1}</button>`;
    }).join('');

    let resultCard = '';
    if (mockSession.submitted && mockSession.result) {
      const r = mockSession.result;
      const unitRows = Object.entries(r.byUnit).map(([unit, info]) => {
        const acc = Math.round((info.correct / info.total) * 100);
        const firstCh = [...info.chapters][0];
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);gap:10px;">
            <div>
              <strong>${escapeHtml(unit)}</strong>
              <span style="font-size:12.5px;color:var(--text-muted);margin-left:8px;">${info.correct}/${info.total} 题（${acc}%）</span>
            </div>
            ${acc < 80 ? `<button class="btn btn-sm btn-danger-outline" data-jump-ch="${firstCh}">回补薄弱章 →</button>` : '<span class="badge badge-success">稳健</span>'}
          </div>
        `;
      }).join('');

      resultCard = `
        <div class="card" style="border-color:var(--primary);">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;">
            <div>
              <h2 style="margin:0;font-size:20px;">📊 模拟卷诊断报告：${r.pctScore} 分</h2>
              <p style="margin:4px 0 0;font-size:13.5px;color:var(--text-muted);">共答对 ${r.correctCount} / ${r.total} 题，下方可直接逐题翻看解析。</p>
            </div>
            <div class="pill-group">
              ${r.wrongIds.length ? `<button class="btn btn-danger-outline" id="addMockWrongsBtn">一键将 ${r.wrongIds.length} 道错题加入错题本</button>` : ''}
              <button class="btn btn-primary" id="restartMockBtn">再来一套新卷</button>
              <button class="btn" id="exitMockBtn">结束模拟</button>
            </div>
          </div>
          ${unitRows}
        </div>
      `;
    }

    root.innerHTML = `
      <div class="mock-banner">
        <div>
          <div style="font-weight:800;font-size:17px;">${escapeHtml(mockSession.modeTitle || '🎯 期末限时模拟卷')} ${mockSession.submitted ? '（已交卷 · 复盘模式）' : '（进行中）'}</div>
          <div style="font-size:12.5px;color:var(--text-muted);">${escapeHtml(mockSession.subtitle || '')}</div>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="timer-pill ${mockSession.remainingSec <= 300 ? 'urgent' : ''}" id="mockTimerEl">${formatTime(mockSession.remainingSec)}</div>
          ${!mockSession.submitted
            ? `<button class="btn btn-success" id="submitMockBtn">交卷判分</button><button class="btn btn-ghost" id="abortMockBtn">退出</button>`
            : ''}
        </div>
      </div>

      ${resultCard}

      <div class="q-nav-grid">${dots}</div>

      ${renderQuestionCard(q, {
        index: mockSession.index,
        total: mockSession.questions.length,
        hideFeedback: !mockSession.submitted,
        context: 'mock'
      })}
    `;

    root.querySelectorAll('[data-mock-goto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mockSession.index = Number(btn.dataset.mockGoto);
        render();
      });
    });

    const subBtn = $('#submitMockBtn');
    if (subBtn) {
      subBtn.addEventListener('click', () => {
        if (!confirm('确认立即交卷并生成诊断报告吗？')) return;
        submitMockExam();
      });
    }

    const abortBtn = $('#abortMockBtn');
    if (abortBtn) {
      abortBtn.addEventListener('click', () => {
        if (!confirm('确定放弃本次模拟卷吗？')) return;
        clearInterval(mockTimerId);
        mockSession = null;
        render();
      });
    }

    const addWrongs = $('#addMockWrongsBtn');
    if (addWrongs) {
      addWrongs.addEventListener('click', () => {
        mockSession.result.wrongIds.forEach((id) => { state.wrongBook[id] = true; });
        saveState();
        showToast(`已将 ${mockSession.result.wrongIds.length} 道错题收录进错题本！`);
        renderSidebar();
      });
    }

    const restartBtn = $('#restartMockBtn');
    if (restartBtn) restartBtn.addEventListener('click', () => startMockExam(mockSession.mode || 'full100'));

    const exitBtn = $('#exitMockBtn');
    if (exitBtn) {
      exitBtn.addEventListener('click', () => {
        clearInterval(mockTimerId);
        mockSession = null;
        render();
      });
    }

    root.querySelectorAll('[data-jump-ch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        clearInterval(mockTimerId);
        mockSession = null;
        openChapter(btn.dataset.jumpCh);
      });
    });

    bindQuestionCardEvents(root, q, {
      hideFeedback: !mockSession.submitted,
      context: 'mock'
    });
  }

  // ==================== VIEW 4.5: RANDOM MCQ GENERATOR ====================
  function nextGeneratedQuestion(overrideCat) {
    clearTimeout(window._genNextTimer);
    if (!window.JAVA_MCQ_GEN) return;
    const cat = overrideCat || state.genCategory || 'all';
    genCurrentQ = window.JAVA_MCQ_GEN.generateOne(cat);
    genCurrentAns = null;
    render();
  }

  function startGenBatch(count) {
    if (!window.JAVA_MCQ_GEN) return;
    const cat = state.genCategory || 'all';
    const qs = window.JAVA_MCQ_GEN.generateBatch(count, cat);
    genBatch = {
      catKey: cat,
      questions: qs,
      answers: {},
      index: 0,
      submitted: false,
      correctCount: 0
    };
    render();
  }

  function renderGeneratorView(root) {
    const GEN = window.JAVA_MCQ_GEN;
    if (!GEN) {
      root.innerHTML = '<div class="card">随机选择题生成器加载失败，请刷新页面重试。</div>';
      return;
    }

    const cats = [{ key: 'all', label: '全部 14 类（综合混合）' }, ...GEN.categories];
    const activeCat = state.genCategory || 'all';
    const catLabel = (cats.find((c) => c.key === activeCat) || cats[0]).label;

    const catPillsHtml = cats.map((c) => `
      <button class="filter-pill ${activeCat === c.key ? 'active' : ''}" data-gen-cat="${c.key}">${escapeHtml(c.label)}</button>
    `).join('');

    let bodyHtml = '';

    if (genMode === 'single') {
      if (!genCurrentQ) {
        genCurrentQ = GEN.generateOne(activeCat);
        genCurrentAns = null;
      }
      const accTxt = genStats.done ? `${Math.round((genStats.correct / genStats.done) * 100)}%` : '--';
      bodyHtml = `
        <div class="gen-stats-bar">
          <div class="pill-group" style="align-items:center;">
            <span class="gen-streak-pill">🔥 当前连对 ${genStats.streak} 题${genStats.bestStreak ? `（最高 ${genStats.bestStreak}）` : ''}</span>
            <span style="font-size:13px;color:var(--text-muted);">本次已刷 <strong>${genStats.done}</strong> 题 · 正确率 <strong>${accTxt}</strong></span>
          </div>
          <div class="pill-group" style="align-items:center;">
            <label class="toggle-chip">
              <input type="checkbox" id="genAutoNextChk" ${state.genAutoNext ? 'checked' : ''} />
              <span>答对自动出下一题</span>
            </label>
            <button type="button" class="btn btn-primary btn-sm" id="genTopNextBtn">🎲 换一道全新题</button>
          </div>
        </div>
        ${renderQuestionCard(genCurrentQ, { index: 0, total: 1, hideFeedback: false, context: 'generator' })}
      `;
    } else {
      if (!genBatch) {
        bodyHtml = `
          <div class="card">
            <h2 style="margin:0 0 8px;font-size:18px;">📝 实时随机生成一套全新单选小测</h2>
            <p style="margin:0 0 14px;font-size:13.5px;color:var(--text-muted);">
              当前题型范围：<strong>${escapeHtml(catLabel)}</strong>。每道题的数字、变量名、干扰项与 A/B/C/D 选项全部现场随机生成，绝不背答案位置！
            </p>
            <div class="pill-group">
              <button class="btn btn-primary" data-gen-batch="10">⚡ 生成 10 题快刷（5 分钟）</button>
              <button class="btn btn-success" data-gen-batch="20">🎯 生成 20 题标准测（对齐期末 20 道单选）</button>
              <button class="btn" data-gen-batch="30">🔥 生成 30 题高强度刷题</button>
            </div>
          </div>
        `;
      } else {
        const answeredCount = Object.keys(genBatch.answers).length;
        const batchCatLabel = (cats.find((c) => c.key === genBatch.catKey) || cats[0]).label;
        const dotsHtml = genBatch.questions.map((item, idx) => {
          const a = genBatch.answers[item.id];
          let cls = idx === genBatch.index ? 'current' : '';
          if (genBatch.submitted) cls += a && a.correct ? ' correct' : ' wrong';
          else if (a && a.value !== undefined) cls += ' answered';
          return `<button class="q-dot ${cls}" data-gb-goto="${idx}">${idx + 1}</button>`;
        }).join('');

        const pctScore = Math.round((genBatch.correctCount / genBatch.questions.length) * 100);
        const bannerHtml = genBatch.submitted
          ? `
            <div class="mock-banner" style="border-color:var(--success);">
              <div>
                <div style="font-weight:800;font-size:18px;">🎉 随机小测得分：${pctScore} 分（答对 ${genBatch.correctCount} / ${genBatch.questions.length} 题）</div>
                <div style="font-size:13px;color:var(--text-muted);">题型范围：${escapeHtml(batchCatLabel)} · 点击上方编号可逐题复盘解析</div>
              </div>
              <div class="pill-group">
                <button class="btn btn-primary" id="gbRestartBtn">🎲 再生成 ${genBatch.questions.length} 道全新题</button>
                <button class="btn" id="gbExitBtn">返回重选题量</button>
              </div>
            </div>
          `
          : `
            <div class="mock-banner">
              <div>
                <div style="font-weight:800;font-size:17px;">📝 随机小测进行中 · 已答 ${answeredCount} / ${genBatch.questions.length} 题</div>
                <div style="font-size:12.5px;color:var(--text-muted);">题型范围：${escapeHtml(batchCatLabel)} · 快捷键 1-4 选择，← / → 切题</div>
              </div>
              <div class="pill-group">
                <button class="btn btn-success" id="gbSubmitBtn">交卷判分</button>
                <button class="btn btn-ghost" id="gbExitBtn">放弃</button>
              </div>
            </div>
          `;

        bodyHtml = `
          ${bannerHtml}
          <div class="q-nav-grid">${dotsHtml}</div>
          ${renderQuestionCard(genBatch.questions[genBatch.index], {
            index: genBatch.index,
            total: genBatch.questions.length,
            hideFeedback: !genBatch.submitted,
            context: 'generator_batch'
          })}
        `;
      }
    }

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">🎲 无限随机选择题生成器（14 类真题模型）</h1>
          <p class="page-desc">实时参数化随机生成数值、代码片段、干扰项并打乱 A/B/C/D 选项，刷 100 道都不重样！</p>
        </div>
        <div class="pill-group">
          <button class="btn ${genMode === 'single' ? 'btn-primary' : ''}" id="genModeSingleBtn">⚡ 无限单题连刷</button>
          <button class="btn ${genMode === 'batch' ? 'btn-primary' : ''}" id="genModeBatchBtn">📝 随机组卷小测 (10/20/30题)</button>
        </div>
      </div>

      <div class="card" style="padding:14px 16px;">
        <div style="font-size:12.5px;font-weight:700;color:var(--text-muted);margin-bottom:8px;">🎯 选择出题考点范围（对齐期末真题单选 20 分）：</div>
        <div class="pill-group">${catPillsHtml}</div>
      </div>

      ${bodyHtml}
    `;

    $('#genModeSingleBtn').addEventListener('click', () => {
      genMode = 'single';
      render();
    });
    $('#genModeBatchBtn').addEventListener('click', () => {
      genMode = 'batch';
      render();
    });

    root.querySelectorAll('[data-gen-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.genCategory = btn.dataset.genCat;
        saveState();
        if (genMode === 'single') {
          nextGeneratedQuestion(state.genCategory);
        } else {
          genBatch = null;
          render();
        }
      });
    });

    if (genMode === 'single') {
      const autoChk = $('#genAutoNextChk');
      if (autoChk) {
        autoChk.addEventListener('change', (e) => {
          state.genAutoNext = e.target.checked;
          saveState();
          showToast(state.genAutoNext ? '已开启：答对后自动生成下一道全新题' : '已关闭自动切题');
        });
      }
      const topNext = $('#genTopNextBtn');
      if (topNext) topNext.addEventListener('click', () => nextGeneratedQuestion());
      bindQuestionCardEvents(root, genCurrentQ, { hideFeedback: false, context: 'generator' });
    } else if (!genBatch) {
      root.querySelectorAll('[data-gen-batch]').forEach((btn) => {
        btn.addEventListener('click', () => startGenBatch(Number(btn.dataset.genBatch)));
      });
    } else {
      root.querySelectorAll('[data-gb-goto]').forEach((btn) => {
        btn.addEventListener('click', () => {
          genBatch.index = Number(btn.dataset.gbGoto);
          render();
        });
      });
      const subBtn = $('#gbSubmitBtn');
      if (subBtn) {
        subBtn.addEventListener('click', () => {
          let ok = 0;
          genBatch.questions.forEach((item) => {
            const a = genBatch.answers[item.id] || {};
            const isRight = a.value === item.answer;
            genBatch.answers[item.id] = { value: a.value, correct: isRight, revealed: true };
            if (isRight) ok++;
          });
          genBatch.correctCount = ok;
          genBatch.submitted = true;
          showToast(`随机小测交卷完成：答对 ${ok} / ${genBatch.questions.length} 题！`);
          render();
        });
      }
      const restartBtn = $('#gbRestartBtn');
      if (restartBtn) restartBtn.addEventListener('click', () => startGenBatch(genBatch.questions.length));
      const exitBtn = $('#gbExitBtn');
      if (exitBtn) exitBtn.addEventListener('click', () => { genBatch = null; render(); });
      bindQuestionCardEvents(root, genBatch.questions[genBatch.index], {
        hideFeedback: !genBatch.submitted,
        context: 'generator_batch'
      });
    }
  }

  // ==================== VIEW 4.8: GUIDED CODING TEMPLATES ====================
  function matchClozeExpected(userVal, expectedList) {
    const norm = (s) => String(s || '').trim().replace(/\s+/g, ' ');
    const compact = (s) => norm(s).replace(/\s+/g, '');
    const uNorm = norm(userVal);
    if (!uNorm) return false;
    const uCompact = compact(userVal);
    return (expectedList || []).some((e) => uNorm === norm(e) || uCompact === compact(e));
  }

  function highlightMultilineCode(text) {
    return String(text || '').split('\n').map((ln) => highlightJavaLine(ln)).join('\n');
  }

  function renderTemplatesView(root) {
    const templates = DATA.codingTemplates || [];
    if (!templates.length) {
      root.innerHTML = '<div class="card">编程保底模板数据未加载。</div>';
      return;
    }

    const activeTpl = templates.find((t) => t.id === state.activeTemplate) || templates[0];
    const savedMap = (state.templateCloze && state.templateCloze[activeTpl.id]) || {};
    const isChecked = !!tplClozeChecked[activeTpl.id];
    const blankParts = activeTpl.clozeParts.filter((p) => p.blank !== undefined);
    const totalPts = blankParts.reduce((s, p) => s + (p.pts || 0), 0);

    let earnedPts = 0;
    const missedBlanks = [];
    if (isChecked) {
      blankParts.forEach((p) => {
        const val = savedMap[p.blank] || '';
        const ok = matchClozeExpected(val, p.expected);
        if (ok) earnedPts += p.pts || 0;
        else missedBlanks.push(p);
      });
    }

    const tabsHtml = templates.map((t) => {
      const passed = !!(state.templatePassed && state.templatePassed[t.id]);
      return `
        <button type="button" class="tpl-tab ${t.id === activeTpl.id ? 'active' : ''}" data-tpl-id="${t.id}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px;">
            <span class="chapter-code">${t.id}</span>
            <span class="badge ${passed ? 'badge-success' : 'badge-warning'}">${passed ? '✅ 已全绿通关' : escapeHtml(t.badge)}</span>
          </div>
          <div style="font-weight:750;font-size:14px;line-height:1.4;">${escapeHtml(t.title)}</div>
        </button>
      `;
    }).join('');

    const formulaHtml = activeTpl.formula.map((f) => `<li>${formatInline(f)}</li>`).join('');
    const scoringRows = activeTpl.scoringSteps.map((s) => `
      <tr>
        <td>${formatInline(s.item)}</td>
        <td style="text-align:right;font-weight:800;color:var(--success);white-space:nowrap;">+${s.pts} 分</td>
      </tr>
    `).join('');
    const scoringTotal = activeTpl.scoringSteps.reduce((acc, s) => acc + s.pts, 0);

    const clozeHtml = activeTpl.clozeParts.map((part) => {
      if (part.blank === undefined) {
        return highlightMultilineCode(part.text);
      }
      const val = savedMap[part.blank] || '';
      let cls = '';
      if (isChecked) {
        cls = matchClozeExpected(val, part.expected) ? 'ok' : 'err';
      }
      const chWidth = Math.max((part.width || 6) + 2, 6);
      return `<input type="text" class="cloze-input ${cls}" data-blank-idx="${part.blank}" value="${escapeHtml(val)}" style="width:${chWidth}ch;" placeholder="空${part.blank + 1}" autocomplete="off" spellcheck="false" title="提示：${escapeHtml(part.hint)}（+${part.pts}分）" />`;
    }).join('');

    let estimateHtml = '';
    if (isChecked) {
      const isFull = earnedPts === totalPts;
      estimateHtml = `
        <div class="score-estimate-bar ${isFull ? 'full' : 'partial'}">
          <div style="font-weight:800;font-size:15px;">
            ${isFull
              ? `🎉 全绿通关！本模板估分 ${earnedPts} / ${totalPts} 分，考场遇到同款稳稳拿分！`
              : `📊 当前步骤估分：${earnedPts} / ${totalPts} 分（已拿到 ${earnedPts} 分步骤分！补齐下面 ${missedBlanks.length} 处就能拿满）`}
          </div>
          ${missedBlanks.length ? `
            <ul class="cloze-hint-list">
              ${missedBlanks.map((p) => `<li><strong>空 ${p.blank + 1}（+${p.pts} 分）</strong>：${escapeHtml(p.hint)} → 参考填写：<code class="inline-code">${escapeHtml(p.expected[0])}</code></li>`).join('')}
            </ul>
          ` : ''}
        </div>
      `;
    }

    const revSteps = tplVarStep[activeTpl.id] || 0;
    const showVarCode = !!tplVarShowCode[activeTpl.id];
    const vSteps = activeTpl.variation.steps || [];
    const revealedHtml = vSteps.slice(0, revSteps).map((st) => `
      <div class="step-reveal-item">${formatInline(st)}</div>
    `).join('');

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">🧩 编程题零基础入门 · 保底拿分引导模板</h1>
          <p class="page-desc">不用从零手搓整段代码！背熟 4 套“4 行万能骨架”，每道编程题至少稳拿 5～15 分步骤分，把总分托上 75+。</p>
        </div>
      </div>

      <div class="keypoints-box" style="background:var(--warning-soft);border-color:rgba(217,119,6,0.3);">
        <div style="font-weight:800;font-size:14.5px;margin-bottom:4px;">🛟 阅卷老师是怎么给“步骤分”的？（哪怕没写完也能拿 5～15 分！）</div>
        <div style="font-size:13.5px;line-height:1.65;">
          Java 编程大题是<strong>按关键结构给分</strong>的：把题目给的<strong>方法头原样抄对（+3分）</strong> + 声明 <code>int sum = 0;</code> 和 <code>return sum;</code>（+5分）就已经 8 分到手！25 分 OOP 大题写出 <code>interface</code>、<code>abstract class ... implements ...</code>、<code>extends</code> 和 <code>super(...)</code> 骨架就能稳混 12～16 分！
        </div>
      </div>

      <div class="tpl-tabs">${tabsHtml}</div>

      <article class="card">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:14px;">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
              <span class="chapter-code">${activeTpl.id}</span>
              <span class="badge badge-warning">${escapeHtml(activeTpl.badge)}</span>
              <span style="font-size:12.5px;color:var(--text-muted);">对应真题：${formatInline(activeTpl.examMatch)}</span>
            </div>
            <h2 style="margin:0;font-size:19px;">${escapeHtml(activeTpl.title)}</h2>
          </div>
          <span class="badge badge-success" style="font-size:12.5px;padding:4px 10px;">🎯 ${escapeHtml(activeTpl.goalScore)}</span>
        </div>

        <div class="tpl-grid">
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:11px;padding:14px 16px;">
            <div style="font-weight:750;font-size:14.5px;margin-bottom:8px;">📖 保底拿分四步口诀</div>
            <ol class="tpl-formula-list">${formulaHtml}</ol>
          </div>
          <div class="data-table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>阅卷踩分拆解</th>
                  <th style="text-align:right;">分值（共 ${scoringTotal} 分）</th>
                </tr>
              </thead>
              <tbody>${scoringRows}</tbody>
            </table>
          </div>
        </div>

        <div style="margin-top:6px;">
          <div style="font-weight:750;font-size:15px;margin-bottom:4px;">⌨️ 交互式挖空演练（先记关键词，再亲手填一遍）</div>
          <div style="font-size:13px;color:var(--text-muted);">${formatInline(activeTpl.clozeIntro)}（提示：鼠标悬停输入框可看考点提示，按 Enter 跳下一空）</div>

          <div class="cloze-code-box">
            <pre class="cloze-pre"><code>${clozeHtml}</code></pre>
          </div>

          <div class="pill-group">
            <button type="button" class="btn btn-primary" id="checkClozeBtn">✅ 逐空核对并估分</button>
            <button type="button" class="btn" id="fillClozeRefBtn">💡 填入参考词（先看一遍）</button>
            <button type="button" class="btn btn-ghost" id="clearClozeBtn">🔄 清空重填（闭眼默写）</button>
          </div>

          ${estimateHtml}
        </div>

        <div class="variation-box">
          <div style="font-weight:750;font-size:14.5px;margin-bottom:8px;">${formatInline(activeTpl.variation.prompt)}</div>
          <div class="pill-group" style="margin-bottom:8px;">
            ${revSteps < vSteps.length
              ? `<button type="button" class="btn btn-sm btn-primary" id="revealVarStepBtn">🪜 展开第 ${revSteps + 1} 步引导提示（${revSteps}/${vSteps.length}）</button>`
              : `<span class="badge badge-success">✅ 全部 ${vSteps.length} 步引导已展开</span>`}
            <button type="button" class="btn btn-sm" id="toggleVarCodeBtn">${showVarCode ? '🙈 隐藏参考代码' : '👀 查看变式完整参考代码'}</button>
          </div>
          ${revealedHtml}
          ${showVarCode ? `<div style="margin-top:12px;">${renderCodeBlock(activeTpl.variation.code, '变式参考代码 · Java')}</div>` : ''}
        </div>
      </article>
    `;

    root.querySelectorAll('[data-tpl-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeTemplate = btn.dataset.tplId;
        saveState();
        render();
      });
    });

    const inputs = [...root.querySelectorAll('.cloze-input')];
    inputs.forEach((inp, idx) => {
      inp.addEventListener('input', () => {
        if (!state.templateCloze) state.templateCloze = {};
        if (!state.templateCloze[activeTpl.id]) state.templateCloze[activeTpl.id] = {};
        state.templateCloze[activeTpl.id][inp.dataset.blankIdx] = inp.value;
        inp.classList.remove('ok', 'err');
        saveState();
      });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (idx < inputs.length - 1) inputs[idx + 1].focus();
          else $('#checkClozeBtn').click();
        }
      });
    });

    $('#checkClozeBtn').addEventListener('click', () => {
      tplClozeChecked[activeTpl.id] = true;
      const curMap = (state.templateCloze && state.templateCloze[activeTpl.id]) || {};
      const allRight = blankParts.every((p) => matchClozeExpected(curMap[p.blank] || '', p.expected));
      if (allRight) {
        if (!state.templatePassed) state.templatePassed = {};
        state.templatePassed[activeTpl.id] = true;
        saveState();
        showToast(`🎉 ${activeTpl.id} 全绿通关！这一套保底模板拿下啦！`);
      } else {
        showToast('已完成估分，红框处看看提示再默写一遍～');
      }
      render();
    });

    $('#fillClozeRefBtn').addEventListener('click', () => {
      if (!state.templateCloze) state.templateCloze = {};
      const filled = {};
      blankParts.forEach((p) => { filled[p.blank] = p.expected[0]; });
      state.templateCloze[activeTpl.id] = filled;
      tplClozeChecked[activeTpl.id] = false;
      saveState();
      showToast('已填入参考词，看熟后点「清空重填」自己默一遍！');
      render();
    });

    $('#clearClozeBtn').addEventListener('click', () => {
      if (!state.templateCloze) state.templateCloze = {};
      state.templateCloze[activeTpl.id] = {};
      tplClozeChecked[activeTpl.id] = false;
      saveState();
      render();
      const firstInp = root.querySelector('.cloze-input');
      if (firstInp) firstInp.focus();
    });

    const stepBtn = $('#revealVarStepBtn');
    if (stepBtn) {
      stepBtn.addEventListener('click', () => {
        tplVarStep[activeTpl.id] = (tplVarStep[activeTpl.id] || 0) + 1;
        render();
      });
    }

    const codeBtn = $('#toggleVarCodeBtn');
    if (codeBtn) {
      codeBtn.addEventListener('click', () => {
        tplVarShowCode[activeTpl.id] = !tplVarShowCode[activeTpl.id];
        render();
      });
    }

    // Bind copy buttons inside reference code
    root.querySelectorAll('.code-copy-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const text = decodeURIComponent(btn.dataset.copy);
        if (navigator.clipboard) {
          navigator.clipboard.writeText(text).then(() => showToast('代码已复制到剪贴板'));
        } else {
          showToast('当前环境不支持自动复制，请手动选中复制');
        }
      });
    });
  }

  // ==================== VIEW 4.9: FINAL REVIEW DEEP STUDY GUIDE ====================
  function renderReviewGuideView(root) {
    const guide = DATA.reviewDeepGuide;
    if (!guide) {
      root.innerHTML = '<div class="card">期末专题深度精讲数据未加载。</div>';
      return;
    }

    let tabBody = '';
    if (reviewGuideTab === 'units') {
      const unitPills = [
        { id: 'all', label: '全部 5 个知识单元' },
        ...guide.unitGuides.map((u) => ({ id: u.id, label: u.unit }))
      ];
      const shown = guide.unitGuides.filter((u) => reviewGuideUnit === 'all' || u.id === reviewGuideUnit);
      tabBody = `
        <div class="quiz-toolbar">
          <div class="pill-group">
            ${unitPills.map((p) => `<button type="button" class="filter-pill ${reviewGuideUnit === p.id ? 'active' : ''}" data-rg-unit="${p.id}">${escapeHtml(p.label)}</button>`).join('')}
          </div>
        </div>
        ${shown.map((u) => `
          <section class="deep-unit-card">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
              <div>
                <span class="chapter-code">${u.id}</span>
                <strong style="font-size:17px;margin-left:6px;">${escapeHtml(u.unit)} · ${escapeHtml(u.title)}</strong>
              </div>
              <span class="badge badge-danger">${escapeHtml(u.weight)}</span>
            </div>
            ${u.sections.map((sec) => `
              <div class="deep-sec">
                <div class="deep-sec-title">${escapeHtml(sec.heading)}</div>
                <ul>
                  ${sec.points.map((pt) => `<li>${formatInline(pt)}</li>`).join('')}
                </ul>
              </div>
            `).join('')}
          </section>
        `).join('')}
      `;
    } else if (reviewGuideTab === 'comparisons') {
      tabBody = guide.comparisons.map((cmp) => `
        <section class="card">
          <h2 style="margin:0 0 12px;font-size:16.5px;">${escapeHtml(cmp.title)}</h2>
          <div class="data-table-wrap">
            <table class="data-table">
              <thead>
                <tr>${cmp.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
              </thead>
              <tbody>
                ${cmp.rows.map((r) => `<tr>${r.map((cell, ci) => `<td>${ci === 0 ? `<strong>${formatInline(cell)}</strong>` : formatInline(cell)}</td>`).join('')}</tr>`).join('')}
              </tbody>
            </table>
          </div>
        </section>
      `).join('');
    } else {
      tabBody = `
        <div class="playbook-grid">
          ${guide.examPlaybooks.map((pb) => `
            <article class="card" style="margin-bottom:0;">
              <div style="margin-bottom:8px;"><span class="badge badge-primary">${escapeHtml(pb.badge)}</span></div>
              <h3 style="margin:0 0 10px;font-size:16px;">${escapeHtml(pb.title)}</h3>
              <ul style="margin:0;padding-left:18px;font-size:13.5px;line-height:1.75;">
                ${pb.tips.map((tip) => `<li style="margin-bottom:6px;">${formatInline(tip)}</li>`).join('')}
              </ul>
            </article>
          `).join('')}
        </div>
      `;
    }

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">${escapeHtml(guide.title)}</h1>
          <p class="page-desc">${escapeHtml(guide.subtitle)}</p>
        </div>
        <div class="pill-group">
          <button type="button" class="btn btn-primary" id="rgGoRevBtn">🎯 去刷 REV 综合压轴题 →</button>
          <button type="button" class="btn" id="rgGoPastBtn">🔥 往年真题演练</button>
        </div>
      </div>

      <div class="pill-group" style="margin-bottom:16px;">
        <button type="button" class="btn ${reviewGuideTab === 'units' ? 'btn-primary' : ''}" data-rg-tab="units">🧭 五大单元深度精讲</button>
        <button type="button" class="btn ${reviewGuideTab === 'comparisons' ? 'btn-primary' : ''}" data-rg-tab="comparisons">⚖️ 易混知识点红黑对照表 (${guide.comparisons.length}张)</button>
        <button type="button" class="btn ${reviewGuideTab === 'playbooks' ? 'btn-primary' : ''}" data-rg-tab="playbooks">🏆 四大题型考场实战攻略</button>
      </div>

      ${tabBody}
    `;

    root.querySelectorAll('[data-rg-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        reviewGuideTab = btn.dataset.rgTab;
        render();
      });
    });
    root.querySelectorAll('[data-rg-unit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        reviewGuideUnit = btn.dataset.rgUnit;
        render();
      });
    });
    $('#rgGoRevBtn').addEventListener('click', () => openChapter('REV'));
    $('#rgGoPastBtn').addEventListener('click', () => openChapter('PAST'));
  }

  // ==================== VIEW 5: CHEAT SHEET ====================
  function renderCheatSheetView(root) {
    const kw = cheatSearch.trim().toLowerCase();
    const list = DATA.cheatSheet.filter((c) =>
      !kw ||
      c.tag.toLowerCase().includes(kw) ||
      c.title.toLowerCase().includes(kw) ||
      c.rule.toLowerCase().includes(kw)
    );

    const cardsHtml = list.map((c) => `
      <div class="cheat-card">
        <div class="cheat-card-head">
          <span class="chapter-code">${c.tag}</span>
          <span class="cheat-title">${escapeHtml(c.title)}</span>
        </div>
        <p class="cheat-rule">${formatInline(c.rule)}</p>
      </div>
    `).join('');

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">⚡ 考前 5 分钟高频速查卡</h1>
          <p class="page-desc">浓缩 12 讲与 review-a 全部易错雷区，支持关键词秒查。</p>
        </div>
        <input type="search" id="cheatSearchInput" class="search-input"
          placeholder="搜索关键词（如：n++、多态、JDBC、Socket...）"
          value="${escapeHtml(cheatSearch)}" />
      </div>
      <div class="cheat-grid">${cardsHtml || '<div class="card">没有匹配的速查项</div>'}</div>
    `;

    const input = $('#cheatSearchInput');
    input.addEventListener('input', () => {
      cheatSearch = input.value;
      renderCheatSheetView(root);
      const nextInput = $('#cheatSearchInput');
      nextInput.focus();
      nextInput.setSelectionRange(cheatSearch.length, cheatSearch.length);
    });
  }

  // ==================== GLOBAL EVENTS ====================
  function bindGlobalEvents() {
    document.querySelectorAll('.nav-item[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeView = btn.dataset.view;
        wrongDrillActive = false;
        saveState();
        render();
        closeMobileSidebar();
      });
    });

    const pastQuick = document.querySelector('.nav-item[data-jump-past]');
    if (pastQuick) {
      pastQuick.addEventListener('click', () => {
        openChapter('PAST');
        closeMobileSidebar();
      });
    }

    const toggleTheme = () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      saveState();
    };
    $('#themeToggleBtn').addEventListener('click', toggleTheme);
    $('#mobileThemeBtn').addEventListener('click', toggleTheme);

    $('#menuToggleBtn').addEventListener('click', () => {
      $('#sidebar').classList.toggle('open');
      $('#sidebarOverlay').classList.toggle('open');
    });
    $('#sidebarOverlay').addEventListener('click', closeMobileSidebar);

    // Export / Import / Reset
    $('#exportBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `java-review-progress-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('学习进度已导出为 JSON 备份');
    });

    $('#importBtn').addEventListener('click', () => $('#importFileInput').click());
    $('#importFileInput').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          state = Object.assign(cloneDefault(), parsed);
          saveState();
          applyTheme();
          render();
          showToast('已成功恢复学习进度！');
        } catch {
          showToast('文件格式不正确，恢复失败');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    $('#resetAllBtn').addEventListener('click', () => {
      if (!confirm('确定要清空所有刷题进度、复习计划勾选与错题本吗？')) return;
      clearInterval(mockTimerId);
      mockSession = null;
      state = cloneDefault();
      testSessionSubmitted = {};
      saveState();
      applyTheme();
      render();
      showToast('已清空所有学习进度');
    });

    // Keyboard shortcuts when not typing in textarea/input
    document.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      const inQuiz = state.activeView === 'chapter'
        || state.activeView === 'objective'
        || state.activeView === 'generator'
        || (state.activeView === 'wrong' && wrongDrillActive)
        || (state.activeView === 'mock' && mockSession);
      if (!inQuiz) return;

      if (e.key === 'ArrowLeft') {
        const prev = $('#prevQBtn');
        if (prev && !prev.disabled) prev.click();
      } else if (e.key === 'ArrowRight') {
        const genNext = $('#genNextOneBtn');
        const next = $('#nextQBtn');
        if (genNext) genNext.click();
        else if (next && !next.disabled) next.click();
      } else if (e.key === 'Enter' && state.activeView === 'generator' && genMode === 'single') {
        const genNext = $('#genNextOneBtn');
        if (genNext) genNext.click();
      } else if (/^[1-4]$/.test(e.key)) {
        const opt = document.querySelector(`.option-btn[data-visual-idx="${Number(e.key) - 1}"]`);
        if (opt && !opt.disabled) opt.click();
      }
    });
  }

  // Init
  applyTheme();
  bindGlobalEvents();
  render();
})();
