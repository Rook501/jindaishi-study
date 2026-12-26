/* ============================================================
   历史认知工坊：双时空对照、因果图谱、历史点亮地图
   ============================================================ */

function renderWorkshop(sub = 'timeline') {
  const active = ['timeline', 'graph', 'map'].includes(sub) ? sub : 'timeline';
  const tabs = [
    { id: 'timeline', label: '双时空连一连', icon: 'link', href: '#/workshop/timeline' },
    { id: 'graph', label: '历史因果图谱', icon: 'graph', href: '#/workshop/graph' },
    { id: 'map', label: '历史点亮地图', icon: 'map', href: '#/workshop/map' }
  ];
  let content = '';
  if (active === 'timeline') content = renderTimelineView();
  else if (active === 'graph') content = renderGraphView();
  else content = renderMapView();
  return `
  <div class="grid gap-4" style="gap:16px">
    <header>
      <div class="eyebrow">COGNITIVE WORKSHOP</div>
      <h1 class="page-title">历史认知工坊</h1>
      <p class="page-lead">把中国历史放回世界坐标，把事件放回因果网络，把驿站放回山河大地。连一连、拖一拖，看见历史本来的样子。</p>
    </header>
    <nav class="workshop-tabs" aria-label="历史认知工坊工具">
      ${tabs.map(t => `<a href="${t.href}" class="workshop-tab ${active === t.id ? 'is-active' : ''}">${icon(t.icon)}<span>${t.label}</span></a>`).join('')}
    </nav>
    ${content}
  </div>`;
}

/* ============================================================
   工具一：双时空对照时间轴
   ============================================================ */
/* 双时空连一连：左侧中国事件，右侧同期世界事件，点选配对连线 */
const matchState = { selected: null, wrong: null };

