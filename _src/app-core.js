/* ============================================================
   核心层：工具、状态、路由外壳、弹窗、插画占位、徽章与卡片绘制
   ============================================================ */

/* ---------- 基础工具 ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}
function pad2(n) { return String(n).padStart(2, '0'); }
function fmtDateTime(ts) {
  const d = new Date(ts || Date.now());
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
function fmtDateOnly(ts) {
  const d = new Date(ts || Date.now());
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
function fmtTime(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return h > 0 ? `${pad2(h)}:${pad2(m)}:${pad2(sec)}` : `${pad2(m)}:${pad2(sec)}`;
}
function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function sameArray(a, b) { return a.length === b.length && a.every((v, i) => v === b[i]); }
function prefersReducedMotion() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* 滚动到页面指定位置：临时关闭 CSS 的平滑滚动，避免路由切换时出现“滚不到顶”的现象 */
function scrollWindowTo(top) {
  const root = document.documentElement;
  const prev = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  const y = Math.max(0, top);
  try {
    window.scrollTo({ top: y, left: 0, behavior: 'instant' });
  } catch (err) {
    window.scrollTo(y, 0);
  }
  root.scrollTop = y;
  if (document.body) document.body.scrollTop = y;
  root.style.scrollBehavior = prev;
}
function isMobileViewport() { return window.innerWidth < 720; }

