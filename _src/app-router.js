/* ============================================================
   模拟前端路由（hash 路由）+ 全局事件委托
   ------------------------------------------------------------
   路由表：
     #/                    首页
     #/stations            驿站长廊
     #/station/:id         单个驿站（提要 → 长卷 → 研读 → 探究）
     #/puzzles             拼图闯关列表
     #/puzzle/:id          单个拼图
     #/workshop/:sub       历史认知工坊（timeline / graph / map）
     #/archive/:sub        研学档案（review / notes / board）
   ============================================================ */

const ROUTES = [
  { pattern: /^\/?$/, view: 'home', nav: 'home' },
  { pattern: /^\/stations$/, view: 'stations', nav: 'stations' },
  { pattern: /^\/station\/([\w-]+)$/, view: 'station', nav: 'stations' },
  { pattern: /^\/puzzles$/, view: 'puzzles', nav: 'puzzles' },
  { pattern: /^\/puzzle\/([\w-]+)$/, view: 'puzzle', nav: 'puzzles' },
  { pattern: /^\/workshop(?:\/([\w-]+))?$/, view: 'workshop', nav: 'workshop' },
  { pattern: /^\/archive(?:\/([\w-]+))?$/, view: 'archive', nav: 'archive' }
];

function parseRoute() {
  const raw = location.hash.replace(/^#/, '') || '/';
  for (const r of ROUTES) {
    const m = raw.match(r.pattern);
    if (m) return { view: r.view, nav: r.nav, params: m.slice(1).filter(Boolean), path: raw };
  }
  return { view: 'home', nav: 'home', params: [], path: '/' };
}

/* 路由跳转：写入 hash，由 hashchange 触发渲染（带卷轴转场） */
function navigate(hash) {
  const next = hash.startsWith('#') ? hash : `#${hash}`;
  if (location.hash === next) { renderRoute({}); return; }
  location.hash = next;
}
function goToStation(stationId) {
  const station = getStation(stationId);
  if (!station) { navigate('#/stations'); return; }
  if (!isStationUnlocked(stationId)) {
    showToast(`先完成上一站的探究任务，才能进入「${station.title}」。`, 'warn', 2600);
    return;
  }
  navigate(`#/station/${stationId}`);
}
function goToPuzzle(puzzleId) {
  const p = getPuzzle(puzzleId);
  if (!p) { navigate('#/puzzles'); return; }
  if (!isPuzzleUnlocked(puzzleId)) {
    const station = getStation(p.stationId);
    showToast(`完成「${station.title}」后，拼图 ${pad2(p.num)} 才会解锁。`, 'warn', 2600);
    return;
  }
  navigate(`#/puzzle/${puzzleId}`);
}

/* 切页过渡：内容淡入 + 顶部一条金线扫过（无全屏遮罩，不会遮挡或卡顿） */
function playViewTransition() {
  if (prefersReducedMotion()) return;
  const line = document.createElement('span');
  line.className = 'view-line';
  line.setAttribute('aria-hidden', 'true');
  document.body.appendChild(line);
  setTimeout(() => { if (line.parentNode) line.remove(); }, 720);
}

/* 主渲染入口 */
let lastRenderPath = '';
function renderRoute(options = {}) {
  /* 登录门禁：未登录时只显示登录页 */
  if (typeof isLoggedIn === 'function' && !isLoggedIn()) {
    showLoginScreen();
    return;
  }
  const { preserveScroll = false } = options;
  const route = parseRoute();
  const scrollY = preserveScroll ? window.scrollY : 0;
  cleanupView();
  const main = document.getElementById('mainView');
  if (!main) return;
  let html = '';
  if (route.view === 'home') html = renderHome();
  else if (route.view === 'stations') html = renderStations();
  else if (route.view === 'station') html = renderStation(route.params[0]);
  else if (route.view === 'puzzles') html = renderPuzzles();
  else if (route.view === 'puzzle') html = renderPuzzle(route.params[0]);
  else if (route.view === 'workshop') html = renderWorkshop(route.params[0]);
  else if (route.view === 'archive') html = renderArchive(route.params[0]);
  main.innerHTML = html;
  /* 驿站页面取消居中内边距，让满屏章节真正铺满屏幕 */
  main.classList.toggle('flush', route.view === 'station');
  main.classList.toggle('station-view', route.view === 'station');
  /* 触发视图进入动画（重新添加类名以便复用） */
  main.classList.remove('view-enter');
  void main.offsetWidth;
  main.classList.add('view-enter');

  if (route.view === 'station') afterRenderStation(route.params[0]);
  else if (route.view === 'home') afterRenderHome();
  else if (route.view === 'puzzle') afterRenderPuzzle(route.params[0]);
  else if (route.view === 'workshop') afterRenderWorkshop(route.params[0] || 'timeline');
  else if (route.view === 'archive') afterRenderArchive(route.params[0] || 'review');

  /* 底部导航选中态 */
  $$('.nav-item').forEach(item => {
    const active = item.dataset.navKey === route.nav;
    item.classList.toggle('is-active', active);
    if (active) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });

  if (preserveScroll) scrollWindowTo(scrollY);
  else scrollWindowTo(0);

  lastRenderPath = route.path;
  document.title = buildPageTitle(route);
  playViewTransition();
}
function buildPageTitle(route) {
  const base = '近代史沉浸式研学';
  if (route.view === 'station') {
    const s = getStation(route.params[0]);
    return s ? `${stationLabel(s)} · ${base}` : base;
  }
  if (route.view === 'puzzle') {
    const p = getPuzzle(route.params[0]);
    return p ? `拼图 ${pad2(p.num)} · ${base}` : base;
  }
  const map = { home: '首页', stations: '驿站长廊', puzzles: '拼图闯关', workshop: '历史认知工坊', archive: '研学档案' };
  return `${map[route.view] || '首页'} · ${base}`;
}

/* ============================================================
   拖拽（HTML5 Drag & Drop）：仅桌面端浏览器支持，手机端用点选
   ============================================================ */
let dragPayload = null;

function initGlobalDragAndDrop() {
  const main = document.getElementById('mainView');
  if (!main) return;

  main.addEventListener('dragstart', e => {
    const chip = e.target.closest('.chip');
    const orderItem = e.target.closest('.order-item');
    const el = chip || orderItem;
    if (!el) return;
    if (chip) dragPayload = { kind: 'chip', itemId: chip.dataset.itemId };
    else dragPayload = { kind: 'order', itemId: orderItem.dataset.orderItem };
    el.classList.add('is-dragging');
    try { e.dataTransfer.setData('text/plain', dragPayload.itemId); } catch (err) {}
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
  });
  main.addEventListener('dragend', e => {
    $$('.is-dragging', main).forEach(el => el.classList.remove('is-dragging'));
    $$('.is-over', main).forEach(el => el.classList.remove('is-over'));
    dragPayload = null;
  });
  main.addEventListener('dragover', e => {
    if (!dragPayload) return;
    const zone = e.target.closest('[data-cat], [data-slot], [data-order-item]');
    if (!zone) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    $$('.is-over', main).forEach(el => { if (el !== zone) el.classList.remove('is-over'); });
    zone.classList.add('is-over');
  });
  main.addEventListener('dragleave', e => {
    const zone = e.target.closest('[data-cat], [data-slot], [data-order-item]');
    if (zone && !zone.contains(e.relatedTarget)) zone.classList.remove('is-over');
  });
  main.addEventListener('drop', e => {
    if (!dragPayload) return;
    const taskEl = e.target.closest('[data-task-id]');
    if (!taskEl || !currentStationId) return;
    const task = getTask(getStation(currentStationId), taskEl.dataset.taskId);
    if (!task) return;
    e.preventDefault();
    if (dragPayload.kind === 'chip') {
      const catZone = e.target.closest('[data-cat]');
      const slotBox = e.target.closest('[data-slot]');
      if (task.type === 'categorize' && catZone) {
        placeCategorizeItem(currentStationId, task, dragPayload.itemId, catZone.dataset.cat);
      } else if (task.type === 'causal' && slotBox) {
        placeCausalItem(currentStationId, task, dragPayload.itemId, Number(slotBox.dataset.slot));
      }
    } else if (dragPayload.kind === 'order' && task.type === 'order') {
      const target = e.target.closest('[data-order-item]');
      if (target) swapOrderItems(currentStationId, task, dragPayload.itemId, target.dataset.orderItem);
    }
    dragPayload = null;
  });
}

/* ============================================================
   全局点击委托
   ============================================================ */
function initGlobalClickHandlers() {
  document.addEventListener('click', e => {
    /* --- 1. 关闭弹窗 --- */
    const closeBtn = e.target.closest('[data-close-modal]');
    if (closeBtn) { e.preventDefault(); closeModal(false); return; }
    const backdrop = e.target.closest('[data-modal-backdrop]');
    if (backdrop && e.target === backdrop) { closeModal(false); return; }

    /* --- 2. 顶部/内部跳转按钮 --- */
    const navEl = e.target.closest('[data-nav]');
    if (navEl) { e.preventDefault(); navigate(navEl.dataset.nav); return; }

    /* --- 3. 驿站 / 拼图入口（含锁定提示） --- */
    const stationEl = e.target.closest('[data-goto-station]');
    if (stationEl) { e.preventDefault(); goToStation(stationEl.dataset.gotoStation); return; }
    const puzzleEl = e.target.closest('[data-goto-puzzle]');
    if (puzzleEl) { e.preventDefault(); goToPuzzle(puzzleEl.dataset.gotoPuzzle); return; }

    /* --- 4. 驿站内互动 --- */
    const chipEl = e.target.closest('.chip');
    if (chipEl && !dragPayload) {
      if (chipEl.dataset.placed === '1' || chipEl.closest('[data-pool]')) {
        e.preventDefault();
        handleChipClick(chipEl);
        return;
      }
    }
    const catZone = e.target.closest('[data-cat]');
    if (catZone && !e.target.closest('.chip')) { e.preventDefault(); handleCatZoneClick(catZone); return; }
    const slotBox = e.target.closest('[data-slot]');
    if (slotBox && !e.target.closest('.chip')) { e.preventDefault(); handleSlotClick(slotBox); return; }
    const miniBtn = e.target.closest('[data-order-move]');
    if (miniBtn) { e.preventDefault(); handleOrderMove(miniBtn); return; }
    const orderEl = e.target.closest('[data-order-item]');
    if (orderEl) { e.preventDefault(); handleOrderClick(orderEl); return; }
    const taskAction = e.target.closest('[data-task-action]');
    if (taskAction) { e.preventDefault(); handleTaskAction(taskAction.dataset.taskAction, taskAction.closest('[data-task-id]')); return; }
    const choiceEl = e.target.closest('[data-choice-index]');
    if (choiceEl) { e.preventDefault(); handleChoiceClick(choiceEl); return; }
    const narrationBtn = e.target.closest('[data-narration]');
    if (narrationBtn) { e.preventDefault(); toggleNarration(currentStationId); return; }
    /* 手机端翻屏与回顶按钮 */
    const stepBtn = e.target.closest('[data-story-step]');
    if (stepBtn) { e.preventDefault(); moveStoryStep(Number(stepBtn.dataset.storyStep)); return; }
    if (e.target.closest('[data-scroll-top]')) { e.preventDefault(); scrollWindowTo(0); return; }
    /* 选中卡片后的快捷分类 / 快捷链条位置 */
    const quickCat = e.target.closest('[data-quick-cat]');
    if (quickCat && currentStationId) {
      e.preventDefault();
      const cardEl = quickCat.closest('[data-task-id]');
      const task = getTask(getStation(currentStationId), cardEl ? cardEl.dataset.taskId : '');
      if (task && task.type === 'categorize') {
        const d = getCatDraft(currentStationId, task);
        if (d.selected) placeCategorizeItem(currentStationId, task, d.selected, quickCat.dataset.quickCat);
      }
      return;
    }
    const quickSlot = e.target.closest('[data-quick-slot]');
    if (quickSlot && currentStationId) {
      e.preventDefault();
      const cardEl = quickSlot.closest('[data-task-id]');
      const task = getTask(getStation(currentStationId), cardEl ? cardEl.dataset.taskId : '');
      if (task && task.type === 'causal') {
        const d = getCausalDraft(currentStationId, task);
        if (d.selected) placeCausalItem(currentStationId, task, d.selected, Number(quickSlot.dataset.quickSlot));
      }
      return;
    }
    /* 登录 / 退出 / 重置进度 */
    if (e.target.closest('[data-logout]')) { e.preventDefault(); logoutApp(); return; }
    if (e.target.closest('[data-reset-all-progress]')) { e.preventDefault(); confirmResetAllProgress(); return; }
  /* 通关码：解锁 / 恢复 */
  if (e.target.closest('[data-unlock-code-submit]')) { e.preventDefault(); submitUnlockCode(); return; }
  if (e.target.closest('[data-relock-all]')) { e.preventDefault(); relockAllContent(); return; }

    /* 双时空连一连 */
    const matchModeBtn = e.target.closest('[data-match-mode]');
    if (matchModeBtn) {
      e.preventDefault();
      state.ui.matchMode = matchModeBtn.dataset.matchMode === 'play' ? 'play' : 'answer';
      saveState();
      matchState.selected = null;
      matchState.wrong = null;
      renderRoute({});
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      return;
    }
    const matchChipEl = e.target.closest('[data-match-side]');
    if (matchChipEl) { e.preventDefault(); handleMatchChip(matchChipEl); return; }
    if (e.target.closest('[data-match-hint]')) { e.preventDefault(); hintMatch(); return; }
    if (e.target.closest('[data-match-reset]')) { e.preventDefault(); resetMatch(); return; }
    if (e.target.closest('[data-match-review]')) { e.preventDefault(); showMatchReview(); return; }

    /* 因果图谱的手机移动面板 */
    const gMove = e.target.closest('[data-graph-move]');
    if (gMove) {
      e.preventDefault();
      const sel = document.getElementById('graphNodeSelect');
      if (sel && window.__graphApi) window.__graphApi.move(sel.value, gMove.dataset.graphMove);
      return;
    }
    const scrollToBtn = e.target.closest('[data-scroll-to]');
    if (scrollToBtn) {
      e.preventDefault();
      const target = document.getElementById(scrollToBtn.dataset.scrollTo);
      if (target) {
        const top = target.getBoundingClientRect().top + window.scrollY - 2;
        if (prefersReducedMotion()) scrollWindowTo(top);
        else target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    const cognitionBtn = e.target.closest('[data-show-cognition]');
    if (cognitionBtn) { e.preventDefault(); showCognitionModal(cognitionBtn.dataset.showCognition); return; }

    /* --- 5. 拼图控件 --- */
    const tile = e.target.closest('.puzzle-tile');
    if (tile && !tile.classList.contains('is-hint')) { e.preventDefault(); handlePuzzleTileClick(Number(tile.dataset.pos)); return; }
    if (e.target.closest('#puzzleHint')) { e.preventDefault(); hintPuzzle(); return; }
    if (e.target.closest('#puzzleReset')) { e.preventDefault(); resetPuzzleSession(); return; }
    if (e.target.closest('#puzzleReplay')) { e.preventDefault(); replayPuzzle(); return; }
    if (e.target.closest('#puzzleOriginal')) {
      e.preventDefault();
      const p = getPuzzle(currentPuzzleId);
      if (p) showPuzzleOriginal(p);
      return;
    }

    /* --- 6. 工坊互动 --- */
    const tlNode = e.target.closest('[data-tl-pair]');
    if (tlNode) { e.preventDefault(); openTimelineModal(Number(tlNode.dataset.tlPair), tlNode.dataset.tlSide); return; }
    const mapNode = e.target.closest('[data-map-station]');
    if (mapNode) { e.preventDefault(); openMapModal(mapNode.dataset.mapStation); return; }
    const mapZoomBtn = e.target.closest('[data-map-zoom]');
    if (mapZoomBtn) {
      e.preventDefault();
      const act = mapZoomBtn.dataset.mapZoom;
      if (act === 'in') setMapZoom(mapZoomState.scale + 0.5);
      else if (act === 'out') setMapZoom(mapZoomState.scale - 0.5);
      else if (act === 'reset') setMapZoom(1);
      else if (act === 'full') {
        openModal({
          title: '中华人民共和国标准地图',
          sub: '自然资源部监制 · 审图号 GS(2019)1818号',
          size: 'wide',
          body: `<img src="${PHOTO_ASSETS.standardMap}" alt="中华人民共和国标准地图大图" style="width:100%;border-radius:8px;border:1px solid rgba(212,175,55,.6);display:block">
            <p class="small-note" style="margin-top:10px">本图为中国政府网“中华人民共和国版图”页提供的标准地图（含南海诸岛）。标准地图使用时必须标注审图号；本项目仅作教学展示，未对底图做任何修改。</p>`,
          footer: `<button type="button" class="btn btn-primary btn-sm" data-close-modal>关闭</button>`
        });
      }
      return;
    }
    if (e.target.closest('#graphReset')) {
      e.preventDefault();
      state.graphPositions = {};
      saveState();
      renderRoute({ preserveScroll: true });
      showToast('因果图谱布局已恢复初始位置。', '', 2000);
      return;
    }

    /* --- 7. 档案互动 --- */
    const toggleEl = e.target.closest('[data-toggle]');
    if (toggleEl) {
      e.preventDefault();
      const key = toggleEl.dataset.toggle;
      if (key === 'reviewOnlyOpen') state.ui.reviewOnlyOpen = !state.ui.reviewOnlyOpen;
      if (key === 'notesFavOnly') state.ui.notesFavOnly = !state.ui.notesFavOnly;
      saveState();
      renderRoute({ preserveScroll: true });
      return;
    }
    if (e.target.closest('[data-reset-review-filter]')) { e.preventDefault(); resetReviewFilter(); return; }
    if (e.target.closest('[data-reset-review-only-open]')) { e.preventDefault(); resetReviewOnlyOpen(); return; }
    if (e.target.closest('[data-reset-review-station]')) { e.preventDefault(); resetReviewStationOnly(); return; }
    const reviewWrite = e.target.closest('[data-review-write]');
    if (reviewWrite) { e.preventDefault(); openReviewNoteModal(reviewWrite.dataset.reviewWrite); return; }
    const reviewClarify = e.target.closest('[data-review-clarify]');
    if (reviewClarify) { e.preventDefault(); toggleReviewClarified(reviewClarify.dataset.reviewClarify); return; }
    const reviewScroll = e.target.closest('[data-review-scroll]');
    if (reviewScroll) {
      e.preventDefault();
      const sid = reviewScroll.dataset.reviewScroll;
      if (isStationUnlocked(sid)) {
        pendingScrollTarget = 'scrollSection';
        navigate(`#/station/${sid}`);
        setTimeout(scrollToScrollSection, 420);
      } else {
        showToast('该驿站尚未解锁。', 'warn', 2000);
      }
      return;
    }
    if (e.target.closest('[data-new-note]')) { e.preventDefault(); openNoteEditor(null); return; }
    const noteEdit = e.target.closest('[data-note-edit]');
    if (noteEdit) { e.preventDefault(); openNoteEditor(noteEdit.dataset.noteEdit); return; }
    const noteFav = e.target.closest('[data-note-fav]');
    if (noteFav) { e.preventDefault(); toggleNoteFavorite(noteFav.dataset.noteFav); return; }
    const noteDel = e.target.closest('[data-note-delete]');
    if (noteDel) { e.preventDefault(); deleteNote(noteDel.dataset.noteDelete); return; }
    const exportBtn = e.target.closest('[data-export]');
    if (exportBtn) {
      e.preventDefault();
      if (exportBtn.dataset.export === 'pdf') exportManualPDF();
      else exportManualTXT();
      return;
    }
    const badgeEl = e.target.closest('[data-show-badge]');
    if (badgeEl) { e.preventDefault(); showBadgeModal(badgeEl.dataset.showBadge); return; }
    const artEl = e.target.closest('[data-show-art]');
    if (artEl) { e.preventDefault(); showArtModal(artEl.dataset.showArt); return; }
  });

  /* 筛选下拉：驿站筛选 */
  document.addEventListener('change', e => {
    if (e.target && e.target.id === 'reviewStationFilter') {
      state.ui.reviewStation = e.target.value;
      saveState();
      renderRoute({ preserveScroll: true });
    }
  });

  /* 键盘：Esc 关闭弹窗；通关码回车提交 */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const root = document.getElementById('modalRoot');
      if (root && root.innerHTML) closeModal(false);
      return;
    }
    if (e.key === 'Enter' && e.target && e.target.matches && e.target.matches('[data-unlock-code-input]')) {
      e.preventDefault();
      submitUnlockCode();
    }
  });
}

/* ============================================================
   启动
   ============================================================ */
function boot() {
  initGlobalClickHandlers();
  initGlobalDragAndDrop();
  if (typeof initLoginForm === 'function') initLoginForm();
  window.addEventListener('hashchange', () => {
    renderRoute({});
  });
  if (!location.hash) {
    history.replaceState(null, '', '#/');
  }
  /* 登录门禁：未登录先看登录页 */
  if (typeof isLoggedIn === 'function' && !isLoggedIn()) {
    showLoginScreen();
  } else {
    const loginView = document.getElementById('loginView');
    if (loginView) loginView.hidden = true;
    document.body.classList.remove('is-logged-out');
    renderRoute({});
  }
  /* 语音合成初始化（部分浏览器需要提前触发 getVoices） */
  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.getVoices(); } catch (err) {}
    window.speechSynthesis.onvoiceschanged = () => {};
  }
}

document.addEventListener('DOMContentLoaded', boot);