function shuffleIndexes(n) {
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function getMatchSolved() {
  if (!Array.isArray(state.matchSolved)) state.matchSolved = [];
  return state.matchSolved;
}
function matchChipHtml(pair, idx, side, solved, order, selected) {
  const data = side === 'china' ? pair.china : pair.world;
  const isSolved = solved.includes(idx);
  const cls = [
    'match-chip',
    side === 'world' ? 'world' : '',
    isSolved ? 'is-solved' : '',
    selected === `${side}-${idx}` ? 'is-selected' : '',
    matchState.wrong === `${side}-${idx}` ? 'is-wrong' : ''
  ].filter(Boolean).join(' ');
  return `<button type="button" class="${cls}" data-match-side="${side}" data-match-pair="${idx}" data-match-order="${order}"
      aria-label="${esc(data.year)} ${esc(data.title)}${isSolved ? '，已连对' : ''}">
    <span class="match-year">${esc(data.year)}</span>
    <span class="match-name">${esc(data.title)}</span>
    ${isSolved ? `<span class="match-ok">${icon('check')}</span>` : ''}
  </button>`;
}

/* 答案版：先看清十组对照，再点“试一试”自己连 */
function renderMatchAnswerView() {
  const pairs = TIMELINE_PAIRS;
  return `
    <div class="match-answer">
      <div class="match-answer-head">
        <span class="match-answer-badge">${icon('book')} 答案版</span>
        <span class="small-note">先看清这十组对照，再点下面的“试一试”自己连一遍。</span>
      </div>
      <div class="match-answer-list">
        ${pairs.map((pair, idx) => `
          <button type="button" class="match-answer-row" data-tl-pair="${idx}" data-tl-side="china" aria-label="第 ${idx + 1} 组，点击查看史料">
            <span class="match-answer-side china">
              <span class="match-year">${esc(pair.china.year)}</span>
              <span class="match-name">${esc(pair.china.title)}</span>
            </span>
            <span class="match-answer-link" aria-hidden="true">
              <span class="match-answer-period">${esc(pair.period)}</span>
              <svg viewBox="0 0 120 8" preserveAspectRatio="none"><path d="M0 4 H120" stroke="#d4af37" stroke-opacity=".85" stroke-width="2" stroke-dasharray="5 4"/></svg>
            </span>
            <span class="match-answer-side world">
              <span class="match-year">${esc(pair.world.year)}</span>
              <span class="match-name">${esc(pair.world.title)}</span>
            </span>
          </button>`).join('')}
      </div>
      <div class="match-answer-cta">
        <div>
          <strong>看完了？该你自己连了。</strong>
          <p class="small-note">两边顺序会打乱，连错不扣分，卡住可以点提示。</p>
        </div>
        <button type="button" class="btn btn-primary" data-match-mode="play">${icon('link')} 试一试</button>
      </div>
    </div>`;
}

function renderTimelineView() {
  const solved = getMatchSolved();
  const pairs = TIMELINE_PAIRS;
  const mode = state.ui && state.ui.matchMode === 'play' ? 'play' : 'answer';
  const done = solved.length;

  if (mode === 'answer') {
    return `
    <section class="panel">
      <div class="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 class="section-title">双时空连一连</h2>
          <p class="section-sub" style="margin-bottom:0">同一段时间里，中国与世界各发生了什么？先看答案版，心里有数了再自己连。</p>
        </div>
        <span class="kbd-tip">${icon('book')} 答案版 · 共 ${pairs.length} 组</span>
      </div>
      <div class="match-answer-topbar">
        <span class="small-note">先看清十组对照，记不清也没关系。</span>
        <button type="button" class="btn btn-primary btn-sm" data-match-mode="play">${icon('link')} 试一试</button>
      </div>
      ${renderMatchAnswerView()}
      <p class="small-note" style="margin-top:10px">事件与出处来自《中国近现代史纲要》综述与相关章节；点击任意一组可打开史料卡。</p>
    </section>`;
  }

  const chinaOrder = shuffleIndexes(pairs.length);
  const worldOrder = shuffleIndexes(pairs.length);
  return `
  <section class="panel">
    <div class="flex flex-wrap items-end justify-between gap-2">
      <div>
        <h2 class="section-title">双时空连一连 · 试一试</h2>
        <p class="section-sub" style="margin-bottom:0">把左边的中国事件，连到同一时期的世界事件上。点左边一张，再点右边一张，连对会留下一条金线。</p>
      </div>
      <span class="kbd-tip">${icon('link')} 已连对 ${done}/${pairs.length}</span>
    </div>

    <div class="match-toolbar">
      <span class="small-note">连错也没关系，不会扣分；卡住了可以点“给个提示”。</span>
      <div class="flex gap-2">
        <button type="button" class="btn btn-outline btn-sm" data-match-mode="answer">${icon('book')} 看答案</button>
        <button type="button" class="btn btn-outline btn-sm" data-match-hint>${icon('lightbulb')} 给个提示</button>
        <button type="button" class="btn btn-ghost btn-sm" data-match-reset>${icon('refresh')} 重新打乱</button>
      </div>
    </div>

    <div class="match-board" id="matchBoard">
      <svg class="match-lines" id="matchLines" aria-hidden="true"></svg>
      <div class="match-col" data-match-col="china">
        <div class="match-col-head">中国事件</div>
        ${chinaOrder.map(idx => matchChipHtml(pairs[idx], idx, 'china', solved, chinaOrder.indexOf(idx), matchState.selected)).join('')}
      </div>
      <div class="match-col" data-match-col="world">
        <div class="match-col-head world">同期世界事件</div>
        ${worldOrder.map(idx => matchChipHtml(pairs[idx], idx, 'world', solved, worldOrder.indexOf(idx), matchState.selected)).join('')}
      </div>
    </div>

    ${done === pairs.length ? `<div class="match-done">
      <div>${icon('spark')}<strong>十组时空全部连上了</strong></div>
      <p>同一段时间里，中国与世界各发生了什么？把它们并排看，才更容易理解一个时代的条件与选择。</p>
      <div class="flex flex-wrap gap-2">
        <button type="button" class="btn btn-primary btn-sm" data-match-review>${icon('book')} 逐组读史料</button>
        <button type="button" class="btn btn-outline btn-sm" data-match-mode="answer">${icon('eye')} 回到答案版</button>
      </div>
    </div>` : ''}

    <p class="small-note" style="margin-top:10px">点位与事件来自《中国近现代史纲要》综述与相关章节；连对后点击任意一侧，可打开该事件的史料卡。</p>
  </section>`;
}

function initMatchBoard() {
  const board = document.getElementById('matchBoard');
  if (!board) return;
  requestAnimationFrame(refreshMatchLines);
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(() => refreshMatchLines());
    ro.observe(board);
    viewCleanups.push(() => ro.disconnect());
  }
  const onResize = () => refreshMatchLines();
  window.addEventListener('resize', onResize);
  viewCleanups.push(() => window.removeEventListener('resize', onResize));
}

