/* ============================================================
   研学档案：思辨回顾集、我的研学笔记、认知看板与徽章收藏册
   ============================================================ */

function renderArchive(sub = 'review') {
  const active = ['review', 'notes', 'board'].includes(sub) ? sub : 'review';
  const tabs = [
    { id: 'review', label: '思辨回顾集', icon: 'compass', href: '#/archive/review' },
    { id: 'notes', label: '我的研学笔记', icon: 'book', href: '#/archive/notes' },
    { id: 'board', label: '认知看板与徽章收藏册', icon: 'award', href: '#/archive/board' }
  ];
  let content = '';
  if (active === 'review') content = renderReviewView();
  else if (active === 'notes') content = renderNotesView();
  else content = renderBoardView();
  return `
  <div class="grid gap-4" style="gap:16px">
    <header>
      <div class="eyebrow">LEARNING ARCHIVE</div>
      <div class="flex flex-wrap items-start justify-between gap-2">
        <h1 class="page-title">研学档案</h1>
        <div class="flex flex-wrap gap-1">
          <button type="button" class="btn btn-ghost btn-xs" data-reset-all-progress>${icon('refresh')} 重置进度</button>
          <button type="button" class="btn btn-ghost btn-xs" data-logout>退出登录</button>
        </div>
      </div>
      <p class="page-lead">研学档案收着三样东西：理解的转折、写下的思考、点亮的徽章。把偏差变成史料溯源的入口，把思考写成自己的研学手册。</p>
    </header>
    <div class="notice danger"><span>${icon('info')}</span><span><strong>温馨提示：</strong>清除浏览器缓存或者卸载 App，本地全部研学进度将会丢失。请及时在“我的研学笔记”中导出 TXT / PDF 手册。</span></div>
    <nav class="archive-tabs" aria-label="研学档案子页面">
      ${tabs.map(t => `<a href="${t.href}" class="archive-tab ${active === t.id ? 'is-active' : ''}">${icon(t.icon)}<span>${t.label}</span></a>`).join('')}
    </nav>
    ${content}
    ${renderUnlockPanel()}
  </div>`;
}

/* ---------- 通关码面板（紧凑） ---------- */
function renderUnlockPanel() {
  if (state.unlockedAll) {
    return `
    <section class="panel panel-slim">
      <div class="unlock-row">
        <span class="unlock-label"><span class="unlock-dot is-on"></span>通关码已启用</span>
        <span class="unlock-hint">全部驿站与拼图已解锁</span>
        <button type="button" class="btn btn-ghost btn-xs" data-relock-all>${icon('refresh')} 恢复按序</button>
      </div>
    </section>`;
  }
  return `
    <section class="panel panel-slim">
      <div class="unlock-row">
        <span class="unlock-label">${icon('lock')} 通关码</span>
        <input class="input unlock-input" data-unlock-code-input placeholder="请输入通关码" autocomplete="off" spellcheck="false" aria-label="通关码">
        <button type="button" class="btn btn-ghost btn-xs" data-unlock-code-submit>解锁全部</button>
        <span class="unlock-hint">一次解锁全部驿站与拼图</span>
      </div>
    </section>`;
}

/* ============================================================
   子页面 1：思辨回顾集
   ============================================================ */
function renderReviewView() {
  const filter = state.ui.reviewStation || 'all';
  const onlyOpen = !!state.ui.reviewOnlyOpen;
  const all = state.reviews.slice().sort((a, b) => (Number(a.clarified) - Number(b.clarified)) || ((b.updatedAt || 0) - (a.updatedAt || 0)));
  const list = all.filter(r => (filter === 'all' || r.stationId === filter) && (!onlyOpen || !r.clarified));
  const openCount = all.filter(r => !r.clarified).length;
  const clearedCount = all.filter(r => r.clarified).length;
  const filtering = filter !== 'all' || onlyOpen;
  const filterStation = filter !== 'all' ? getStation(filter) : null;

  return `
  <section class="panel">
    <div class="flex flex-wrap items-end justify-between gap-2">
      <div>
        <h2 class="section-title">思辨回顾集</h2>
        <p class="section-sub" style="margin-bottom:0">理解出现偏差的地方，往往正是史料还没读透的入口。每一条都留着溯源线索，回长卷再看一眼，就能往前走一步。</p>
      </div>
      <span class="kbd-tip">${icon('compass')} 共 ${all.length} 条 · 待厘清 ${openCount} 条${clearedCount ? ` · 已厘清 ${clearedCount} 条` : ''}</span>
    </div>

    ${all.length ? `<div class="filter-bar">
      <select id="reviewStationFilter" class="select" aria-label="按驿站筛选思辨回顾">
        <option value="all">全部驿站</option>
        ${STATIONS.map(s => `<option value="${s.id}" ${filter === s.id ? 'selected' : ''}>驿站 ${pad2(s.num)} · ${esc(s.shortTitle)}</option>`).join('')}
      </select>
      <button type="button" class="toggle-chip ${onlyOpen ? 'is-on' : ''}" data-toggle="reviewOnlyOpen">${icon('checkCircle')} 仅看待厘清</button>
      <span class="small-note">当前显示 ${list.length} / ${all.length} 条${filterStation ? `（${esc(filterStation.shortTitle)}）` : ''}${onlyOpen ? '（仅待厘清）' : ''}</span>
      ${filtering ? `<button type="button" class="btn btn-ghost btn-xs" data-reset-review-filter>查看全部</button>` : ''}
    </div>` : ''}

    ${list.length ? `<div class="grid gap-3" style="gap:12px">${list.map(reviewCardHtml).join('')}</div>`
      : emptyReviewHtml(all.length, filter, onlyOpen, filterStation, openCount, clearedCount)}
  </section>`;
}