/* ---------- 图标（内联 SVG，无外部依赖） ---------- */
const ICON_PATHS = {
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10.5V20h13v-9.5"/><path d="M9.5 20v-6h5v6"/>',
  scroll: '<path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 0 2 2H8a2 2 0 0 1-2-2V4Z"/><path d="M6 4a2 2 0 0 0-2 2v2h2"/><path d="M9 9h7M9 13h7"/>',
  puzzle: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><path d="M16.5 14v5M14 16.5h5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
  archive: '<path d="M4 7h16v13H4z"/><path d="M3 4h18v3H3z"/><path d="M9 11h6M9 15h4"/>',
  play: '<path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="7" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="13.5" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none"/>',
  volume: '<path d="M5 10v4h3l4 3V7l-4 3H5Z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 6.7a7.5 7.5 0 0 1 0 10.6"/>',
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  chevronLeft: '<path d="m14.5 5-7 7 7 7"/>',
  chevronRight: '<path d="m9.5 5 7 7-7 7"/>',
  arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  arrowUp: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15" r="1.2" fill="currentColor" stroke="none"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16 9.8"/>',
  star: '<path d="m12 3 2.7 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17.3l-5.5 2.9 1.1-6.2L3 9.6l6.3-.9L12 3Z" fill="currentColor" stroke="none"/>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="9" r="2.5"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z"/><path d="M4 5.5V21.5M8 7h8M8 11h6"/>',
  download: '<path d="M12 4v11M7.5 11.5 12 16l4.5-4.5M5 20h14"/>',
  edit: '<path d="M4 20h4l11-11-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r="1" fill="currentColor" stroke="none"/>',
  spark: '<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"/><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z"/>',
  flag: '<path d="M5 21V4M5 5h11l-2 4 2 4H5"/>',
  map: '<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2V6Z"/><path d="M9 4v14M15 6v14"/>',
  graph: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="8" r="2.5"/><circle cx="10" cy="18" r="2.5"/><path d="m8.2 7 7.4.7M7.2 8.2l1.8 7.4M16.5 10.2l-4.8 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  undo: '<path d="M9 7 4 12l5 5"/><path d="M4 12h9a6 6 0 0 1 6 6v1"/>',
  eye: '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.8"/>',
  lightbulb: '<path d="M9 18h6M10 21h4"/><path d="M8.2 14.5a6.5 6.5 0 1 1 7.6 0c-.7.5-1.1 1.3-1.3 2.5h-5c-.2-1.2-.6-2-1.3-2.5Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18Z"/>',
  link: '<path d="M10 13.5a4 4 0 0 0 5.7 0l2.8-2.8a4 4 0 0 0-5.7-5.7l-1.4 1.4"/><path d="M14 10.5a4 4 0 0 0-5.7 0l-2.8 2.8a4 4 0 0 0 5.7 5.7l1.4-1.4"/>',
  fileText: '<path d="M6 3h8l4 4v14H6V3Z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  printer: '<path d="M7 9V4h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="7" rx="1"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.8-4M4 5v4h4M4 13a8 8 0 0 0 14.8 4M20 19v-4h-4"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-2.8 5 2.8-1.5-7"/>',
  pen: '<path d="m4 20 4.5-1 10-10-3.5-3.5-10 10L4 20Z"/><path d="m13.5 7 3.5 3.5"/>',
  save: '<path d="M5 3h11l3 3v15H5V3Z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M10 6H5v13h13v-5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1" fill="currentColor" stroke="none"/>'
};
function icon(name, cls = '') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ''}</svg>`;
}

/* ---------- 数据访问 ---------- */
function getStation(id) { return STATIONS.find(s => s.id === id) || null; }
function getPuzzle(id) { return PUZZLES.find(p => p.id === id) || null; }
function getStationIndex(id) { return STATIONS.findIndex(s => s.id === id); }
function getNextStation(id) {
  const idx = getStationIndex(id);
  return idx >= 0 && idx < STATIONS.length - 1 ? STATIONS[idx + 1] : null;
}
function getPuzzleByStation(stationId) { return PUZZLES.find(p => p.stationId === stationId) || null; }
function getTask(station, taskId) { return station ? station.tasks.find(t => t.id === taskId) || null : null; }
function stationLabel(station) { return `驿站 ${pad2(station.num)} · ${station.title}`; }
function isGeneralStation(id) { return id === 'general'; }
function getGroupLabel(id) {
  if (id === 'general') return '通识研学';
  const s = getStation(id);
  return s ? stationLabel(s) : '未分组';
}
function getGroupOrder() { return [...STATIONS.map(s => s.id), 'general']; }
function isStationUnlocked(id) {
  const idx = getStationIndex(id);
  if (idx < 0) return false;
  if (state.unlockedAll) return true;
  if (idx === 0) return true;
  return !!state.stations[STATIONS[idx - 1].id]?.completed;
}
function isStationComplete(id) { return !!state.stations[id]?.completed; }
function isPuzzleUnlocked(id) {
  if (state.unlockedAll) return true;
  const sid = PUZZLE_STATION_MAP[id];
  return !!sid && isStationComplete(sid);
}

/* ---------- 通关码：一次性解锁全部驿站与拼图 ---------- */
const UNLOCK_CODES = ['JDS-2026', 'JDS2026', '近代史2026'];
function normalizeUnlockCode(value) {
  return String(value || '').replace(/[\s\-_·。.、]/g, '').toUpperCase();
}
function isValidUnlockCode(value) {
  const code = normalizeUnlockCode(value);
  if (!code) return false;
  return UNLOCK_CODES.some(c => normalizeUnlockCode(c) === code);
}
function submitUnlockCode() {
  const input = document.querySelector('[data-unlock-code-input]');
  const raw = input ? input.value : '';
  if (!String(raw || '').trim()) { showToast('请先输入通关码', 'info', 2000); return; }
  if (!isValidUnlockCode(raw)) {
    if (input) { input.value = ''; input.focus(); }
    showToast('通关码不正确，请检查后重试', 'error', 2400);
    return;
  }
  state.unlockedAll = true;
  state.unlockCodeAt = new Date().toISOString();
  saveState();
  renderRoute({});
  showToast('通关码已验证，全部驿站与拼图已解锁', 'success', 2800);
}
function relockAllContent() {
  state.unlockedAll = false;
  state.unlockCodeAt = null;
  saveState();
  renderRoute({});
  showToast('已恢复按顺序解锁', 'info', 2200);
}
function isTaskInReview(stationId, taskId) {
  return state.reviews.some(r => r.stationId === stationId && r.taskId === taskId);
}
function getNoteByTask(stationId, taskId) {
  return state.notes.find(n => n.stationId === stationId && n.taskId === taskId && n.kind === 'open') || null;
}
function getContinueStation() {
  const firstOpen = STATIONS.find(s => isStationUnlocked(s.id) && !isStationComplete(s.id));
  if (firstOpen) return firstOpen;
  return STATIONS[STATIONS.length - 1];
}

/* ---------- 本地状态（localStorage） ---------- */
const STORAGE_KEY = 'shigang_immersive_study_v1';

function buildDefaultState() {
  const stationState = {};
  STATIONS.forEach(s => {
    stationState[s.id] = { completed: false, narrated: false, viewedCards: [], tasks: {}, completedAt: null };
  });
  return {
    version: 1,
    stations: stationState,
    reviews: [],
    notes: [],
    badges: {},
    puzzles: {},
    cards: {},
    unlockedAll: false,
    unlockCodeAt: null,
    graphPositions: {},
    matchSolved: [],
    ui: { reviewStation: 'all', reviewOnlyOpen: false, notesFavOnly: false, matchMode: 'answer' }
  };
}
function loadState() {
  const base = buildDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw);
    const merged = { ...base, ...saved };
    merged.stations = {};
    STATIONS.forEach(s => {
      const old = saved.stations && saved.stations[s.id] ? saved.stations[s.id] : {};
      merged.stations[s.id] = {
        completed: !!old.completed,
        narrated: !!old.narrated,
        viewedCards: Array.isArray(old.viewedCards) ? old.viewedCards.filter(n => Number.isInteger(n)) : [],
        tasks: old.tasks && typeof old.tasks === 'object' ? old.tasks : {},
        completedAt: old.completedAt || null
      };
    });
    merged.reviews = Array.isArray(saved.reviews) ? saved.reviews : [];
    merged.notes = Array.isArray(saved.notes) ? saved.notes : [];
    merged.badges = saved.badges && typeof saved.badges === 'object' ? saved.badges : {};
    merged.puzzles = saved.puzzles && typeof saved.puzzles === 'object' ? saved.puzzles : {};
    merged.cards = saved.cards && typeof saved.cards === 'object' ? saved.cards : {};
    merged.graphPositions = saved.graphPositions && typeof saved.graphPositions === 'object' ? saved.graphPositions : {};
    merged.matchSolved = Array.isArray(saved.matchSolved) ? saved.matchSolved.filter(n => Number.isInteger(n)) : [];
    merged.ui = { ...base.ui, ...(saved.ui && typeof saved.ui === 'object' ? saved.ui : {}) };
    return merged;
  } catch (err) {
    return base;
  }
}
let state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    /* 隐私模式或存储已满时仍可在当前会话使用，不阻塞学习流程 */
  }
}

/* 重置全部研学进度：清空本地数据，回到初始状态（保留登录状态） */
function resetAllProgress() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {}
  state = buildDefaultState();
  drafts = { categorize: {}, causal: {}, order: {} };
  puzzleSessions = {};
  matchState.selected = null;
  matchState.wrong = null;
  if (typeof closeModal === 'function') closeModal(true);
  saveState();
  /* 重置后直接回到首页，从第 1 站开始 */
  if (location.hash !== '#/' && location.hash !== '') {
    location.hash = '#/';
  } else {
    renderRoute({});
  }
  showToast('已清除全部研学进度，回到初始状态', 'success', 2600);
}

/* 重置前的二次确认：列出会被清除的具体内容 */
function confirmResetAllProgress() {
  const doneStations = STATIONS.filter(s => isStationComplete(s.id)).length;
  const donePuzzles = PUZZLES.filter(p => state.puzzles && state.puzzles[p.id] && state.puzzles[p.id].completed).length;
  const badges = Object.keys(state.badges || {}).length;
  const cards = Object.keys(state.cards || {}).length;
  openModal({
    title: '重置全部研学进度？',
    sub: '此操作不可撤销',
    size: 'narrow',
    body: `
      <div class="source-trace-box">
        <h5>将被清除</h5>
        <ul>
          <li>驿站进度与已阅史料（已完成 ${doneStations}/10 站）</li>
          <li>研学笔记 ${state.notes.length} 条、思辨回顾 ${state.reviews.length} 条</li>
          <li>徽章 ${badges} 枚、拼图 ${donePuzzles}/9 套、收藏卡 ${cards} 张</li>
          <li>连一连记录、因果图谱布局等本地数据</li>
        </ul>
      </div>
      <p class="small-note">建议先到“我的研学笔记”导出《个人近现代史研学手册》，再重置。登录状态会保留，不会被清除。</p>`,
    footer: `<button type="button" class="btn btn-ghost btn-sm" data-close-modal>先不重置</button>
      <button type="button" class="btn btn-primary btn-sm" id="resetAllConfirmBtn">${icon('trash')} 确认重置</button>`,
    onMount(panel) {
      panel.querySelector('#resetAllConfirmBtn').addEventListener('click', () => resetAllProgress());
    }
  });
}

/* ---------- 视图生命周期资源 ---------- */
let viewIntervals = [];
let viewObservers = [];
let viewCleanups = [];
let speechToken = 0;
let narrationState = { stationId: null, playing: false };
let currentStationId = null;
let currentPuzzleId = null;
let pendingScrollTarget = null;
let celebrateTimer = null;
let drafts = { categorize: {}, causal: {}, order: {} };
let puzzleSessions = {};

function cleanupView() {
  viewIntervals.forEach(id => clearInterval(id));
  viewIntervals = [];
  viewObservers.forEach(obs => { try { obs.disconnect(); } catch (err) {} });
  viewObservers = [];
  viewCleanups.forEach(fn => { try { fn(); } catch (err) {} });
  viewCleanups = [];
  speechToken++;
  narrationState = { stationId: null, playing: false };
  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch (err) {}
  }
  if (celebrateTimer) { clearTimeout(celebrateTimer); celebrateTimer = null; }
  const veil = document.querySelector('.particle-veil');
  if (veil) veil.remove();
  currentStationId = null;
  currentPuzzleId = null;
}

/* ---------- 提示条 / 弹窗 ---------- */
function showToast(text, type = '', duration = 2600) {
  const root = $('#toastRoot');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `${icon(type === 'success' ? 'checkCircle' : type === 'warn' ? 'info' : 'spark')}<span>${esc(text)}</span>`;
  root.appendChild(el);
  setTimeout(() => {
    el.classList.add('is-out');
    setTimeout(() => el.remove(), 280);
  }, duration);
}

let activeModalOnClose = null;
function openModal({ title = '', sub = '', body = '', footer = '', size = '', onMount = null, onClose = null }) {
  closeModal(true);
  const root = $('#modalRoot');
  root.innerHTML = `
    <div class="modal-backdrop" data-modal-backdrop>
      <section class="modal-panel ${size}" role="dialog" aria-modal="true" aria-label="${esc(title || '弹窗')}">
        <div class="modal-head">
          <div>
            <h2 class="modal-title">${esc(title)}</h2>
            ${sub ? `<p class="modal-sub">${esc(sub)}</p>` : ''}
          </div>
          <button type="button" class="modal-close" data-close-modal aria-label="关闭弹窗">${icon('close')}</button>
        </div>
        <div class="modal-body">${body}</div>
        <div class="modal-foot">${footer}</div>
      </section>
    </div>`;
  document.body.classList.add('modal-open');
  activeModalOnClose = onClose;
  if (onMount) onMount(root.querySelector('.modal-panel'));
}
function closeModal(silent = false) {
  const root = $('#modalRoot');
  if (!root || !root.innerHTML) { document.body.classList.remove('modal-open'); return; }
  root.innerHTML = '';
  document.body.classList.remove('modal-open');
  const cb = activeModalOnClose;
  activeModalOnClose = null;
  if (!silent && typeof cb === 'function') cb();
}
function showConfirm({ title, message, confirmText = '确认', danger = false, onConfirm }) {
  openModal({
    title,
    body: `<p>${message}</p>`,
    footer: `<button type="button" class="btn btn-ghost btn-sm" data-close-modal>再想想</button><button type="button" class="btn ${danger ? 'btn-primary' : 'btn-gold'} btn-sm" id="confirmModalBtn">${esc(confirmText)}</button>`,
    size: 'narrow',
    onMount(panel) {
      panel.querySelector('#confirmModalBtn').addEventListener('click', () => {
        closeModal(true);
        if (typeof onConfirm === 'function') onConfirm();
      });
    }
  });
}

/* ---------- 图片占位：代码生成国风示意图 ---------- */
function escapeXml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[m]));
}
const artDataCache = new Map();

/* 颜色混合：用于让同一驿站的不同章节插图呈现不同色调 */
function mixHex(hexA, hexB, t) {
  const parse = (h) => {
    const s = String(h || '#000000').replace('#', '');
    const full = s.length === 3 ? s.split('').map(c => c + c).join('') : s;
    return [parseInt(full.slice(0, 2), 16) || 0, parseInt(full.slice(2, 4), 16) || 0, parseInt(full.slice(4, 6), 16) || 0];
  };
  const a = parse(hexA), b = parse(hexB);
  const k = Math.max(0, Math.min(1, t));
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * k));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}

function buildArtSvg(theme, title, year, numLabel = '', variant = 0) {
  const bg1 = theme.bg1 || '#6a0715';
  const bg2 = theme.bg2 || '#c8102e';
  const accent = theme.accent || '#f0d98a';
  const motif = theme.motif || 'waves';
  /* title 传空串时表示“纯插图”（首页/章节整屏底图），不烧录任何文字 */
  const hasTitle = String(title || '').trim().length > 0;
  const t = hasTitle ? String(title) : '';
  const y = String(year || '');
  const titleSize = t.length > 8 ? 36 : t.length > 6 ? 40 : 46;
  let motifSvg = '';

  if (motif === 'waves') {
    motifSvg = `<path d="M0 468 C90 428 170 506 265 466 C360 426 440 506 540 466 C590 446 620 454 640 462 L640 640 L0 640Z" fill="${accent}" opacity=".16"/><path d="M0 512 C100 478 180 548 290 506 C390 468 470 544 570 508 C600 496 626 500 640 506 L640 640 L0 640Z" fill="${accent}" opacity=".11"/><path d="M0 560 C120 526 210 590 330 552 C440 518 530 582 640 550 L640 640 L0 640Z" fill="#000" opacity=".12"/>`;
  } else if (motif === 'gear') {
    const teeth = Array.from({ length: 12 }, (_, i) => `<rect x="-7" y="-108" width="14" height="24" rx="3" fill="${accent}" transform="rotate(${i * 30})"/>`).join('');
    motifSvg = `<g transform="translate(486 372)" opacity=".26"><circle r="84" fill="none" stroke="${accent}" stroke-width="10"/>${teeth}<circle r="30" fill="none" stroke="${accent}" stroke-width="7"/></g><path d="M0 540 C140 500 260 570 400 530 C500 502 580 526 640 514 L640 640 L0 640Z" fill="${accent}" opacity=".12"/>`;
  } else if (motif === 'sun') {
    const rays = Array.from({ length: 16 }, (_, i) => `<line x1="0" y1="-110" x2="0" y2="-160" stroke="${accent}" stroke-width="4" stroke-linecap="round" transform="rotate(${i * 22.5})"/>`).join('');
    motifSvg = `<g transform="translate(470 330)" opacity=".27"><circle r="78" fill="${accent}" opacity=".55"/>${rays}</g><path d="M0 540 C120 490 230 560 350 520 C460 484 550 550 640 518 L640 640 L0 640Z" fill="${accent}" opacity=".12"/>`;
  } else if (motif === 'rays') {
    const rays = Array.from({ length: 10 }, (_, i) => `<line x1="0" y1="0" x2="${Math.cos((i * 36 - 90) * Math.PI / 180) * 250}" y2="${Math.sin((i * 36 - 90) * Math.PI / 180) * 250}" stroke="${accent}" stroke-width="2" opacity=".5"/>`).join('');
    const stars = [[90, 180, 3], [180, 135, 2], [570, 320, 3], [460, 410, 2], [340, 115, 2], [250, 360, 3], [600, 140, 2]].map(([x, yy, r]) => `<circle cx="${x}" cy="${yy}" r="${r}" fill="${accent}" opacity=".75"/>`).join('');
    motifSvg = `<g transform="translate(490 190)" opacity=".25">${rays}<circle r="54" fill="${accent}"/></g>${stars}`;
  } else if (motif === 'mountain') {
    motifSvg = `<path d="M0 640 L0 548 L150 378 L270 508 L420 334 L560 500 L640 434 L640 640Z" fill="${accent}" opacity=".16"/><path d="M0 640 L0 582 L210 456 L340 552 L500 430 L640 548 L640 640Z" fill="#06120e" opacity=".28"/><path d="M420 334 L458 384 L420 370 L384 394Z" fill="#fff7e4" opacity=".25"/>`;
  } else if (motif === 'beacon') {
    motifSvg = `<g opacity=".25"><path d="M0 640 L0 560 L640 560 L640 640Z" fill="#1c0f08"/><path d="M470 548 L500 300 L560 300 L590 548Z" fill="${accent}"/><path d="M452 300 H608 L580 268 H480Z" fill="${accent}"/><path d="M486 268 H574 L552 238 H508Z" fill="${accent}"/><path d="M530 238 V196" stroke="${accent}" stroke-width="7"/><circle cx="530" cy="178" r="26" fill="${accent}" opacity=".6"/><path d="M445 210 L615 210" stroke="${accent}" stroke-width="4" opacity=".5"/></g>`;
  } else if (motif === 'gate') {
    motifSvg = `<g opacity=".25"><path d="M0 640 L0 548 H640 V640Z" fill="#34060c"/><path d="M224 548 V330 H416 V548 H366 V406 H274 V548Z" fill="${accent}"/><path d="M194 342 L320 260 L446 342Z" fill="${accent}"/><path d="M230 294 H410" stroke="#5b0b15" stroke-width="8"/><circle cx="320" cy="378" r="26" fill="#5b0b15"/><path d="M320 378 V352 M320 378 V404 M294 378 H346" stroke="${accent}" stroke-width="4"/></g>`;
  } else if (motif === 'factory') {
    motifSvg = `<g opacity=".25"><rect x="0" y="560" width="640" height="80" fill="#0d141a"/><rect x="300" y="420" width="270" height="145" fill="${accent}"/><rect x="372" y="324" width="34" height="110" fill="${accent}"/><rect x="464" y="368" width="34" height="66" fill="${accent}"/><rect x="330" y="454" width="38" height="38" fill="#25323f"/><rect x="388" y="454" width="38" height="38" fill="#25323f"/><rect x="446" y="454" width="38" height="38" fill="#25323f"/><rect x="504" y="454" width="38" height="38" fill="#25323f"/><circle cx="389" cy="304" r="18" fill="${accent}" opacity=".5"/><circle cx="415" cy="272" r="23" fill="${accent}" opacity=".34"/><circle cx="481" cy="348" r="16" fill="${accent}" opacity=".45"/></g>`;
  } else if (motif === 'skyline') {
    motifSvg = `<g opacity=".25"><path d="M0 640 L0 566 H640 V640Z" fill="#072224"/><rect x="60" y="476" width="70" height="90" fill="${accent}"/><rect x="150" y="422" width="58" height="144" fill="${accent}"/><rect x="230" y="500" width="86" height="66" fill="${accent}"/><rect x="338" y="350" width="64" height="216" fill="${accent}"/><path d="M370 350 V282" stroke="${accent}" stroke-width="6"/><rect x="430" y="448" width="76" height="118" fill="${accent}"/><rect x="528" y="392" width="58" height="174" fill="${accent}"/><path d="M0 594 C120 566 220 612 340 584 C460 556 550 604 640 578 L640 640 L0 640Z" fill="${accent}" opacity=".55"/></g>`;
  } else if (motif === 'horizon') {
    const rays = Array.from({ length: 14 }, (_, i) => `<line x1="0" y1="-60" x2="0" y2="-300" stroke="${accent}" stroke-width="2" opacity=".32" transform="rotate(${i * 180 / 13 - 90})"/>`).join('');
    motifSvg = `<g transform="translate(320 560)" opacity=".3">${rays}<path d="M-180 0 A180 180 0 0 1 180 0Z" fill="${accent}"/></g><path d="M0 568 C120 544 230 590 350 562 C460 536 550 588 640 558 L640 640 L0 640Z" fill="#3b030d" opacity=".35"/><path d="M410 300 q18 -18 36 0 q18 -18 36 0 M470 340 q14 -14 28 0 q14 -14 28 0" fill="none" stroke="${accent}" stroke-width="3" opacity=".5"/>`;
  } else {
    motifSvg = `<circle cx="480" cy="350" r="120" fill="${accent}" opacity=".18"/>`;
  }

  /* 章节变体：轻微位移与缩放图案，让每一屏插图都不一样 */
  if (variant) {
    const vx = [0, 46, -38, 26, -52, 34][variant % 6];
    const vy = [0, -26, 32, -40, 18, 44][variant % 6];
    const vs = [1, 1.1, 0.93, 1.06, 0.97, 1.13][variant % 6];
    motifSvg = `<g transform="translate(320 400) scale(${vs}) translate(-320 -400) translate(${vx} ${vy})">${motifSvg}</g>`;
  }

  /* 整屏插图模式：把图案移到画面中部并叠加光晕与雾霭，让背景真正像一张插图 */
  if (theme.strong) {
    const shifted = `<g transform="translate(0 -168)">${motifSvg}</g>`;
    motifSvg = `<g opacity="0.8">${shifted}</g>
      <g opacity="0.42" transform="translate(320 300) scale(1.4) translate(-320 -300)">${shifted}</g>
      <circle cx="474" cy="178" r="94" fill="${accent}" opacity=".14"/>
      <circle cx="474" cy="178" r="94" fill="none" stroke="${accent}" stroke-opacity=".3" stroke-width="2"/>
      <circle cx="474" cy="178" r="112" fill="none" stroke="${accent}" stroke-opacity=".14" stroke-width="1.5" stroke-dasharray="4 10"/>
      <path d="M0 318 C140 286 240 336 360 308 C470 282 550 322 640 300" fill="none" stroke="${accent}" stroke-opacity=".22" stroke-width="3"/>
      <path d="M0 640 L0 520 C110 486 196 540 320 506 C444 472 528 528 640 498 L640 640Z" fill="#12050a" opacity=".3"/>`;
  }

  return `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" role="img" aria-label="${escapeXml(t)} 示意图">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></linearGradient>
      <radialGradient id="glow" cx="78%" cy="15%" r="62%"><stop offset="0" stop-color="${accent}" stop-opacity=".55"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
      <pattern id="lines" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M-6 28 L28 -6 M8 34 L34 8" stroke="#ffffff" stroke-opacity=".055" stroke-width="1"/></pattern>
    </defs>
    <rect width="640" height="640" fill="url(#bg)"/>
    <rect width="640" height="640" fill="url(#glow)"/>
    <rect width="640" height="640" fill="url(#lines)"/>
    <circle cx="522" cy="138" r="96" fill="none" stroke="${accent}" stroke-opacity=".22" stroke-width="1.5"/>
    <circle cx="522" cy="138" r="72" fill="none" stroke="${accent}" stroke-opacity=".15" stroke-width="1.5" stroke-dasharray="3 8"/>
    ${motifSvg}
    <path d="M26 64 V26 H64 M576 26 H614 V64 M614 576 V614 H576 M64 614 H26 V576" fill="none" stroke="${accent}" stroke-opacity=".55" stroke-width="2"/>
    <rect x="16" y="16" width="608" height="608" fill="none" stroke="${accent}" stroke-opacity=".28" stroke-width="1"/>
    ${y ? `<text x="46" y="116" fill="${accent}" font-size="58" font-weight="800" font-family="Noto Serif SC, Songti SC, SimSun, serif" opacity=".95">${escapeXml(y)}</text>` : ''}
    ${hasTitle ? `<text x="46" y="556" fill="#fff7e4" font-size="${titleSize}" font-weight="800" font-family="Noto Serif SC, Songti SC, SimSun, serif" letter-spacing="2">${escapeXml(t)}</text>
    <text x="48" y="598" fill="#fff7e4" fill-opacity=".7" font-size="17" font-family="Noto Sans SC, PingFang SC, Microsoft YaHei, sans-serif" letter-spacing="3">近代史沉浸式研学 · 示意图</text>` : ''}
    ${numLabel ? `<text x="594" y="598" text-anchor="end" fill="${accent}" fill-opacity=".9" font-size="17" font-weight="700" font-family="Noto Serif SC, Songti SC, SimSun, serif">${escapeXml(numLabel)}</text>` : ''}
  </svg>`;
}

function buildArtDataUri(theme, title, year, numLabel = '', variant = 0) {
  const key = `${theme.bg1}|${theme.bg2}|${theme.motif}|${title}|${year}|${numLabel}|${variant}`;
  if (artDataCache.has(key)) return artDataCache.get(key);
  const uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(buildArtSvg(theme, title, year, numLabel, variant).replace(/\n\s+/g, ' '));
  artDataCache.set(key, uri);
  return uri;
}
function getStationArt(station) {
  if (ASSET_OVERRIDES.stationIllustrations[station.id]) return ASSET_OVERRIDES.stationIllustrations[station.id];
  return buildArtDataUri(station.art, station.shortTitle, station.era, `STATION ${pad2(station.num)}`);
}
function getPuzzleArt(puzzle) {
  if (ASSET_OVERRIDES.puzzleImages[puzzle.id]) return ASSET_OVERRIDES.puzzleImages[puzzle.id];
  const station = getStation(puzzle.stationId);
  return buildArtDataUri(station.art, puzzle.shortTitle, puzzle.year, `PUZZLE ${pad2(puzzle.num)}`);
}

/* ---------- 引文格式 ---------- */
function quoteBodyHtml(quote, quoteType) {
  const text = esc(quote);
  return quoteType === 'quote' ? `“${text}”` : text;
}
function quoteBlockHtml({ quote, quoteType = 'quote', quoteLabel = '史料摘录', quoteSource = '' }) {
  return `<div class="trace-quote"><span class="q-label" style="display:block;margin-bottom:3px;color:#96701a;font-family:var(--font-sans);font-size:10.5px;font-weight:700;letter-spacing:.08em">${esc(quoteLabel)}</span>${quoteBodyHtml(quote, quoteType)}${quoteSource ? `<span class="source">—— ${esc(quoteSource)}</span>` : ''}</div>`;
}

/* ---------- 徽章 / 认知卡片 / 艺术卡弹窗 ---------- */
function badgeHtml(station, size = '', locked = false) {
  return `<div class="badge-medal ${size} ${locked ? 'is-locked' : ''}" aria-hidden="true">${esc(station.badge.seal)}</div>`;
}
function cognitionCardHtml(station) {
  return `
    <div class="cognition-card">
      <div class="cc-kicker">认知卡片 · STATION ${pad2(station.num)}</div>
      <div class="cc-title">${esc(station.title)}</div>
      <div class="cc-era">${esc(station.era)} · ${esc(station.location)} · ${esc(station.textbook)}</div>
      <p class="cc-takeaway">${esc(station.card.takeaway)}</p>
      <p class="cc-logic">${esc(station.card.logic)}</p>
      <div class="cc-keywords">${station.card.keywords.map(k => `<span>${esc(k)}</span>`).join('')}</div>
    </div>`;
}

function showBadgeModal(stationId) {
  const station = getStation(stationId);
  if (!station) return;
  if (!isStationComplete(stationId)) { showToast('完成本驿站的全部探究任务后，徽章就会点亮。', 'warn'); return; }
  openModal({
    title: `${station.badge.name} · 研学徽章`,
    sub: `${stationLabel(station)} · ${station.era}`,
    size: 'wide',
    body: `
      <div class="text-center" style="padding:4px 0 6px">
        ${badgeHtml(station, 'lg')}
        <p style="margin:12px 0 2px;font-family:var(--font-serif);font-size:17px;font-weight:800;color:var(--red-deep)">${esc(station.badge.name)}</p>
        <p style="margin:0;color:var(--muted);font-size:12.5px">${esc(station.badge.line)}</p>
      </div>
      <div class="gold-rule"></div>
      ${cognitionCardHtml(station)}
    `,
    footer: `<button type="button" class="btn btn-ghost btn-sm" data-close-modal>关闭</button><button type="button" class="btn btn-gold btn-sm" id="badgeSaveBtn">${icon('download')} 保存认知卡片</button>`,
    onMount(panel) {
      panel.querySelector('#badgeSaveBtn').addEventListener('click', () => saveCognitionCard(station.id));
    }
  });
}

function showArtModal(puzzleId) {
  const p = getPuzzle(puzzleId);
  if (!p) return;
  if (!state.puzzles[p.id]?.completed) { showToast('完成拼图复原后，即可解锁并查看历史艺术收藏卡。', 'warn'); return; }
  const art = getPuzzleArt(p);
  openModal({
    title: p.title,
    sub: `历史艺术收藏卡 · ${p.year} · ${p.location}`,
    size: 'wide',
    body: `
      <img src="${art}" alt="${esc(p.title)} 历史艺术收藏卡示意图" style="width:100%;border-radius:8px;border:1px solid rgba(212,175,55,.6);display:block;box-shadow:0 10px 28px rgba(80,20,20,.12)">
      <div class="gold-rule"></div>
      ${quoteBlockHtml({ quote: p.quote, quoteType: p.quoteType, quoteLabel: p.quoteLabel, quoteSource: p.quoteSource })}
      <div class="source-trace-box"><h5>历史评述</h5><p>${esc(p.commentary)}</p></div>
      <p class="small-note">图片为代码生成的占位示意图，后续可在 ASSET_OVERRIDES 中替换为 CC0 / 公开版权插画。</p>
    `,
    footer: `<button type="button" class="btn btn-ghost btn-sm" data-close-modal>关闭</button><button type="button" class="btn btn-gold btn-sm" id="artSaveBtn">${icon('download')} 保存收藏卡</button>`,
    onMount(panel) {
      panel.querySelector('#artSaveBtn').addEventListener('click', () => saveArtCard(p.id));
    }
  });
}

/* ---------- Canvas 绘制与下载 ---------- */
function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, opts = {}) {
  const { maxLines = 20, color = '#222', font = '28px sans-serif', align = 'left', ellipsis = true } = opts;
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  const chars = Array.from(String(text || '').replace(/\r/g, ''));
  const lines = [];
  let line = '';
  for (const ch of chars) {
    if (ch === '\n') { lines.push(line); line = ''; continue; }
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = ch;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  const visible = lines.slice(0, maxLines);
  visible.forEach((ln, i) => {
    let out = ln;
    if (ellipsis && i === maxLines - 1 && lines.length > maxLines) {
      while (out && ctx.measureText(out + '…').width > maxWidth) out = out.slice(0, -1);
      out += '…';
    }
    const dx = align === 'center' ? x : align === 'right' ? x : x;
    ctx.fillText(out, dx, y + i * lineHeight);
  });
  return y + visible.length * lineHeight;
}
function downloadCanvas(canvas, filename) {
  try {
    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch (err) {
    showToast('当前浏览器无法保存图片，请尝试长按或截图保存。', 'warn');
  }
}
function drawBadgeOnCanvas(ctx, cx, cy, r, station) {
  const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.15, cx, cy, r);
  g.addColorStop(0, '#fff4c9');
  g.addColorStop(0.38, '#e8c96b');
  g.addColorStop(0.72, '#c79d2c');
  g.addColorStop(1, '#8d6814');
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r + 12, 0, Math.PI * 2); ctx.fillStyle = 'rgba(212,175,55,.18)'; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, Math.PI * 2); ctx.fillStyle = '#fff7df'; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#fff0be'; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r - 16, 0, Math.PI * 2); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(111,7,22,.28)'; ctx.stroke();
  ctx.fillStyle = '#6a090f';
  ctx.font = `900 ${Math.round(r * 0.72)}px "Noto Serif SC", "Songti SC", "SimSun", serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(station.badge.seal, cx, cy + r * 0.03);
  ctx.restore();
}
function saveCognitionCard(stationId) {
  const station = getStation(stationId);
  if (!station) return;
  const W = 1080, H = 1420;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  // 纸张底色与纹理
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#fffdf8'); bg.addColorStop(0.55, '#f8f5f0'); bg.addColorStop(1, '#f1e4ca');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.035; ctx.strokeStyle = '#7b5a2a'; ctx.lineWidth = 1;
  for (let y = 0; y < H; y += 6) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.globalAlpha = 1;
  // 装饰圆光与边框
  const rad = ctx.createRadialGradient(900, 90, 10, 900, 90, 420);
  rad.addColorStop(0, 'rgba(212,175,55,.35)'); rad.addColorStop(1, 'rgba(212,175,55,0)');
  ctx.fillStyle = rad; ctx.fillRect(0, 0, W, 620);
  ctx.strokeStyle = '#c8102e'; ctx.lineWidth = 5; roundRectPath(ctx, 34, 34, W - 68, H - 68, 14); ctx.stroke();
  ctx.strokeStyle = 'rgba(212,175,55,.85)'; ctx.lineWidth = 2; roundRectPath(ctx, 48, 48, W - 96, H - 96, 10); ctx.stroke();
  // 顶部文字
  ctx.fillStyle = '#c8102e'; ctx.font = '700 22px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.fillText(`STATION ${pad2(station.num)} · 研学认知卡片`, W / 2, 82);
  ctx.fillStyle = '#8f0b20'; ctx.font = '900 66px "Noto Serif SC", "Songti SC", "SimSun", serif';
  ctx.fillText(station.title, W / 2, 160);
  ctx.fillStyle = '#6b6258'; ctx.font = '400 25px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(`${station.era} · ${station.location} · ${station.textbook}`, W / 2, 252);
  // 徽章
  drawBadgeOnCanvas(ctx, W / 2, 440, 122, station);
  ctx.fillStyle = '#8f0b20'; ctx.font = '800 34px "Noto Serif SC", "Songti SC", "SimSun", serif';
  ctx.fillText(station.badge.name, W / 2, 610);
  // 分隔线
  const lineGrad = ctx.createLinearGradient(140, 0, W - 140, 0);
  lineGrad.addColorStop(0, 'rgba(212,175,55,0)'); lineGrad.addColorStop(0.5, '#d4af37'); lineGrad.addColorStop(1, 'rgba(212,175,55,0)');
  ctx.strokeStyle = lineGrad; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(140, 682); ctx.lineTo(W - 140, 682); ctx.stroke();
  // 核心理解
  ctx.textAlign = 'left';
  ctx.fillStyle = '#b07a18'; ctx.font = '700 22px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('核心理解', 100, 726);
  let yy = drawWrappedText(ctx, station.card.takeaway, 100, 768, W - 200, 58, { font: '800 42px "Noto Serif SC", "Songti SC", "SimSun", serif', color: '#801020', maxLines: 2 });
  // 因果线索
  yy += 24;
  ctx.fillStyle = '#b07a18'; ctx.font = '700 22px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('因果线索', 100, yy);
  yy = drawWrappedText(ctx, station.card.logic, 100, yy + 40, W - 200, 50, { font: '400 29px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif', color: '#3f352c', maxLines: 4 });
  // 关键词
  yy += 30;
  ctx.fillStyle = '#b07a18'; ctx.font = '700 22px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('关键词', 100, yy);
  let kx = 100, ky = yy + 42;
  ctx.font = '600 24px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
  station.card.keywords.forEach(k => {
    const tw = ctx.measureText(k).width + 36;
    if (kx + tw > W - 100) { kx = 100; ky += 52; }
    ctx.fillStyle = 'rgba(200,16,46,.07)'; roundRectPath(ctx, kx, ky, tw, 42, 21); ctx.fill();
    ctx.strokeStyle = 'rgba(200,16,46,.18)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#7c2b28'; ctx.fillText(k, kx + 18, ky + 8);
    kx += tw + 12;
  });
  // 页脚
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8b7a6d'; ctx.font = '400 21px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('近代史沉浸式研学 Web-App · 在史料中行走，在思辨中抵达', W / 2, H - 110);
  ctx.fillStyle = '#b07a18'; ctx.font = '600 20px "Noto Serif SC", "Songti SC", "SimSun", serif';
  ctx.fillText(`生成于 ${fmtDateOnly(Date.now())}`, W / 2, H - 74);
  downloadCanvas(canvas, `研学认知卡片_${station.num}_${station.shortTitle}.png`);
  showToast('认知卡片已保存为图片', 'success');
}
function saveArtCard(puzzleId) {
  const p = getPuzzle(puzzleId);
  if (!p) return;
  const art = getPuzzleArt(p);
  const W = 1080, H = 1500;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const img = new Image();
  img.onload = () => {
    ctx.fillStyle = '#f8f5f0'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#c8102e'; ctx.lineWidth = 6; roundRectPath(ctx, 34, 34, W - 68, H - 68, 14); ctx.stroke();
    ctx.strokeStyle = 'rgba(212,175,55,.9)'; ctx.lineWidth = 2; roundRectPath(ctx, 48, 48, W - 96, H - 96, 10); ctx.stroke();
    const ix = 110, iy = 92, size = 860;
    ctx.save(); roundRectPath(ctx, ix, iy, size, size, 8); ctx.clip(); ctx.drawImage(img, ix, iy, size, size); ctx.restore();
    ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 3; roundRectPath(ctx, ix, iy, size, size, 8); ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#8f0b20'; ctx.textBaseline = 'top';
    ctx.font = '900 52px "Noto Serif SC", "Songti SC", "SimSun", serif';
    ctx.fillText(p.title, W / 2, 992);
    ctx.fillStyle = '#6b6258'; ctx.font = '400 22px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`${p.year} · ${p.location} · 历史艺术收藏卡`, W / 2, 1058);
    // 评述节选
    ctx.textAlign = 'left';
    drawWrappedText(ctx, p.commentary, 110, 1120, W - 220, 44, { font: '400 27px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif', color: '#40362d', maxLines: 4 });
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8b7a6d'; ctx.font = '400 20px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('近代史沉浸式研学 Web-App · 在复原中体会历史的温度', W / 2, H - 86);
    downloadCanvas(canvas, `历史艺术收藏卡_${p.num}_${p.shortTitle}.png`);
    showToast('历史艺术收藏卡已保存为图片', 'success');
  };
  img.onerror = () => showToast('图片加载失败，无法保存收藏卡。', 'warn');
  img.src = art;
}