/* 把已连对的配对画成金色曲线 */
function refreshMatchLines() {
  const board = document.getElementById('matchBoard');
  const svg = document.getElementById('matchLines');
  if (!board || !svg) return;
  const rect = board.getBoundingClientRect();
  svg.setAttribute('viewBox', `0 0 ${Math.max(1, rect.width)} ${Math.max(1, rect.height)}`);
  const solved = getMatchSolved();
  let paths = '';
  solved.forEach(idx => {
    const a = board.querySelector(`.match-chip[data-match-side="china"][data-match-pair="${idx}"]`);
    const b = board.querySelector(`.match-chip[data-match-side="world"][data-match-pair="${idx}"]`);
    if (!a || !b) return;
    const ra = a.getBoundingClientRect();
    const rb = b.getBoundingClientRect();
    const x1 = ra.right - rect.left;
    const y1 = ra.top + ra.height / 2 - rect.top;
    const x2 = rb.left - rect.left;
    const y2 = rb.top + rb.height / 2 - rect.top;
    const mx = (x1 + x2) / 2;
    paths += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} C${mx.toFixed(1)} ${y1.toFixed(1)} ${mx.toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="url(#matchGold)" stroke-width="2.5" stroke-linecap="round"/>`;
  });
  svg.innerHTML = `<defs><linearGradient id="matchGold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c8102e"/><stop offset="1" stop-color="#d4af37"/></linearGradient></defs>${paths}`;
}

function updateMatchCounter() {
  const tip = document.querySelector('#mainView .kbd-tip');
  if (tip) tip.innerHTML = `${icon('link')} 已连对 ${getMatchSolved().length}/${TIMELINE_PAIRS.length}`;
}

function handleMatchChip(el) {
  const side = el.dataset.matchSide;
  const pair = Number(el.dataset.matchPair);
  if (!side || Number.isNaN(pair)) return;
  const solved = getMatchSolved();

  // 已连对：打开这组史料
  if (solved.includes(pair)) { openTimelineModal(pair, side); return; }

  // 尚未选择：选中当前卡
  if (!matchState.selected) {
    matchState.selected = { side, pair };
    el.classList.add('is-selected');
    return;
  }

  // 同侧再次点击：换选
  if (matchState.selected.side === side) {
    document.querySelectorAll('.match-chip.is-selected').forEach(c => c.classList.remove('is-selected'));
    if (matchState.selected.pair === pair) { matchState.selected = null; return; }
    matchState.selected = { side, pair };
    el.classList.add('is-selected');
    return;
  }

  // 两侧配对
  const first = matchState.selected;
  const firstEl = document.querySelector(`.match-chip[data-match-side="${first.side}"][data-match-pair="${first.pair}"]`);
  if (first.pair === pair) {
    solved.push(pair);
    saveState();
    matchState.selected = null;
    if (firstEl) { firstEl.classList.remove('is-selected'); firstEl.classList.add('is-solved'); firstEl.insertAdjacentHTML('beforeend', `<span class="match-ok">${icon('check')}</span>`); }
    el.classList.add('is-solved');
    el.insertAdjacentHTML('beforeend', `<span class="match-ok">${icon('check')}</span>`);
    refreshMatchLines();
    updateMatchCounter();
    if (solved.length === TIMELINE_PAIRS.length) {
      showToast('十组时空全部连上了', 'success', 2200);
      setTimeout(() => renderRoute({ preserveScroll: true }), 700);
    } else {
      showToast('连对了，再找下一组', 'success', 1400);
    }
    return;
  }

  // 连错：不扣分，只提示
  matchState.selected = null;
  if (firstEl) { firstEl.classList.remove('is-selected'); firstEl.classList.add('is-wrong'); }
  el.classList.add('is-wrong');
  showToast('这两件事不在同一时期，再看看年份', 'warn', 1800);
  setTimeout(() => {
    if (firstEl) firstEl.classList.remove('is-wrong');
    el.classList.remove('is-wrong');
  }, 620);
}

function hintMatch() {
  const solved = getMatchSolved();
  const idx = TIMELINE_PAIRS.findIndex((_, i) => !solved.includes(i));
  if (idx < 0) { showToast('已经全连对了', '', 1600); return; }
  const a = document.querySelector(`.match-chip[data-match-side="china"][data-match-pair="${idx}"]`);
  const b = document.querySelector(`.match-chip[data-match-side="world"][data-match-pair="${idx}"]`);
  [a, b].forEach(el => {
    if (!el) return;
    el.classList.add('is-hint');
    setTimeout(() => el.classList.remove('is-hint'), 1600);
  });
  const pair = TIMELINE_PAIRS[idx];
  showToast(`提示：${pair.china.year} 的「${pair.china.title}」，对应 ${pair.world.title}`, 'warn', 3200);
}

function resetMatch() {
  state.matchSolved = [];
  saveState();
  matchState.selected = null;
  matchState.wrong = null;
  renderRoute({ preserveScroll: true });
  showToast('已重新打乱，再来一次', '', 1600);
}

function showMatchReview() {
  const body = TIMELINE_PAIRS.map((p, i) => `
    <div class="source-trace-box" style="margin-bottom:8px">
      <h5>第 ${i + 1} 组 · ${esc(p.period)}</h5>
      <p><strong>中国：</strong>${esc(p.china.year)}　${esc(p.china.title)}——${esc(p.china.desc)}</p>
      <p><strong>世界：</strong>${esc(p.world.year)}　${esc(p.world.title)}——${esc(p.world.desc)}</p>
      <span class="trace-source">来源：${esc(p.china.source)}；${esc(p.world.source)}</span>
    </div>`).join('');
  openModal({
    title: '双时空对照 · 十组史料',
    sub: '同一时期，中国与世界',
    size: 'wide',
    body,
    footer: `<button type="button" class="btn btn-primary btn-sm" data-close-modal>收起</button>`
  });
}

function openTimelineModal(pairIndex, side) {
  const pair = TIMELINE_PAIRS[pairIndex];
  if (!pair) return;
  const chosen = pair[side] || pair.china;
  const other = side === 'china' ? pair.world : pair.china;
  const chosenLabel = side === 'china' ? '中国' : '世界';
  const otherLabel = side === 'china' ? '同期世界' : '同期中国';
  const body = `
    <div class="source-trace-box">
      <h5>${esc(chosenLabel)} · ${esc(pair.period)}</h5>
      <p><strong>${esc(chosen.year)}　${esc(chosen.title)}</strong></p>
      <p>${esc(chosen.desc)}</p>
      <span class="trace-source">来源：${esc(chosen.source)}</span>
    </div>
    <div class="source-trace-box">
      <h5>${esc(otherLabel)} · ${esc(other.year)}</h5>
      <p><strong>${esc(other.title)}</strong></p>
      <p>${esc(other.desc)}</p>
      <span class="trace-source">来源：${esc(other.source)}</span>
    </div>
    <p class="small-note">点击“前往驿站”，回到对应的历史长卷，继续研读史料。</p>`;
  const stationId = chosen.stationId || null;
  openModal({
    title: `${chosen.year} · ${chosen.title}`,
    sub: `双时空对照 · ${pair.period}`,
    body,
    footer: `${stationId ? `<button type="button" class="btn btn-primary btn-sm" id="timelineGoStation">${icon('scroll')} 前往驿站</button>` : ''}<button type="button" class="btn btn-outline btn-sm" data-close-modal>关闭</button>`,
    onMount(panel) {
      const btn = panel.querySelector('#timelineGoStation');
      if (btn && stationId) btn.addEventListener('click', () => { closeModal(true); goToStation(stationId); });
    }
  });
}

/* ============================================================
   工具二：历史因果图谱
   ============================================================ */
function getGraphPositions() {
  const positions = {};
  GRAPH_NODES.forEach(n => {
    const def = GRAPH_DEFAULT_POSITIONS[n.id];
    const saved = state.graphPositions ? state.graphPositions[n.id] : null;
    positions[n.id] = saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)
      ? { x: saved.x, y: saved.y }
      : { x: def.x, y: def.y };
  });
  return positions;
}
function renderGraphView() {
  const positions = getGraphPositions();
  return `
  <section class="panel">
    <h2 class="section-title">历史因果图谱</h2>
    <p class="section-sub">拖动节点梳理因果位置，点击节点查看史料。图谱是一条理解线索，不是唯一答案。</p>
    <div class="graph-toolbar">
      <div class="graph-legend">
        <span><i></i>历史节点</span>
        <span><i class="gold"></i>手机可用下方方向键微调节点</span>
      </div>
      <button type="button" class="btn btn-outline btn-sm" id="graphReset">${icon('refresh')} 重置布局</button>
    </div>
    <div class="graph-move">
      <select id="graphNodeSelect" class="select" aria-label="选择要移动的节点">
        ${GRAPH_NODES.map(n => `<option value="${esc(n.id)}">${esc(n.num)} ${esc(n.title)}</option>`).join('')}
      </select>
      <div class="graph-move-pad" aria-label="移动选中节点">
        <button type="button" class="mini-btn up" data-graph-move="up" aria-label="上移">↑</button>
        <button type="button" class="mini-btn left" data-graph-move="left" aria-label="左移">←</button>
        <button type="button" class="mini-btn down" data-graph-move="down" aria-label="下移">↓</button>
        <button type="button" class="mini-btn right" data-graph-move="right" aria-label="右移">→</button>
      </div>
    </div>
    <div class="graph-shell" aria-label="历史因果图谱，可左右滑动">
      <div class="graph-canvas" id="graphCanvas">
        <svg class="graph-edges" id="graphEdges" aria-hidden="true"></svg>
        ${GRAPH_NODES.map(n => {
          const pos = positions[n.id];
          return `<div class="graph-node" data-node="${esc(n.id)}" tabindex="0" role="button" aria-label="${esc(n.num)} ${esc(n.title)}" style="left:${pos.x}px;top:${pos.y}px">
            <span class="gnum">${esc(n.num)}</span><span class="gtitle">${esc(n.title)}</span>
          </div>`;
        }).join('')}
      </div>
    </div>
    <p class="small-note" style="margin-top:8px">手机端可左右滑动查看整张图谱；按住节点拖动，轻点节点查看史料。你的布局会保存在本机。</p>
    <div class="notice" style="margin-top:8px"><span>${icon('info')}</span><span>因果链不是“因为 A 所以 B”的简单公式。试着在拖动节点时问自己：这一环为何会导向下一环？有没有别的可能？</span></div>
  </section>`;
}

function initGraph() {
  const canvas = document.getElementById('graphCanvas');
  const svg = document.getElementById('graphEdges');
  if (!canvas || !svg) return;
  const nodes = $$('.graph-node', canvas);
  const positions = getGraphPositions();
  const nodeById = new Map(nodes.map(n => [n.dataset.node, n]));

  function applyPositions() {
    nodes.forEach(node => {
      const id = node.dataset.node;
      const p = positions[id] || GRAPH_DEFAULT_POSITIONS[id];
      const x = clamp(p.x, 0, Math.max(0, canvas.clientWidth - node.offsetWidth));
      const y = clamp(p.y, 0, Math.max(0, canvas.clientHeight - node.offsetHeight));
      positions[id] = { x, y };
      node.style.left = `${x}px`;
      node.style.top = `${y}px`;
    });
  }
  function edgeT(halfW, halfH, dx, dy, pad) {
    const tx = Math.abs(dx) > 0.001 ? (halfW + pad) / Math.abs(dx) : Infinity;
    const ty = Math.abs(dy) > 0.001 ? (halfH + pad) / Math.abs(dy) : Infinity;
    return Math.min(tx, ty);
  }
  function drawEdges() {
    const metrics = {};
    nodes.forEach(n => {
      const id = n.dataset.node;
      const p = positions[id];
      metrics[id] = { x: p.x + n.offsetWidth / 2, y: p.y + n.offsetHeight / 2, w: n.offsetWidth, h: n.offsetHeight };
    });
    let html = `<defs><marker id="graphArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 Z" fill="#c8102e"/></marker></defs>`;
    GRAPH_EDGES.forEach(edge => {
      const a = metrics[edge.from], b = metrics[edge.to];
      if (!a || !b) return;
      let dx = b.x - a.x, dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      dx /= len; dy /= len;
      const ta = edgeT(a.w / 2, a.h / 2, dx, dy, 7);
      const tb = edgeT(b.w / 2, b.h / 2, dx, dy, 9);
      const x1 = a.x + dx * ta, y1 = a.y + dy * ta;
      const x2 = b.x - dx * tb, y2 = b.y - dy * tb;
      html += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#c8102e" stroke-opacity=".55" stroke-width="1.8" marker-end="url(#graphArrow)"/>`;
      const mx = (x1 + x2) / 2 - dy * 13;
      const my = (y1 + y2) / 2 + dx * 13;
      html += `<text class="graph-edge-label" x="${mx.toFixed(1)}" y="${my.toFixed(1)}" text-anchor="middle" dominant-baseline="middle">${esc(edge.label)}</text>`;
    });
    svg.innerHTML = html;
  }

  applyPositions();
  drawEdges();

  let drag = null;
  nodes.forEach(node => {
    const id = node.dataset.node;
    node.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      try { node.setPointerCapture(e.pointerId); } catch (err) {}
      const p = positions[id];
      drag = { id, node, startX: e.clientX, startY: e.clientY, origX: p.x, origY: p.y, moved: false };
      node.classList.add('is-dragging');
    });
    node.addEventListener('pointermove', e => {
      if (!drag || drag.node !== node) return;
      const dx = e.clientX - drag.startX, dy = e.clientY - drag.startY;
      if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      const x = clamp(drag.origX + dx, 0, Math.max(0, canvas.clientWidth - node.offsetWidth));
      const y = clamp(drag.origY + dy, 0, Math.max(0, canvas.clientHeight - node.offsetHeight));
      positions[id] = { x, y };
      node.style.left = `${x}px`;
      node.style.top = `${y}px`;
      drawEdges();
    });
    const endDrag = (e) => {
      if (!drag || drag.node !== node) return;
      const moved = drag.moved;
      const current = positions[id];
      drag = null;
      node.classList.remove('is-dragging');
      if (moved) {
        state.graphPositions[id] = { x: Math.round(current.x), y: Math.round(current.y) };
        saveState();
      } else {
        openGraphModal(id);
      }
    };
    node.addEventListener('pointerup', endDrag);
    node.addEventListener('pointercancel', endDrag);
    node.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGraphModal(id); }
    });
  });

  const onResize = () => { applyPositions(); drawEdges(); };
  window.addEventListener('resize', onResize);
  viewCleanups.push(() => window.removeEventListener('resize', onResize));

  /* 手机端：用下拉选择 + 方向键移动节点，不依赖拖拽手势 */
  window.__graphApi = {
    move(id, dir) {
      const node = nodeById.get(id);
      const pos = positions[id];
      if (!node || !pos) return;
      const step = 16;
      let x = pos.x, y = pos.y;
      if (dir === 'left') x -= step;
      if (dir === 'right') x += step;
      if (dir === 'up') y -= step;
      if (dir === 'down') y += step;
      x = clamp(x, 0, Math.max(0, canvas.clientWidth - node.offsetWidth));
      y = clamp(y, 0, Math.max(0, canvas.clientHeight - node.offsetHeight));
      positions[id] = { x, y };
      node.style.left = `${x}px`;
      node.style.top = `${y}px`;
      state.graphPositions[id] = { x: Math.round(x), y: Math.round(y) };
      saveState();
      drawEdges();
    }
  };
  viewCleanups.push(() => { delete window.__graphApi; });
}