function reviewCardHtml(r) {
  const station = getStation(r.stationId);
  return `<article class="review-card ${r.clarified ? 'is-clarified' : ''}" data-review-card="${esc(r.id)}">
    <div class="review-head">
      <span class="status-pill soft">${station ? `驿站 ${pad2(station.num)} · ${esc(station.shortTitle)}` : '研学'}</span>
      <span class="status-pill ${r.clarified ? 'done' : 'open'}">${r.clarified ? '已厘清' : '待厘清'}</span>
      <span class="small-note" style="margin-left:auto">${esc(fmtDateTime(r.updatedAt || r.createdAt))}</span>
    </div>
    <h3 class="review-title">${esc(r.title)}</h3>
    <p class="review-prompt">${esc(r.prompt)}</p>
    <div class="review-trace">
      <h5>史料溯源</h5>
      <p>${esc(r.explanation)}</p>
      ${r.trace && r.trace.length ? `<ul>${r.trace.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      ${r.source ? `<div class="review-source">来源：${esc(r.source)}</div>` : ''}
    </div>
    ${r.note ? `<div class="review-note"><strong>我的感悟：</strong>${esc(r.note)}</div>` : ''}
    <div class="review-actions">
      <button type="button" class="btn btn-outline btn-sm" data-review-scroll="${esc(r.stationId)}">${icon('scroll')} 回看长卷</button>
      <button type="button" class="btn btn-primary btn-sm" data-review-write="${esc(r.id)}">${icon('pen')} 写下感悟</button>
      <button type="button" class="btn btn-ghost btn-sm" data-review-clarify="${esc(r.id)}">${r.clarified ? `${icon('refresh')} 重新标为待厘清` : `${icon('check')} 标记已厘清`}</button>
    </div>
  </article>`;
}
function emptyReviewHtml(total, filter, onlyOpen, filterStation, openCount, clearedCount) {
  if (total > 0) {
    // 有记录，只是被筛选挡住了——告诉用户“挡在哪”，并给一条走得通的路
    const reasons = [];
    if (filterStation) reasons.push(`只选了「驿站 ${pad2(filterStation.num)} · ${esc(filterStation.shortTitle)}」`);
    if (onlyOpen) reasons.push('只显示待厘清的条目');
    const hasClearedHere = filterStation && clearedCount > 0;
    return `<div class="empty-state">
      <div class="empty-icon">${icon('compass')}</div>
      <h4>当前筛选下没有条目，但你的记录还在</h4>
      <p>${reasons.length ? `现在${reasons.join('，且')}，所以这一屏是空的。` : ''}${hasClearedHere ? '这一站的条目可能已经标记为“已厘清”了。' : ''}</p>
      <p class="small-note" style="margin-bottom:12px">全部 ${total} 条记录中，待厘清 ${openCount} 条、已厘清 ${clearedCount} 条。</p>
      <div class="flex flex-wrap justify-center gap-2">
        ${onlyOpen ? `<button type="button" class="btn btn-outline btn-sm" data-reset-review-only-open>${icon('checkCircle')} 关闭“仅看待厘清”</button>` : ''}
        ${filter !== 'all' ? `<button type="button" class="btn btn-outline btn-sm" data-reset-review-station>${icon('list')} 改看全部驿站</button>` : ''}
        <button type="button" class="btn btn-primary btn-sm" data-reset-review-filter>${icon('refresh')} 显示全部条目</button>
      </div>
    </div>`;
  }
  return `<div class="empty-state">
    <div class="empty-icon">${icon('compass')}</div>
    <h4>还没有需要回顾的思辨条目</h4>
    <p>在驿站的探究任务里，如果某一步的理解出现偏差，系统会把这条任务收进这里，并给出史料溯源线索；你也可以直接去驿站写下开放思考。</p>
    <button type="button" class="btn btn-primary btn-sm" data-nav="#/stations">前往驿站长廊</button>
  </div>`;
}

function resetReviewFilter() {
  state.ui.reviewStation = 'all';
  state.ui.reviewOnlyOpen = false;
  saveState();
  renderRoute({ preserveScroll: true });
}
function resetReviewStationOnly() {
  state.ui.reviewStation = 'all';
  saveState();
  renderRoute({ preserveScroll: true });
}
function resetReviewOnlyOpen() {
  state.ui.reviewOnlyOpen = false;
  saveState();
  renderRoute({ preserveScroll: true });
}
function toggleReviewClarified(reviewId) {
  const r = state.reviews.find(x => x.id === reviewId);
  if (!r) return;
  r.clarified = !r.clarified;
  r.clarifiedAt = r.clarified ? Date.now() : null;
  saveState();
  renderRoute({ preserveScroll: true });
  showToast(r.clarified ? '已标记为厘清，理解向前一步。' : '已重新标为待厘清。', r.clarified ? 'success' : '', 2200);
}
function openReviewNoteModal(reviewId) {
  const review = state.reviews.find(x => x.id === reviewId);
  if (!review) return;
  const existing = state.notes.find(n => n.kind === 'review' && n.reviewId === review.id);
  const current = review.note || existing?.content || '';
  openModal({
    title: '写下思辨感悟',
    sub: review.title,
    body: `
      <p class="small-note" style="margin-bottom:8px">不用写“正确答案”。可以写下：我原来怎么想，现在从哪条史料看到了新的理解，还有什么疑问。</p>
      <label class="field-label" for="reviewNoteTextarea">我的感悟</label>
      <textarea id="reviewNoteTextarea" class="textarea" maxlength="2000" placeholder="我原来以为……，重读史料后我发现……">${esc(current)}</textarea>
      <p class="small-note" style="margin-top:8px">保存后会同时进入“我的研学笔记”，并按本驿站分组。</p>`,
    footer: `<button type="button" class="btn btn-ghost btn-sm" data-close-modal>取消</button><button type="button" class="btn btn-primary btn-sm" id="saveReviewNoteBtn">${icon('save')} 保存感悟到笔记</button>`,
    onMount(panel) {
      panel.querySelector('#saveReviewNoteBtn').addEventListener('click', () => {
        const content = panel.querySelector('#reviewNoteTextarea').value.trim();
        if (!content) { showToast('写下一点感悟再保存吧。', 'warn', 2000); return; }
        const now = Date.now();
        review.note = content;
        review.noteUpdatedAt = now;
        let note = state.notes.find(n => n.kind === 'review' && n.reviewId === review.id);
        if (note) {
          note.content = content;
          note.updatedAt = now;
          note.stationId = review.stationId;
        } else {
          note = {
            id: `review-${review.id}`, stationId: review.stationId, taskId: `review-${review.taskId}`,
            reviewId: review.id, kind: 'review', title: `思辨感悟 · ${review.title}`,
            content, favorite: false, createdAt: now, updatedAt: now
          };
          state.notes.push(note);
        }
        saveState();
        closeModal(true);
        renderRoute({ preserveScroll: true });
        showToast('感悟已保存到研学笔记。', 'success');
      });
    }
  });
}

/* ============================================================
   子页面 2：我的研学笔记
   ============================================================ */
function groupNotesByStation(notes) {
  const map = new Map();
  getGroupOrder().forEach(id => map.set(id, []));
  notes.forEach(n => {
    let gid = n.stationId;
    if (gid !== 'general' && !getStation(gid)) gid = 'general';
    if (!map.has(gid)) map.set(gid, []);
    map.get(gid).push(n);
  });
  map.forEach(arr => arr.sort((a, b) => (Number(!!b.favorite) - Number(!!a.favorite)) || ((b.updatedAt || 0) - (a.updatedAt || 0))));
  return map;
}
function noteKindLabel(kind) {
  return { open: '来自驿站开放任务', manual: '手动新建', review: '来自思辨回顾集' }[kind] || '研学笔记';
}
function renderNotesView() {
  const favOnly = !!state.ui.notesFavOnly;
  const notes = state.notes.slice();
  const filtered = favOnly ? notes.filter(n => n.favorite) : notes;
  const groups = groupNotesByStation(filtered);
  const groupHtml = [];
  getGroupOrder().forEach(gid => {
    const list = groups.get(gid) || [];
    if (!list.length) return;
    groupHtml.push(`<div class="note-group">
      <div class="note-group-head">
        <h3 class="note-group-title">${esc(getGroupLabel(gid))}</h3>
        <span class="note-group-count">${list.length} 条</span>
      </div>
      ${list.map(noteCardHtml).join('')}
    </div>`);
  });
  return `
  <section class="panel">
    <div class="flex flex-wrap items-end justify-between gap-2">
      <div>
        <h2 class="section-title">我的研学笔记</h2>
        <p class="section-sub" style="margin-bottom:0">来源：驿站开放式思考任务一键保存，或手动新建。按驿站分组，可编辑、删除、收藏；离线导出《个人近现代史研学手册》。</p>
      </div>
      <span class="kbd-tip">${icon('book')} 共 ${notes.length} 条 · 收藏 ${notes.filter(n => n.favorite).length} 条</span>
    </div>

    <div class="notes-toolbar">
      <div class="notes-toolbar-group">
        <button type="button" class="btn btn-primary btn-sm" data-new-note>${icon('plus')} 新建笔记</button>
        <button type="button" class="btn btn-gold btn-sm" data-export="txt">${icon('download')} 导出 TXT 手册</button>
        <button type="button" class="btn btn-outline btn-sm" data-export="pdf">${icon('printer')} 导出 PDF 手册</button>
      </div>
      <button type="button" class="toggle-chip ${favOnly ? 'is-on' : ''}" data-toggle="notesFavOnly">${icon('star')} 仅看收藏</button>
    </div>

    ${groupHtml.length ? groupHtml.join('') : (notes.length ? `<div class="empty-state">
      <div class="empty-icon">${icon('star')}</div>
      <h4>还没有收藏的笔记</h4>
      <p>点击笔记右上角的星标，把最想反复回看的思考收藏起来。</p>
      <button type="button" class="btn btn-primary btn-sm" data-toggle="notesFavOnly">查看全部笔记</button>
    </div>` : `<div class="empty-state">
      <div class="empty-icon">${icon('pen')}</div>
      <h4>你的研学手册还是一张白纸</h4>
      <p>在驿站完成开放式思考任务，可以一键把笔记存入这里；也可以现在手动新建一条，写下你对近现代史的一个问题或感受。</p>
      <div class="flex flex-wrap justify-center gap-2">
        <button type="button" class="btn btn-primary btn-sm" data-new-note>${icon('plus')} 新建第一条笔记</button>
        <button type="button" class="btn btn-outline btn-sm" data-nav="#/stations">去驿站写开放笔记</button>
      </div>
    </div>`)}

    <div class="gold-rule"></div>
    <p class="small-note">导出内容包含：研学笔记、驿站认知卡片摘要、徽章收藏清单、历史艺术收藏卡与思辨回顾集。PDF 导出会打开系统打印面板，请选择“存储为 PDF”。若当前设备不支持打印，可先导出 TXT。</p>
  </section>`;
}
function noteCardHtml(n) {
  return `<article class="note-card ${n.favorite ? 'is-fav' : ''}">
    <div class="note-head">
      <div style="min-width:0">
        <h4 class="note-title">${esc(n.title)}</h4>
        <div class="note-meta">${esc(noteKindLabel(n.kind))} · 更新于 ${esc(fmtDateTime(n.updatedAt || n.createdAt))}</div>
      </div>
      <button type="button" class="note-fav-btn ${n.favorite ? 'is-fav' : ''}" data-note-fav="${esc(n.id)}" aria-label="${n.favorite ? '取消收藏' : '收藏笔记'}" aria-pressed="${n.favorite ? 'true' : 'false'}">${icon('star')}</button>
    </div>
    <p class="note-content">${esc(n.content)}</p>
    <div class="note-actions">
      <button type="button" class="btn btn-outline btn-xs" data-note-edit="${esc(n.id)}">${icon('edit')} 编辑</button>
      <button type="button" class="btn btn-ghost btn-xs" data-note-delete="${esc(n.id)}">${icon('trash')} 删除</button>
    </div>
  </article>`;
}
function toggleNoteFavorite(noteId) {
  const n = state.notes.find(x => x.id === noteId);
  if (!n) return;
  n.favorite = !n.favorite;
  n.updatedAt = Date.now();
  saveState();
  renderRoute({ preserveScroll: true });
  showToast(n.favorite ? '已收藏这条笔记。' : '已取消收藏。', '', 1800);
}
function deleteNote(noteId) {
  const n = state.notes.find(x => x.id === noteId);
  if (!n) return;
  showConfirm({
    title: '删除这条笔记？',
    message: `将删除「${esc(n.title)}」。删除后无法恢复，但不会影响已完成的驿站探究任务。`,
    confirmText: '确认删除',
    danger: true,
    onConfirm() {
      state.notes = state.notes.filter(x => x.id !== noteId);
      saveState();
      renderRoute({ preserveScroll: true });
      showToast('笔记已删除。', '', 1800);
    }
  });
}
function openNoteEditor(noteId = null, prefill = null) {
  const note = noteId ? state.notes.find(n => n.id === noteId) : null;
  if (noteId && !note) return;
  const currentStation = note ? (note.stationId || 'general') : (prefill && prefill.stationId ? prefill.stationId : 'general');
  const defaultTitle = note ? note.title : (prefill && prefill.title ? prefill.title : '');
  const defaultContent = note ? note.content : (prefill && prefill.content ? prefill.content : '');
  openModal({
    title: note ? '编辑研学笔记' : '新建研学笔记',
    sub: note ? '修改后会自动更新分组与导出内容。' : '可以绑定一个驿站，也可以放入“通识研学”。',
    body: `
      <div class="grid gap-3" style="gap:12px">
        <div>
          <label class="field-label" for="noteStation">归属驿站</label>
          <select id="noteStation" class="select">
            ${STATIONS.map(s => `<option value="${s.id}" ${currentStation === s.id ? 'selected' : ''}>驿站 ${pad2(s.num)} · ${esc(s.title)}</option>`).join('')}
            <option value="general" ${currentStation === 'general' ? 'selected' : ''}>通识研学（不绑定驿站）</option>
          </select>
        </div>
        <div>
          <label class="field-label" for="noteTitle">笔记标题</label>
          <input id="noteTitle" class="input" type="text" maxlength="80" placeholder="给这段思考起一个标题" value="${esc(defaultTitle)}">
        </div>
        <div>
          <label class="field-label" for="noteContent">笔记内容</label>
          <textarea id="noteContent" class="textarea" maxlength="5000" placeholder="写下你的理解、疑问或感悟……">${esc(defaultContent)}</textarea>
        </div>
        <label class="flex items-center gap-2 text-sm" style="cursor:pointer"><input id="noteFav" type="checkbox" ${note?.favorite ? 'checked' : ''}> <span>收藏这条笔记（置顶显示）</span></label>
      </div>`,
    footer: `<button type="button" class="btn btn-ghost btn-sm" data-close-modal>取消</button><button type="button" class="btn btn-primary btn-sm" id="saveNoteEditorBtn">${icon('save')} 保存笔记</button>`,
    onMount(panel) {
      panel.querySelector('#saveNoteEditorBtn').addEventListener('click', () => {
        const stationId = panel.querySelector('#noteStation').value || 'general';
        const title = panel.querySelector('#noteTitle').value.trim();
        const content = panel.querySelector('#noteContent').value.trim();
        const favorite = !!panel.querySelector('#noteFav').checked;
        if (!title) { showToast('先给笔记起一个标题吧。', 'warn', 2000); return; }
        if (!content) { showToast('写下一点内容再保存。', 'warn', 2000); return; }
        const now = Date.now();
        if (note) {
          note.stationId = stationId;
          note.title = title;
          note.content = content;
          note.favorite = favorite;
          note.updatedAt = now;
        } else {
          state.notes.push({
            id: `manual-${now}-${Math.random().toString(36).slice(2, 7)}`,
            stationId, taskId: null, kind: 'manual', title, content, favorite, createdAt: now, updatedAt: now
          });
        }
        saveState();
        closeModal(true);
        renderRoute({ preserveScroll: true });
        showToast(note ? '笔记已更新。' : '笔记已保存。', 'success');
      });
    }
  });
}

/* ============================================================
   子页面 3：认知看板与徽章收藏册
   ============================================================ */
function computeMetrics() {
  const totalCards = STATIONS.reduce((n, s) => n + s.scroll.length, 0);
  const viewedCards = STATIONS.reduce((n, s) => n + state.stations[s.id].viewedCards.length, 0);
  const completed = STATIONS.filter(s => isStationComplete(s.id)).length;
  const logicTypes = ['categorize', 'causal', 'order', 'choice'];
  let logicTotal = 0, logicDone = 0;
  STATIONS.forEach(s => s.tasks.forEach(t => {
    if (!logicTypes.includes(t.type)) return;
    logicTotal++;
    if (state.stations[s.id].tasks[t.id]?.completed) logicDone++;
  }));
  const notes = state.notes.length;
  const reviews = state.reviews.length;
  const clarified = state.reviews.filter(r => r.clarified).length;
  const values = [
    Math.round(viewedCards / totalCards * 100),
    Math.round(completed / STATIONS.length * 100),
    Math.round(logicDone / logicTotal * 100),
    Math.min(100, Math.round(notes * 7 + clarified * 5))
  ];
  return {
    values, totalCards, viewedCards, completed, logicTotal, logicDone, notes, reviews, clarified,
    badges: STATIONS.filter(s => state.badges[s.id]).length,
    artCards: PUZZLES.filter(p => state.cards[p.id]).length
  };
}
function dimensionLevel(v) {
  if (v >= 85) return '融通';
  if (v >= 60) return '深耕';
  if (v >= 30) return '渐入';
  return '初探';
}
function renderRadarSvg(values) {
  const cx = 180, cy = 160, r = 98;
  const labels = ['史料研读', '时代背景', '因果逻辑', '思辨感悟'];
  const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
  const pt = (angle, radius) => `${(cx + Math.cos(angle) * radius).toFixed(1)},${(cy + Math.sin(angle) * radius).toFixed(1)}`;
  const rings = [0.25, 0.5, 0.75, 1].map(k => `<polygon points="${angles.map(a => pt(a, r * k)).join(' ')}" fill="none" stroke="rgba(212,175,55,${k === 1 ? '.7' : '.32'})" stroke-width="${k === 1 ? 1.6 : 1}"/>`).join('');
  const axes = angles.map(a => `<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(a) * r).toFixed(1)}" y2="${(cy + Math.sin(a) * r).toFixed(1)}" stroke="rgba(200,16,46,.18)" stroke-width="1"/>`).join('');
  const dataPts = values.map((v, i) => pt(angles[i], r * clamp(v, 0, 100) / 100));
  const labelEls = labels.map((label, i) => {
    const lr = r + 24;
    const x = cx + Math.cos(angles[i]) * lr;
    const y = cy + Math.sin(angles[i]) * lr + (i === 0 ? -4 : i === 2 ? 8 : 4);
    return `<text class="radar-axis-label" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle">${label}</text>`;
  }).join('');
  const dots = dataPts.map(p => { const [x, y] = p.split(','); return `<circle cx="${x}" cy="${y}" r="3.6" fill="#fff8e5" stroke="#c8102e" stroke-width="2"/>`; }).join('');
  return `<svg class="radar-svg" viewBox="0 0 360 330" role="img" aria-label="研学足迹雷达图：史料研读、时代背景理解、因果逻辑梳理、历史思辨感悟">
    ${rings}${axes}
    <polygon points="${dataPts.join(' ')}" fill="rgba(200,16,46,.18)" stroke="#c8102e" stroke-width="2.4" stroke-linejoin="round"/>
    ${dots}${labelEls}
  </svg>`;
}
function renderBoardView() {
  const m = computeMetrics();
  const dims = [
    { name: '史料研读', value: m.values[0], desc: `已阅 ${m.viewedCards}/${m.totalCards} 张长卷史料卡。每走近一张史料，就多一分对历史现场的感知。` },
    { name: '时代背景理解', value: m.values[1], desc: `已完成 ${m.completed}/10 个驿站的研学。把事件放回时代条件中，理解会更立体。` },
    { name: '因果逻辑梳理', value: m.values[2], desc: `已完成 ${m.logicDone}/${m.logicTotal} 项逻辑探究（分类、排序、因果链、史料辨析）。` },
    { name: '历史思辨感悟', value: m.values[3], desc: `${m.notes} 条研学笔记 · ${m.clarified}/${m.reviews} 条思辨已厘清。写下自己的话，历史才真正与你相遇。` }
  ];
  return `
  <div class="grid gap-4" style="gap:16px">
    <section class="grid grid-cols-2 md:grid-cols-5 gap-2.5" aria-label="研学统计">
      <div class="stat-card"><div class="stat-value">${m.completed}<span style="font-size:14px;color:var(--muted);font-weight:600"> / 10</span></div><div class="stat-label">完成驿站</div></div>
      <div class="stat-card"><div class="stat-value">${m.notes}</div><div class="stat-label">研学笔记</div></div>
      <div class="stat-card"><div class="stat-value">${m.reviews}</div><div class="stat-label">思辨回顾条目</div></div>
      <div class="stat-card"><div class="stat-value">${m.badges}<span style="font-size:14px;color:var(--muted);font-weight:600"> / 10</span></div><div class="stat-label">收藏徽章</div></div>
      <div class="stat-card"><div class="stat-value">${m.artCards}<span style="font-size:14px;color:var(--muted);font-weight:600"> / 9</span></div><div class="stat-label">历史艺术卡</div></div>
    </section>

    <section class="panel">
      <div class="eyebrow">LEARNING FOOTPRINT</div>
      <h2 class="section-title" style="margin-top:4px">研学足迹雷达</h2>
      <p class="section-sub">四个维度呈现你的研读、探究与记录轨迹，随研学逐步生长。</p>
      <div class="radar-wrap">
        <div>
          ${renderRadarSvg(m.values)}
          <p class="radar-footnote">图形会随着你的研读、笔记与思辨逐步生长。</p>
        </div>
        <div class="dimension-list">
          ${dims.map(d => `<div class="dimension-item">
            <div class="dimension-top"><span class="dimension-name">${d.name}</span><span class="dimension-level">${dimensionLevel(d.value)}</span></div>
            <div class="dimension-bar"><i style="width:${Math.max(2, d.value)}%"></i></div>
            <p class="dimension-desc">${esc(d.desc)}</p>
          </div>`).join('')}
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="flex flex-wrap items-end justify-between gap-2">
        <div><h2 class="section-title">徽章收藏册</h2><p class="section-sub" style="margin-bottom:0">完成一个驿站，点亮一枚研学徽章。点击已点亮的徽章，回看认知卡片。</p></div>
        <span class="small-note">${m.badges}/10 已收藏</span>
      </div>
      <div class="badge-grid">
        ${STATIONS.map(s => {
          const unlocked = !!state.badges[s.id];
          return `<button type="button" class="badge-cell ${unlocked ? '' : 'is-locked'}" data-show-badge="${s.id}" aria-label="${esc(s.badge.name)}${unlocked ? '，已收藏' : '，未点亮'}">
            ${badgeHtml(s, 'sm', !unlocked)}
            <span class="badge-name">${unlocked ? esc(s.badge.name) : '待点亮'}</span>
            <span class="badge-sub">${unlocked ? '点击回看认知卡片' : `完成驿站 ${pad2(s.num)}`}</span>
          </button>`;
        }).join('')}
      </div>
    </section>

    <section class="panel">
      <div class="flex flex-wrap items-end justify-between gap-2">
        <div><h2 class="section-title">历史艺术收藏卡</h2><p class="section-sub" style="margin-bottom:0">完成拼图复原，解锁对应历史艺术收藏卡。每一张卡，都是一次历史情感的升华。</p></div>
        <span class="small-note">${m.artCards}/9 已解锁</span>
      </div>
      <div class="art-grid">
        ${PUZZLES.map(p => {
          const unlocked = !!state.cards[p.id];
          const art = getPuzzleArt(p);
          return `<button type="button" class="art-cell ${unlocked ? '' : 'is-locked'}" data-show-art="${p.id}" aria-label="${esc(p.title)}${unlocked ? '，已解锁' : '，未解锁'}">
            <img src="${art}" alt="${esc(p.title)} 示意图" loading="lazy">
            ${unlocked ? '' : `<span class="art-lock">${icon('lock')}</span>`}
            <span class="art-caption"><span class="art-name">${esc(p.shortTitle)}</span><span class="art-sub">${unlocked ? '已解锁 · 点击查看' : `完成拼图 ${pad2(p.num)}`}</span></span>
          </button>`;
        }).join('')}
      </div>
    </section>

    <section class="notice"><span>${icon('info')}</span><span>认知看板是你回望研学足迹的一面镜子：读了多少史料，写了多少思考，厘清了多少疑惑。</span></section>
  </div>`;
}

