(function () {
  const DATA = window.JAVA_REVIEW_DATA;
  const STORAGE_KEY = 'java_review_ncut_2026_v1';

  const DEFAULT_STATE = {
    theme: 'light',
    activeView: 'plan', // 'plan' | 'chapter' | 'wrong' | 'mock' | 'cheatsheet'
    activeDay: 'day1',
    activeChapter: 'L01',
    quizMode: 'practice', // 'practice' | 'test'
    filter: 'all',
    objFilter: 'all',
    objAutoNext: false,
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
    return escaped.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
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

  // ==================== VIEW ROUTER ====================
  function render() {
    renderSidebar();
    const main = $('#mainContent');
    if (state.activeView === 'plan') {
      renderPlanView(main);
    } else if (state.activeView === 'objective') {
      renderObjectiveView(main);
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

    root.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">📅 Java 程序设计 · 3 天同步复习计划（真题强化版）</h1>
          <p class="page-desc">对齐 12 讲正课 + review-a + 北工大往年真题（共 14 章、${DATA.questions.length} 题），勾选进度自动保存。</p>
        </div>
        <div class="pill-group">
          <button class="btn btn-success" id="quickObjBtn">🛡️ 客观题抢分专场</button>
          <button class="btn" id="quickOpenPastBtn">🔥 往年真题演练</button>
          <button class="btn btn-primary" id="quickStartMockBtn">🎯 100分全真模拟卷</button>
        </div>
      </div>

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
    const quickPast = $('#quickOpenPastBtn');
    if (quickPast) {
      quickPast.addEventListener('click', () => openChapter('PAST'));
    }
    const quickObj = $('#quickObjBtn');
    if (quickObj) {
      quickObj.addEventListener('click', () => {
        state.activeView = 'objective';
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
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;cursor:pointer;padding:4px 8px;border-radius:8px;background:var(--surface);border:1px solid var(--border);">
            <input type="checkbox" id="objAutoNextChk" ${state.objAutoNext ? 'checked' : ''} style="accent-color:var(--primary);" />
            <span>答对自动下一题</span>
          </label>
          <button class="btn btn-sm" id="objShuffleBtn">${objShuffledIds ? '↩ 恢复章节顺序' : '🎲 随机乱序刷题'}</button>
        </div>
      </div>

      ${list.length ? `<div class="q-nav-grid" style="max-height:126px;overflow-y:auto;padding:4px 2px;">${dotsHtml}</div>` : ''}

      ${cardHtml}
    `;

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
        <button class="btn btn-primary" id="bpGoPastBtn">🔥 进入往年真题演练（28题）</button>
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
      </div>

      <div class="quiz-toolbar">
        <div class="pill-group">
          ${filters.map((f) => `<button class="filter-pill ${state.filter === f.id ? 'active' : ''}" data-set-filter="${f.id}">${f.label}</button>`).join('')}
        </div>
        <span style="font-size:12px;color:var(--text-soft);">快捷键：1-4 选答案 · ← / → 切题</span>
      </div>

      ${currentList.length ? `<div class="q-nav-grid">${navDotsHtml}</div>` : ''}

      ${bodyHtml}
    `;

    $('#toggleKeyPoints').addEventListener('click', () => {
      state.showKeyPoints = !state.showKeyPoints;
      saveState();
      render();
    });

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
    const ans = opts.context === 'mock'
      ? (mockSession.answers[q.id] || {})
      : (state.answers[q.id] || {});
    const revealed = !opts.hideFeedback && !!ans.revealed;
    const inWrong = !!state.wrongBook[q.id];
    const letters = ['A', 'B', 'C', 'D'];

    let interactionHtml = '';

    if (q.type === 'single' || q.type === 'judge') {
      interactionHtml = `<div class="options-list">` + q.options.map((opt, idx) => {
        let cls = '';
        if (revealed) {
          if (idx === q.answer) cls = 'is-correct';
          else if (ans.value === idx) cls = 'is-wrong';
        } else if (ans.value === idx) {
          cls = 'selected';
        }
        const disabled = revealed && opts.context !== 'mock' ? 'disabled' : (opts.context === 'mock' && mockSession.submitted ? 'disabled' : '');
        return `
          <button type="button" class="option-btn ${cls}" data-opt="${idx}" ${disabled}>
            <span class="option-letter">${letters[idx]}</span>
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
            placeholder="${escapeHtml(q.placeholder || '输入填空答案')}"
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
            placeholder="${escapeHtml(q.placeholder || '输入预期输出（多行可用换行或 / 分隔）')}"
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
      interactionHtml = `
        <div class="output-box">
          <label style="display:block;font-size:13px;font-weight:700;margin-bottom:6px;">✍ 手写代码草稿区（支持 Tab 缩进）：</label>
          <textarea class="code-editor" id="designCodeInput" spellcheck="false" ${disabled ? 'disabled' : ''}>${escapeHtml(userCode)}</textarea>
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
        extra += `<div style="margin-bottom:6px;"><strong>正确答案：</strong>${letters[q.answer]}. ${formatInline(q.options[q.answer])}</div>`;
      }
      feedbackHtml = `
        <div class="feedback-panel ${isOk ? 'correct' : 'wrong'}">
          <div class="feedback-title">${isOk ? '✅ 回答正确 / 已掌握！' : '❌ 尚未完全掌握（已自动收录到错题本）'}</div>
          ${extra}
          <div style="margin-top:8px;"><strong>考点解析：</strong>${formatInline(q.explanation)}</div>
        </div>
      `;
    }

    return `
      <article class="card question-card">
        <div class="q-meta">
          <div class="q-tags">
            <span class="q-id">${q.id}</span>
            <span class="badge badge-primary">${typeLabel(q.type)}</span>
            <span class="badge badge-warning">${difficultyStars(q.difficulty)}</span>
            <span class="q-source">来源：${escapeHtml(q.source)}</span>
          </div>
          <div class="pill-group">
            <button type="button" class="btn btn-sm ${inWrong ? 'btn-danger-outline' : 'btn-ghost'}" id="toggleWrongBtn">
              ${inWrong ? '📕 已在错题本' : '☆ 加入错题本'}
            </button>
          </div>
        </div>

        <div class="q-prompt">${formatInline(q.prompt)}</div>

        ${q.code ? renderCodeBlock(q.code, 'Java 代码片段') : ''}

        ${interactionHtml}

        ${feedbackHtml}

        <div class="q-footer">
          <button type="button" class="btn" id="prevQBtn" ${opts.index === 0 ? 'disabled' : ''}>← 上一题</button>
          <span style="font-size:13px;color:var(--text-muted);font-family:var(--font-mono);">${opts.index + 1} / ${opts.total}</span>
          <button type="button" class="btn btn-primary" id="nextQBtn" ${opts.index >= opts.total - 1 ? 'disabled' : ''}>下一题 →</button>
        </div>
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

    const ansStore = opts.context === 'mock' ? mockSession.answers : state.answers;

    // Single / Judge options
    root.querySelectorAll('.option-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.opt);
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

    // Design code editor
    const codeEditor = $('#designCodeInput');
    if (codeEditor) {
      codeEditor.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
          e.preventDefault();
          const s = codeEditor.selectionStart;
          const end = codeEditor.selectionEnd;
          codeEditor.value = codeEditor.value.slice(0, s) + '    ' + codeEditor.value.slice(end);
          codeEditor.selectionStart = codeEditor.selectionEnd = s + 4;
          ansStore[q.id] = Object.assign({}, ansStore[q.id], { userCode: codeEditor.value });
        }
      });
      codeEditor.addEventListener('input', () => {
        ansStore[q.id] = Object.assign({}, ansStore[q.id], { userCode: codeEditor.value });
        if (opts.context !== 'mock') saveState();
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

    // Navigation
    const prevBtn = $('#prevQBtn');
    const nextBtn = $('#nextQBtn');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (opts.context === 'mock') {
          if (mockSession.index > 0) { mockSession.index--; render(); }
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
          <p style="font-size:13.5px;color:var(--text-muted);margin:0 0 16px;">
            提示：做简答和设计题时请先独立作答，再点击「展开踩分点自查」如实勾选自评，最后点击「交卷判分」。
          </p>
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
      if (state.activeView !== 'chapter' && state.activeView !== 'objective' && !(state.activeView === 'wrong' && wrongDrillActive) && !(state.activeView === 'mock' && mockSession)) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        const prev = $('#prevQBtn');
        if (prev && !prev.disabled) prev.click();
      } else if (e.key === 'ArrowRight') {
        const next = $('#nextQBtn');
        if (next && !next.disabled) next.click();
      } else if (/^[1-4]$/.test(e.key)) {
        const opt = document.querySelector(`.option-btn[data-opt="${Number(e.key) - 1}"]`);
        if (opt && !opt.disabled) opt.click();
      }
    });
  }

  // Init
  applyTheme();
  bindGlobalEvents();
  render();
})();