function openGraphModal(nodeId) {
  const node = GRAPH_NODES.find(n => n.id === nodeId);
  if (!node) return;
  const body = `
    <div class="source-trace-box">
      <h5>节点 ${esc(node.num)}</h5>
      <p><strong class="font-serif" style="font-size:15px;color:var(--red-deep)">${esc(node.title)}</strong></p>
      <p>${esc(node.desc)}</p>
    </div>
    <div class="grid gap-2" style="grid-template-columns:1fr">
      <div class="source-trace-box"><h5>前因</h5><p>${esc(node.cause)}</p></div>
      <div class="source-trace-box"><h5>后果</h5><p>${esc(node.effect)}</p></div>
    </div>
    <p class="small-note">来源：${esc(node.source)}</p>`;
  openModal({
    title: node.title,
    sub: `历史因果图谱 · 节点 ${node.num}`,
    body,
    footer: `${node.stationId ? `<button type="button" class="btn btn-primary btn-sm" id="graphGoStation">${icon('scroll')} 前往相关驿站</button>` : ''}<button type="button" class="btn btn-outline btn-sm" data-close-modal>关闭</button>`,
    onMount(panel) {
      const btn = panel.querySelector('#graphGoStation');
      if (btn && node.stationId) btn.addEventListener('click', () => { closeModal(true); goToStation(node.stationId); });
    }
  });
}