/* 认知卡片单独查看（驿站完成区与徽章册均可调用） */
function showCognitionModal(stationId) {
  const station = getStation(stationId);
  if (!station) return;
  if (!isStationComplete(stationId)) { showToast('完成本驿站后即可查看认知卡片。', 'warn', 2000); return; }
  openModal({
    title: '研学认知卡片',
    sub: `${stationLabel(station)} · ${station.era}`,
    size: 'wide',
    body: cognitionCardHtml(station),
    footer: `<button type="button" class="btn btn-ghost btn-sm" data-close-modal>关闭</button><button type="button" class="btn btn-gold btn-sm" id="cognitionSaveBtn">${icon('download')} 保存为图片</button>`,
    onMount(panel) {
      panel.querySelector('#cognitionSaveBtn').addEventListener('click', () => saveCognitionCard(station.id));
    }
  });
}

/* ============================================================
   离线导出《个人近现代史研学手册》
   ============================================================ */
function buildManualData() {
  return {
    generatedAt: Date.now(),
    completedStations: STATIONS.filter(s => isStationComplete(s.id)),
    badges: STATIONS.filter(s => state.badges[s.id]),
    artCards: PUZZLES.filter(p => state.cards[p.id]),
    notes: state.notes.slice(),
    reviews: state.reviews.slice().sort((a, b) => (Number(a.clarified) - Number(b.clarified)) || ((b.updatedAt || 0) - (a.updatedAt || 0)))
  };
}
function buildManualText() {
  const m = buildManualData();
  const lines = [];
  lines.push('个人近现代史研学手册');
  lines.push('近代史沉浸式研学 Web-App');
  lines.push(`生成时间：${fmtDateTime(m.generatedAt)}`);
  lines.push('');
  lines.push('【使用说明】');
  lines.push('本手册由本机离线研学数据生成，仅用于个人学习回望。');
  lines.push('温馨提示：清除浏览器缓存或者卸载 App，本地全部研学进度将会丢失，请及时导出保存。');
  lines.push('');
  lines.push('【研学足迹】');
  lines.push(`完成驿站：${m.completedStations.length}/10`);
  lines.push(`研学笔记：${m.notes.length} 条`);
  lines.push(`思辨回顾：${m.reviews.length} 条（已厘清 ${m.reviews.filter(r => r.clarified).length} 条）`);
  lines.push(`收藏徽章：${m.badges.length}/10`);
  lines.push(`历史艺术收藏卡：${m.artCards.length}/9`);
  lines.push('');

  lines.push('一、研学笔记');
  lines.push('------------------------------');
  const groups = groupNotesByStation(m.notes);
  let noteCount = 0;
  getGroupOrder().forEach(gid => {
    const list = groups.get(gid) || [];
    if (!list.length) return;
    lines.push(`【${getGroupLabel(gid)}】`);
    list.forEach(n => {
      noteCount++;
      lines.push(`${noteCount}. ${n.title}${n.favorite ? '（收藏）' : ''}`);
      lines.push(`   来源：${noteKindLabel(n.kind)} · 更新于 ${fmtDateTime(n.updatedAt || n.createdAt)}`);
      String(n.content || '').split(/\r?\n/).forEach(line => lines.push(`   ${line}`));
      lines.push('');
    });
  });
  if (!noteCount) lines.push('暂无研学笔记。');
  lines.push('');

  lines.push('二、驿站认知卡片摘要');
  lines.push('------------------------------');
  if (!m.completedStations.length) lines.push('暂无已完成驿站。');
  m.completedStations.forEach(s => {
    lines.push(`■ 驿站 ${pad2(s.num)} · ${s.title}（${s.era} · ${s.location}）`);
    lines.push(`   研学徽章：${s.badge.name}`);
    lines.push(`   核心理解：${s.card.takeaway}`);
    lines.push(`   因果线索：${s.card.logic}`);
    lines.push(`   关键词：${s.card.keywords.join(' / ')}`);
    lines.push('');
  });

  lines.push('三、徽章收藏清单');
  lines.push('------------------------------');
  if (!m.badges.length) lines.push('暂无已点亮徽章。');
  m.badges.forEach((s, i) => lines.push(`${i + 1}. ${s.badge.name} —— 驿站 ${pad2(s.num)} · ${s.title}（点亮于 ${fmtDateOnly(state.badges[s.id]?.unlockedAt)}）`));
  lines.push('');

  lines.push('四、历史艺术收藏卡');
  lines.push('------------------------------');
  if (!m.artCards.length) lines.push('暂无已解锁历史艺术收藏卡。');
  m.artCards.forEach((p, i) => {
    lines.push(`${i + 1}. ${p.title}（${p.year} · ${p.location}）`);
    lines.push(`   历史评述：${p.commentary}`);
  });
  lines.push('');

  lines.push('五、思辨回顾集');
  lines.push('------------------------------');
  if (!m.reviews.length) lines.push('暂无思辨回顾条目。');
  m.reviews.forEach((r, i) => {
    const station = getStation(r.stationId);
    lines.push(`${i + 1}. [${r.clarified ? '已厘清' : '待厘清'}] ${r.title}（${station ? stationLabel(station) : '研学'}）`);
    lines.push(`   任务：${r.prompt}`);
    lines.push(`   史料溯源：${r.explanation}`);
    if (r.source) lines.push(`   来源：${r.source}`);
    if (r.note) lines.push(`   我的感悟：${r.note}`);
    lines.push('');
  });

  lines.push('------------------------------');
  lines.push('近代史沉浸式研学 Web-App · 在史料中行走，在思辨中抵达。');
  return lines.join('\n');
}
function buildManualHTML() {
  const m = buildManualData();
  const groups = groupNotesByStation(m.notes);
  const noteSections = [];
  getGroupOrder().forEach(gid => {
    const list = groups.get(gid) || [];
    if (!list.length) return;
    noteSections.push(`<h3>${esc(getGroupLabel(gid))}</h3>`);
    list.forEach(n => {
      noteSections.push(`<div class="print-note"><h4>${esc(n.title)}${n.favorite ? ' · 收藏' : ''}</h4><div class="pm">${esc(noteKindLabel(n.kind))} · 更新于 ${esc(fmtDateTime(n.updatedAt || n.createdAt))}</div><p>${esc(n.content)}</p></div>`);
    });
  });
  const cognitionSections = m.completedStations.map(s => `<div class="print-card"><h4>驿站 ${pad2(s.num)} · ${esc(s.title)}</h4><p>${esc(s.era)} · ${esc(s.location)} · ${esc(s.badge.name)}</p><p><strong>核心理解：</strong>${esc(s.card.takeaway)}</p><p><strong>因果线索：</strong>${esc(s.card.logic)}</p><p><strong>关键词：</strong>${esc(s.card.keywords.join(' / '))}</p></div>`).join('');
  const badgeList = m.badges.length ? `<ul class="print-list">${m.badges.map(s => `<li>${esc(s.badge.name)} —— 驿站 ${pad2(s.num)} · ${esc(s.title)}（点亮于 ${esc(fmtDateOnly(state.badges[s.id]?.unlockedAt))}）</li>`).join('')}</ul>` : '<p>暂无已点亮徽章。</p>';
  const artList = m.artCards.length ? `<ul class="print-list">${m.artCards.map(p => `<li><strong>${esc(p.title)}</strong>（${esc(p.year)} · ${esc(p.location)}）<br>${esc(p.commentary)}</li>`).join('')}</ul>` : '<p>暂无已解锁历史艺术收藏卡。</p>';
  const reviewList = m.reviews.length ? m.reviews.map(r => {
    const station = getStation(r.stationId);
    return `<div class="print-card"><h4>[${r.clarified ? '已厘清' : '待厘清'}] ${esc(r.title)}</h4><p>${esc(station ? stationLabel(station) : '研学')} · ${esc(fmtDateTime(r.updatedAt || r.createdAt))}</p><p><strong>任务：</strong>${esc(r.prompt)}</p><p><strong>史料溯源：</strong>${esc(r.explanation)}</p>${r.source ? `<p><strong>来源：</strong>${esc(r.source)}</p>` : ''}${r.note ? `<p><strong>我的感悟：</strong>${esc(r.note)}</p>` : ''}</div>`;
  }).join('') : '<p>暂无思辨回顾条目。</p>';

  return `
  <div class="print-cover">
    <div class="seal">近代史</div>
    <h1>个人近现代史研学手册</h1>
    <p>近代史沉浸式研学 Web-App · 离线导出</p>
    <p>生成时间：${esc(fmtDateTime(m.generatedAt))}</p>
    <p style="margin-top:8mm">完成驿站 ${m.completedStations.length}/10 · 研学笔记 ${m.notes.length} 条<br>思辨回顾 ${m.reviews.length} 条 · 徽章 ${m.badges.length}/10 · 历史艺术卡 ${m.artCards.length}/9</p>
    <p style="margin-top:10mm;color:#8f0b20">在史料中行走，在思辨中抵达。</p>
  </div>
  <div class="print-section">
    <h2>一、研学笔记</h2>
    ${noteSections.length ? noteSections.join('') : '<p>暂无研学笔记。</p>'}
    <h2>二、驿站认知卡片摘要</h2>
    ${cognitionSections || '<p>暂无已完成驿站。</p>'}
    <h2>三、徽章收藏清单</h2>
    ${badgeList}
    <h2>四、历史艺术收藏卡</h2>
    ${artList}
    <h2>五、思辨回顾集</h2>
    ${reviewList}
    <div class="print-footer">本手册由本机离线研学数据生成，仅用于个人学习回望。清除浏览器缓存或卸载 App 会导致本地进度丢失，请妥善保存导出文件。</div>
  </div>`;
}
function exportManualTXT() {
  try {
    const text = buildManualText();
    const blob = new Blob(['\ufeff' + text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `个人近现代史研学手册_${fmtDateOnly(Date.now())}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast('《个人近现代史研学手册》TXT 已导出。', 'success', 2400);
  } catch (err) {
    showToast('TXT 导出失败，请检查浏览器下载权限。', 'warn', 2400);
  }
}
function exportManualPDF() {
  const root = document.getElementById('printRoot');
  if (!root) return;
  root.innerHTML = buildManualHTML();
  showToast('研学手册已生成，请在打印面板选择“存储为 PDF”。', 'success', 3600);
  const cleanup = () => { root.innerHTML = ''; };
  window.addEventListener('afterprint', cleanup, { once: true });
  setTimeout(() => {
    try { window.print(); } catch (err) { showToast('当前浏览器不支持打印，请改用 TXT 导出。', 'warn', 2600); }
  }, 180);
}

function afterRenderArchive(sub) {
  // 认知看板由内联 SVG 呈现，无需额外初始化；保留钩子便于后续扩展。
}