/* ============================================================
   工具三：历史点亮地图
   ============================================================ */
function renderMapView() {
  const litCount = STATIONS.filter(s => isStationComplete(s.id)).length;
  const pins = STATIONS.map(s => {
    const lit = isStationComplete(s.id);
    const x = s.mapPos ? s.mapPos.x : 70;
    const y = s.mapPos ? s.mapPos.y : 40;
    return `<button type="button" class="map-pin ${lit ? 'is-lit' : ''} ${s.mapPos && s.mapPos.up ? 'is-up' : ''}" style="left:${x}%;top:${y}%"
        data-map-station="${s.id}" aria-label="${esc(stationLabel(s))}，${esc(s.location)}，${lit ? '已点亮' : '尚未点亮'}">
      <span class="pin-halo" aria-hidden="true"></span>
      <span class="pin-dot" aria-hidden="true">${s.num}</span>
      <span class="pin-label">${esc(s.location)}</span>
    </button>`;
  }).join('');

  return `
  <section class="panel">
    <div class="flex flex-wrap items-end justify-between gap-2">
      <div>
        <h2 class="section-title">历史点亮地图</h2>
        <p class="section-sub" style="margin-bottom:0">底图为自然资源部标准地图；十个研学点位以圆点叠加在图上，可放大查看。</p>
      </div>
      <span class="kbd-tip">${icon('spark')} 已点亮 ${litCount}/10</span>
    </div>

    <div class="map-stage">
      <div class="map-zoom-bar">
        <button type="button" class="map-zoom-btn" data-map-zoom="out" aria-label="缩小">−</button>
        <span class="map-zoom-value" id="mapZoomLabel">100%</span>
        <button type="button" class="map-zoom-btn" data-map-zoom="in" aria-label="放大">＋</button>
        <button type="button" class="btn btn-ghost btn-xs" data-map-zoom="reset">${icon('refresh')} 复位</button>
        <button type="button" class="btn btn-ghost btn-xs" data-map-zoom="full">${icon('eye')} 看大图</button>
      </div>
      <div class="map-viewport" id="mapViewport">
        <div class="map-canvas" id="mapCanvas" style="width:100%">
          <img src="${PHOTO_ASSETS.standardMap}" alt="中华人民共和国标准地图（含南海诸岛），审图号 GS(2019)1818号" draggable="false">
          <div class="map-pins" aria-label="研学点位">${pins}</div>
        </div>
      </div>
      <p class="map-figcaption">
        底图：中华人民共和国标准地图（横版，1:3000万），自然资源部监制，审图号 <strong>GS(2019)1818号</strong>，来源：中国政府网“中华人民共和国版图”。
        图上圆点为本应用叠加的教学标记（近似位置），未改动底图内容；对外发布请另行送审。
      </p>
    </div>

    <div class="map-legend">
      <span><i></i>尚未点亮</span>
      <span><i class="lit"></i>已点亮（完成对应驿站）</span>
      <span>${icon('info')} 点圆点查看史料，放大后可拖动查看</span>
    </div>

    <div class="map-coord-list" aria-label="研学地点票签">
      ${STATIONS.map(s => {
        const lit = isStationComplete(s.id);
        return `<button type="button" class="map-coord ${lit ? 'is-lit' : ''}" data-map-station="${s.id}" aria-label="${esc(stationLabel(s))}，${esc(s.location)}，${lit ? '已点亮' : '尚未点亮'}">
          <span class="map-coord-num">${pad2(s.num)}</span>
          <span class="map-coord-body">
            <span class="map-coord-name">${esc(s.location)}</span>
            <span class="map-coord-station">${esc(s.shortTitle)}</span>
          </span>
          <span class="map-coord-state">${lit ? icon('checkCircle') + ' 已点亮' : icon('pin') + ' 未点亮'}</span>
        </button>`;
      }).join('')}
    </div>
  </section>`;
}

/* 地图缩放：改变画布宽度，圆点按百分比随图缩放；放大后可拖动平移 */
const mapZoomState = { scale: 1, dragging: false, startX: 0, startY: 0, scrollLeft: 0, scrollTop: 0 };

function setMapZoom(scale) {
  const canvas = document.getElementById('mapCanvas');
  const viewport = document.getElementById('mapViewport');
  const label = document.getElementById('mapZoomLabel');
  if (!canvas || !viewport) return;
  const next = Math.max(1, Math.min(3, Number(scale.toFixed(2))));
  mapZoomState.scale = next;
  // 以视口中心为基准缩放，避免缩放后跳走
  const ratioX = viewport.scrollLeft + viewport.clientWidth / 2;
  const ratioY = viewport.scrollTop + viewport.clientHeight / 2;
  const prevW = canvas.clientWidth || 1;
  canvas.style.width = `${(next * 100).toFixed(0)}%`;
  const newW = canvas.clientWidth || 1;
  const k = newW / prevW;
  requestAnimationFrame(() => {
    viewport.scrollLeft = ratioX * k - viewport.clientWidth / 2;
    viewport.scrollTop = ratioY * k - viewport.clientHeight / 2;
  });
  if (label) label.textContent = `${Math.round(next * 100)}%`;
  viewport.classList.toggle('is-zoomed', next > 1.01);
}

function initMapZoom() {
  const viewport = document.getElementById('mapViewport');
  const canvas = document.getElementById('mapCanvas');
  if (!viewport || !canvas) return;
  const label = document.getElementById('mapZoomLabel');
  if (label) label.textContent = `${Math.round(mapZoomState.scale * 100)}%`;

  // 桌面端：放大后按住拖动平移
  const onDown = (e) => {
    if (mapZoomState.scale <= 1.01) return;
    if (e.target.closest('[data-map-station]')) return;
    mapZoomState.dragging = true;
    mapZoomState.startX = e.clientX;
    mapZoomState.startY = e.clientY;
    mapZoomState.scrollLeft = viewport.scrollLeft;
    mapZoomState.scrollTop = viewport.scrollTop;
    viewport.classList.add('is-dragging');
  };
  const onMove = (e) => {
    if (!mapZoomState.dragging) return;
    viewport.scrollLeft = mapZoomState.scrollLeft - (e.clientX - mapZoomState.startX);
    viewport.scrollTop = mapZoomState.scrollTop - (e.clientY - mapZoomState.startY);
  };
  const onUp = () => {
    mapZoomState.dragging = false;
    viewport.classList.remove('is-dragging');
  };
  viewport.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  viewport.addEventListener('dragstart', e => e.preventDefault());
  viewCleanups.push(() => {
    viewport.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
  });

  // 双击放大 / 缩小
  viewport.addEventListener('dblclick', (e) => {
    if (e.target.closest('[data-map-station]')) return;
    setMapZoom(mapZoomState.scale > 1.5 ? 1 : mapZoomState.scale + 0.6);
  });
}

function openMapModal(stationId) {
  const station = getStation(stationId);
  if (!station) return;
  const lit = isStationComplete(stationId);
  const excerpt = station.reading.excerpts[0];
  const body = `
    <div class="text-center" style="padding:2px 0 8px">
      ${lit ? badgeHtml(station, 'sm') : `<div class="lock-icon" style="display:inline-grid;place-items:center;width:58px;height:58px;border-radius:50%;border:1px dashed rgba(200,16,46,.24);background:rgba(212,175,55,.1);color:var(--gold);margin:4px auto">${icon('map')}</div>`}
      <p style="margin:8px 0 0;font-family:var(--font-serif);font-size:17px;font-weight:900;color:var(--red-deep)">${esc(station.title)}</p>
      <p style="margin:2px 0 0;color:var(--muted);font-size:12px">${esc(station.era)} · ${esc(station.location)} · ${lit ? '已点亮' : '尚未点亮'}</p>
    </div>
    <div class="source-trace-box">
      <h5>地点史料</h5>
      <p>${esc(station.reading.overview)}</p>
      ${excerpt ? `<p class="font-serif" style="color:#4a1d19">${esc(excerpt.label)}：${esc(excerpt.text)}</p><span class="trace-source">—— ${esc(excerpt.source)}</span>` : ''}
    </div>
    <p class="small-note">${lit ? '这个地点的光晕已点亮。点击“前往驿站”，可以重走这段历史长卷。' : '这个地点尚未点亮。完成对应驿站的全部探究任务后，金色光晕会自动亮起。'}</p>`;
  openModal({
    title: `${station.location} · ${station.shortTitle}`,
    sub: `历史点亮地图 · 驿站 ${pad2(station.num)}`,
    body,
    footer: `<button type="button" class="btn btn-primary btn-sm" id="mapGoStation">${icon('scroll')} 前往驿站长卷</button><button type="button" class="btn btn-outline btn-sm" data-close-modal>关闭</button>`,
    onMount(panel) {
      const btn = panel.querySelector('#mapGoStation');
      if (btn) btn.addEventListener('click', () => { closeModal(true); goToStation(station.id); });
    }
  });
}

function afterRenderWorkshop(sub) {
  if (sub === 'graph') initGraph();
  else if (sub === 'timeline' && state.ui && state.ui.matchMode === 'play') initMatchBoard();
  else if (sub === 'map') initMapZoom();
}
