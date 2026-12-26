/* ============================================================
   首页、驿站长廊、驿站研学流程、拼图模块
   ============================================================ */

const HERO_MOUNTAIN = `<svg class="hero-mountain" viewBox="0 0 1200 180" preserveAspectRatio="none" aria-hidden="true"><path d="M0 160 L90 110 L170 135 L260 70 L350 130 L450 90 L540 145 L650 64 L740 128 L850 86 L950 138 L1050 78 L1130 120 L1200 96 L1200 180 L0 180Z" fill="#f0d98a"/><path d="M0 180 L140 132 L240 158 L340 118 L470 166 L590 120 L700 162 L840 124 L960 168 L1080 128 L1200 150 L1200 180Z" fill="#5a0612" opacity=".7"/></svg>`;

function storageWarningHtml() {
  return `<div class="notice danger"><span>${icon('info')}</span><span><strong>温馨提示：</strong>清除浏览器缓存或者卸载 App，本地全部研学进度将会丢失。建议在“研学档案 → 我的研学笔记”中定期导出《个人近现代史研学手册》。</span></div>`;
}

/* ============================================================
   首页
   ============================================================ */
function renderHome() {
  const completed = STATIONS.filter(s => isStationComplete(s.id)).length;
  const cont = getContinueStation();
  const badgeCount = STATIONS.filter(s => state.badges[s.id]).length;
  const cardCount = PUZZLES.filter(p => state.cards[p.id]).length;
  const started = completed > 0 || state.notes.length > 0 || state.reviews.length > 0;
  return `
  <div class="grid gap-5" style="gap:18px">
    <section class="hero">
      ${HERO_MOUNTAIN}
      <div class="hero-content">
        <div class="flex flex-wrap items-center gap-2" style="margin-bottom:12px">
          <span class="hero-seal seal-wide">近代史</span>
          <span class="hero-chip">${icon('globe')} 网页端 · 在线研学</span>
        </div>
        <div class="eyebrow on-dark">IMMERSIVE HISTORY STUDIO</div>
        <h1 class="hero-title">近代史沉浸式研学</h1>
        <p class="hero-sub">在史料中行走，在思辨中抵达。十个历史驿站、九套历史拼图、三件认知工具，邀你沿着《中国近现代史纲要》的脉络，理解历史为何如此发生。</p>
        <div class="flex flex-wrap gap-2.5" style="margin-top:20px">
          <button type="button" class="btn btn-gold" data-nav="#/station/${cont.id}">${started ? `继续研学 · ${esc(cont.shortTitle)}` : '开始第一站'} ${icon('arrowRight')}</button>
          <a href="#/stations" class="btn btn-dark-outline">浏览驿站长廊</a>
        </div>
      </div>
    </section>

    <section class="grid grid-cols-2 md:grid-cols-4 gap-2.5" aria-label="研学足迹概览">
      <div class="stat-card"><div class="stat-value">${completed}<span style="font-size:14px;color:var(--muted);font-weight:600"> / 10</span></div><div class="stat-label">已研学驿站</div></div>
      <div class="stat-card"><div class="stat-value">${state.notes.length}<span style="font-size:14px;color:var(--muted);font-weight:600"> 条</span></div><div class="stat-label">研学笔记</div></div>
      <div class="stat-card"><div class="stat-value">${state.reviews.length}<span style="font-size:14px;color:var(--muted);font-weight:600"> 条</span></div><div class="stat-label">思辨回顾</div></div>
      <div class="stat-card"><div class="stat-value">${badgeCount}<span style="font-size:14px;color:var(--muted);font-weight:600"> / 10</span></div><div class="stat-label">收藏徽章</div></div>
    </section>
    <p class="small-note" style="margin-top:-4px">${icon('globe')} 研学进度只缓存在你本机的浏览器里，不上传服务器，也不进入网站仓库；换设备或清除缓存后需重新开始，重要内容请及时导出手册。</p>

    <section class="panel panel-corner">
      <div class="flex flex-wrap items-end justify-between gap-2">
        <div>
          <div class="eyebrow">LEARNING PATH</div>
          <h2 class="section-title" style="margin-top:4px">研学路径</h2>
        </div>
        <span class="small-note">已完成 ${completed}/10 站 · 历史艺术收藏卡 ${cardCount}/9</span>
      </div>
      <p class="section-sub">十个驿站，一条从山河沉沦到复兴征程的历史线索。按顺序解锁，每一站都从史料出发。</p>
      <div class="home-path">
        ${STATIONS.map(s => {
          const locked = !isStationUnlocked(s.id);
          const done = isStationComplete(s.id);
          return `<a href="#/station/${s.id}" class="home-path-item ${locked ? 'is-locked' : ''} ${done ? 'is-done' : ''}" data-goto-station="${s.id}" aria-disabled="${locked}">
            <span class="home-path-num">STATION ${pad2(s.num)}</span>
            <span class="home-path-title">${esc(s.shortTitle)}</span>
            <span class="home-path-era">${esc(s.era)}</span>
            <span class="home-path-state">${done ? icon('checkCircle') + ' 已研学' : locked ? icon('lock') + ' 未解锁' : icon('arrowRight') + ' 可进入'}</span>
          </a>`;
        }).join('')}
      </div>
    </section>

    <section class="panel">
      <div class="eyebrow">HOW TO LEARN</div>
      <h2 class="section-title" style="margin-top:4px">一站研学，四步沉浸</h2>
      <p class="section-sub">先建立整体印象，再回到史料本身，最后把理解写成自己的话。</p>
      <div class="method-grid">
        <div class="method-card"><span class="m-icon">${icon('volume')}</span><h4>提要聆听</h4><p>听一遍本驿站旁白，先搭起时间与事件的骨架。</p></div>
        <div class="method-card"><span class="m-icon">${icon('scroll')}</span><h4>长卷漫游</h4><p>向下滑动，一屏一章，插图与史料一起展开。</p></div>
        <div class="method-card"><span class="m-icon">${icon('book')}</span><h4>史料研读</h4><p>回到教材原文与史料，理解事件的前因后果。</p></div>
        <div class="method-card"><span class="m-icon">${icon('compass')}</span><h4>思辨探究</h4><p>分类、排序、构建因果链，或写下你的开放思考。</p></div>
      </div>
    </section>

    <section class="panel panel-corner">
      <div class="flex items-start gap-3" style="gap:14px">
        <div class="badge-medal sm" style="flex:0 0 auto">研</div>
        <div style="min-width:0">
          <div class="eyebrow">QUICK START</div>
          <h2 class="section-title" style="margin-top:4px">怎么开始</h2>
          <p class="text-muted" style="margin:0;font-size:13.5px;line-height:1.85">从驿站长廊的第一站走起，向下滑动读完每一段长卷；驿站全部探究完成后，拼图与下一站会依次解锁，笔记与邮章都收在研学档案里。</p>
          <div class="grid gap-2" style="margin-top:12px">
            <div class="flex items-start gap-2 text-sm"><span class="text-gold">${icon('scroll')}</span><span>长卷一屏一章，滑到底再滑下一屏，右上角会记下已阅进度。</span></div>
            <div class="flex items-start gap-2 text-sm"><span class="text-gold">${icon('compass')}</span><span>探究卡壳时，点任务下方的「直接显示答案」对照参考结论。</span></div>
            <div class="flex items-start gap-2 text-sm"><span class="text-gold">${icon('archive')}</span><span>想法存进笔记，随时在“研学档案”里导出《个人近现代史研学手册》。</span></div>
          </div>
        </div>
      </div>
    </section>

    ${storageWarningHtml()}
  </div>`;
}

/* ============================================================
   驿站长廊
   ============================================================ */
function renderStations() {
  const completed = STATIONS.filter(s => isStationComplete(s.id)).length;
  const pct = Math.round(completed / STATIONS.length * 100);
  return `
  <div class="grid gap-4" style="gap:16px">
    <header>
      <div class="eyebrow">STATION CORRIDOR</div>
      <h1 class="page-title">驿站长廊</h1>
      <p class="page-lead">十个驿站按历史时序展开，完成上一站全部探究任务后，下一站自动解锁。每一站都是一段可以向下走进去的历史。</p>
    </header>

    <section class="panel panel-soft">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div><strong class="font-serif text-red">研学进度</strong><span class="small-note" style="margin-left:8px">已完成 ${completed}/10 站</span></div>
        <span class="small-note">九套拼图分别对应驿站 02—10；驿站 01 为序章</span>
      </div>
      <div style="height:8px;margin-top:10px;border-radius:999px;background:rgba(200,16,46,.08);overflow:hidden">
        <div style="height:100%;width:${pct}%;border-radius:999px;background:linear-gradient(90deg,var(--gold),var(--red));transition:width .6s ease"></div>
      </div>
    </section>

    <div class="station-list" role="list">
      ${STATIONS.map(s => {
        const locked = !isStationUnlocked(s.id);
        const done = isStationComplete(s.id);
        const statusIcon = done ? 'checkCircle' : locked ? 'lock' : 'arrowRight';
        const statusText = done ? '已完成' : locked ? '未解锁' : '可进入';
        return `<a href="#/station/${s.id}" class="station-row ${locked ? 'is-locked' : ''} ${done ? 'is-completed' : ''}" data-goto-station="${s.id}" aria-disabled="${locked}" role="listitem">
          <span class="station-num">${pad2(s.num)}</span>
          <span style="min-width:0">
            <h2 class="station-title">${esc(s.title)}</h2>
            <span class="station-meta"><span>${icon('calendar')} ${esc(s.era)}</span><span>${icon('pin')} ${esc(s.location)}</span></span>
            <span class="station-tagline">${esc(s.tagline)}</span>
          </span>
          <span class="station-status">${icon(statusIcon)}<span>${statusText}</span></span>
        </a>`;
      }).join('')}
    </div>

    ${storageWarningHtml()}
  </div>`;
}

/* ============================================================
   驿站详情
   ============================================================ */
function renderLockedScreen({ iconName = 'lock', title, text, buttonHtml = '' }) {
  return `<div class="lock-screen">
    <div class="lock-icon">${icon(iconName)}</div>
    <h2>${esc(title)}</h2>
    <p>${esc(text)}</p>
    <div class="flex flex-wrap justify-center gap-2">${buttonHtml}<a href="#/stations" class="btn btn-ghost btn-sm">返回驿站长廊</a></div>
  </div>`;
}

/* 每章一幅满屏插图：优先用户提供的章节插画，否则用生成的色调底图 */
function getChapterArt(station, card, index) {
  const key = `${station.id}-${index + 1}`;
  const override = (ASSET_OVERRIDES.chapterIllustrations || {})[key];
  if (override) return override;
  const base = station.art;
  const theme = {
    bg1: mixHex(base.bg1, '#0b0306', 0.10 + index * 0.06),
    bg2: mixHex(base.bg2, base.accent, 0.12 + index * 0.10),
    accent: base.accent,
    motif: base.motif,
    strong: true
  };
  return buildArtDataUri(theme, '', '', '', index + 1);
}

/* 开篇与提要章节的整屏底图：优先使用提供的插画，否则用生成的占位图 */
function getStationBackdrop(station) {
  const override = ASSET_OVERRIDES.stationIllustrations[station.id];
  if (override) return override;
  const base = station.art;
  return buildArtDataUri(
    { bg1: base.bg1, bg2: base.bg2, accent: base.accent, motif: base.motif, strong: true },
    '', '', '', 0
  );
}

/* 一屏一章：整屏插图 + 文字压在图上 */
function renderStoryChapter(station, card, index, total, viewed) {
  const summary = card.quoteType === 'summary';
  const art = getChapterArt(station, card, index);
  const hasPhoto = !!(ASSET_OVERRIDES.chapterIllustrations || {})[`${station.id}-${index + 1}`];
  return `<section class="story ${hasPhoto ? 'has-photo' : ''}" data-story="chapter" data-card-index="${index}" style="--story-img:url('${art}')">
    <div class="story-bg"></div>
    <div class="story-veil"></div>
    <span class="story-count">史料 ${pad2(index + 1)} / ${pad2(total)}</span>
    <div class="story-inner">
      <div class="story-year">${esc(card.year)}</div>
      <span class="story-seal">${esc(card.seal || '史')}</span>
      <h2 class="story-title">${esc(card.title)}</h2>
      <p class="story-text">${esc(card.text)}</p>
      ${card.quote ? `<div class="story-quote ${summary ? 'is-summary' : ''}">
        <span class="q-label">${esc(card.quoteLabel || (summary ? '史料要点' : '史料摘录'))}</span>
        ${quoteBodyHtml(card.quote, card.quoteType)}
        <span class="q-source">—— ${esc(card.quoteSource || '')}</span>
      </div>` : ''}
      <div class="story-foot"><span>${viewed ? '已阅' : '滑动点亮'}</span><span class="dot"></span><span>继续下滑</span></div>
    </div>
  </section>`;
}

function renderStation(stationId) {
  const station = getStation(stationId);
  if (!station) return renderHome();
  if (!isStationUnlocked(stationId)) {
    const idx = getStationIndex(stationId);
    const prev = idx > 0 ? STATIONS[idx - 1] : null;
    return `<div class="shell-inner">
      <div style="margin-bottom:12px"><a href="#/stations" class="btn btn-ghost btn-sm">${icon('arrowLeft')} 返回驿站长廊</a></div>
      ${renderLockedScreen({
        title: `驿站 ${pad2(station.num)} 尚未解锁`,
        text: prev ? `请先完成「${stationLabel(prev)}」的全部探究任务，下一段历史长卷会自动展开。` : '请先从第一站开始。',
        buttonHtml: prev ? `<button type="button" class="btn btn-primary btn-sm" data-goto-station="${prev.id}">前往上一站</button>` : ''
      })}
    </div>`;
  }
  const st = state.stations[stationId];
  const doneCount = station.tasks.filter(t => st.tasks[t.id]?.completed).length;
  const viewedCount = st.viewedCards.length;
  const next = getNextStation(stationId);
  const puzzle = getPuzzleByStation(stationId);
  const entryArt = getStationBackdrop(station);
  const total = station.scroll.length;

  return `
  <div class="read-progress" id="readProgress" aria-hidden="true"><i></i></div>

  <!-- 手机端常驻操作按钮：上下翻屏、直达探究、回到顶部 -->
  <div class="story-controls" aria-label="研学操作按钮">
    <button type="button" class="ctl" data-story-step="-1" aria-label="上一屏">${icon('arrowUp')}<span>上一屏</span></button>
    <button type="button" class="ctl accent" data-story-step="1" aria-label="下一屏">${icon('arrowDown')}<span>下一屏</span></button>
    <button type="button" class="ctl" data-scroll-to="tasksSection" aria-label="直达思辨探究">${icon('compass')}<span>探究</span></button>
    <button type="button" class="ctl" data-scroll-top aria-label="回到顶部">${icon('home')}<span>回顶</span></button>
  </div>

  <!-- 开篇：进入驿站的第一屏，插图铺满整屏 -->
  <section class="entry ${ASSET_OVERRIDES.stationIllustrations[station.id] ? 'has-photo' : ''}" id="stationEntry" style="--entry-img:url('${entryArt}')">
    <div class="entry-bg"></div>
    <div class="entry-veil"></div>
    <div class="entry-inner">
      <a class="entry-back" href="#/stations">${icon('arrowLeft')} 返回驿站长廊</a>
      <div class="entry-kicker">STATION ${pad2(station.num)} · ${esc(station.era)} · ${esc(station.location)}</div>
      <h1 class="entry-title">${esc(station.title)}</h1>
      <p class="entry-tagline">${esc(station.tagline)}</p>
      <div class="entry-meta">
        <span>${icon('book')} ${esc(station.textbook)}</span>
        <span>${icon('checkCircle')} 已完成 ${doneCount}/${station.tasks.length} 项探究</span>
        <span>${icon('scroll')} 已阅史料 ${viewedCount}/${total}</span>
      </div>
      <div class="entry-actions">
        <button type="button" class="btn btn-gold" data-scroll-to="storyStart">开始研学 ${icon('arrowDown')}</button>
        <button type="button" class="btn btn-dark-outline" data-narration>${icon('volume')} 聆听提要</button>
      </div>
      <div class="entry-cue">向下滑动，展开历史长卷 ${icon('arrowDown')}</div>
    </div>
  </section>

  <!-- 壹 · 提要聆听（整屏） -->
  <section class="story" id="narrationSection" data-story="narration" style="--story-img:url('${entryArt}')">
    <div class="story-bg"></div>
    <div class="story-veil"></div>
    <span class="story-count">提要 · NARRATION</span>
    <div class="story-inner">
      <div class="story-year" style="font-size:clamp(26px,8vw,48px);letter-spacing:.06em">提要聆听</div>
      <p class="story-text" id="narrationText">${esc(station.narration)}</p>
      <div class="narration-row">
        <button type="button" class="narration-play" data-narration id="narrationBtn" aria-label="播放或暂停本驿站旁白" aria-pressed="false">${icon('volume')}</button>
        <div>
          <div class="narration-meta">
            <span class="sound-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
            <span id="narrationStatus">${st.narrated ? '已聆听，可再次播放' : '点击播放，聆听本驿站提要'}</span>
          </div>
          <div class="narration-meta"><span>时长约 40 秒 · 由浏览器在本地朗读</span></div>
        </div>
      </div>
      <div class="story-next">继续下滑，进入 ${total} 段史料长卷 ${icon('arrowDown')}</div>
    </div>
  </section>

  <!-- 贰 · 历史长卷：竖屏一屏一章 -->
  <div id="storyStart">
    ${station.scroll.map((card, i) => renderStoryChapter(station, card, i, total, st.viewedCards.includes(i))).join('')}
  </div>

  <!-- 叁 · 史料研读 -->
  <div class="shell-inner">
    <section class="panel" id="readingSection" style="scroll-margin-top:14px">
      <h2 class="step-title"><span class="step-index">叁</span>史料研读</h2>
      <p class="step-desc">${esc(station.textbook)} · 先读史料，再形成自己的理解。下面的“研读聚焦”是理解线索，不是背诵清单。</p>
      <div class="reading-grid">
        <div class="reading-copy">
          <p class="font-serif" style="color:var(--red-deep);font-weight:700;font-size:15px">${esc(station.reading.overview)}</p>
          ${station.reading.sections.map(sec => `<div class="reading-card"><h4>${esc(sec.title)}</h4><p>${esc(sec.body)}</p></div>`).join('')}
          <ul class="focus-list" aria-label="研读聚焦">${station.reading.focus.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
        </div>
        <div>
          ${station.reading.excerpts.map(e => `<div class="reading-card">
            <h4>${esc(e.label)}</h4>
            <p class="font-serif" style="color:#4a1d19;font-size:14px;line-height:1.9">${esc(e.text)}</p>
            <div class="review-source">—— ${esc(e.source)}</div>
          </div>`).join('')}
          <div class="source-links">
            ${station.reading.sources.map(s => s.url
              ? `<a class="source-link" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${icon('link')}${esc(s.label)}</a>`
              : `<span class="source-link" style="cursor:default">${icon('book')}${esc(s.label)}</span>`).join('')}
          </div>
          <p class="small-note" style="margin-top:8px">史实与引文均据教材《中国近现代史纲要》；引文为短句摘录，条约要点按教材叙述整理。</p>
        </div>
      </div>
    </section>
  </div>

  <!-- 肆 · 思辨探究 -->
  <div class="shell-inner" style="padding-top:0">
    <section class="panel" id="tasksSection" style="scroll-margin-top:14px">
      <div class="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 class="step-title"><span class="step-index">肆</span>思辨探究</h2>
          <p class="step-desc">先在长卷与研读区找线索，再动手做；一时想不清，可以点“直接显示答案”看参考结论，再回头对照史料。</p>
        </div>
        <span class="kbd-tip">${icon('checkCircle')} 已完成 ${doneCount}/${station.tasks.length}</span>
      </div>
      <div class="grid gap-3" style="gap:12px">
        ${station.tasks.map(t => renderTask(station, t)).join('')}
      </div>
    </section>

    ${st.completed ? `<section class="panel panel-corner" style="margin-top:14px">
      <div class="complete-panel">
        <div class="text-center">${badgeHtml(station, '')}<p class="small-note" style="margin:8px 0 0">${esc(station.badge.name)}</p></div>
        <div>
          <div class="eyebrow">STATION COMPLETE</div>
          <h2 class="section-title" style="margin-top:4px">这一站，你已走过</h2>
          <p class="text-muted" style="margin:0 0 10px;font-size:13px;line-height:1.8">${esc(station.badge.line)} 认知卡片已生成，可随时回看或保存图片。</p>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn btn-gold btn-sm" data-show-cognition="${station.id}">${icon('eye')} 查看认知卡片</button>
            ${puzzle ? `<button type="button" class="btn btn-outline btn-sm" data-goto-puzzle="${puzzle.id}">${icon('puzzle')} 前往拼图 ${pad2(puzzle.num)}</button>` : ''}
            ${next ? `<button type="button" class="btn btn-outline btn-sm" data-goto-station="${next.id}">${icon('arrowRight')} 下一站 · ${esc(next.shortTitle)}</button>` : ''}
          </div>
        </div>
      </div>
    </section>` : ''}

    ${next && !st.completed ? `<div class="notice" style="margin-top:14px"><span>${icon('lock')}</span><span>完成本驿站全部 ${station.tasks.length} 项探究任务后，将自动生成研学徽章，并解锁「${esc(next.title)}」${puzzle ? '与对应拼图' : ''}。</span></div>` : ''}

    <div class="notice" style="margin-top:14px"><span>${icon('info')}</span><span><strong>温馨提示：</strong>清除浏览器缓存或者卸载 App，本地全部研学进度将会丢失。建议在“研学档案 → 我的研学笔记”中定期导出《个人近现代史研学手册》。</span></div>
  </div>`;
}

/* ---------- 任务渲染 ---------- */
function taskTypeIcon(type) {
  return { categorize: 'layers', causal: 'graph', order: 'list', choice: 'target', note: 'pen' }[type] || 'spark';
}
function draftKey(stationId, taskId) { return `${stationId}:${taskId}`; }
function getCatDraft(stationId, task) {
  const key = draftKey(stationId, task.id);
  if (!drafts.categorize[key]) {
    drafts.categorize[key] = { order: shuffle(task.items.map(i => i.id)), placements: {}, selected: null };
  }
  return drafts.categorize[key];
}
function getCausalDraft(stationId, task) {
  const key = draftKey(stationId, task.id);
  if (!drafts.causal[key]) {
    drafts.causal[key] = { order: shuffle(task.items.map(i => i.id)), slots: task.items.map(() => null), selected: null };
  }
  return drafts.causal[key];
}
function getOrderDraft(stationId, task) {
  const key = draftKey(stationId, task.id);
  if (!drafts.order[key]) {
    const correct = task.items.map(i => i.id);
    let order = shuffle(correct);
    let tries = 0;
    while (sameArray(order, correct) && tries < 20) { order = shuffle(correct); tries++; }
    drafts.order[key] = { order, selected: null };
  }
  return drafts.order[key];
}
function clearDraftForTask(stationId, task) {
  const key = draftKey(stationId, task.id);
  if (task.type === 'categorize') delete drafts.categorize[key];
  if (task.type === 'causal') delete drafts.causal[key];
  if (task.type === 'order') delete drafts.order[key];
}
function chipHtml(item, selected = false, placed = false) {
  return `<button type="button" class="chip ${selected ? 'is-selected' : ''}" draggable="true" data-item-id="${esc(item.id)}" data-placed="${placed ? '1' : '0'}"><span class="drag-dots" aria-hidden="true">⠿</span><span class="chip-text">${esc(item.text)}</span></button>`;
}
function taskBodyHtml(station, task) {
  if (task.type === 'categorize') return renderCategorizeInner(station, task);
  if (task.type === 'causal') return renderCausalInner(station, task);
  if (task.type === 'order') return renderOrderInner(station, task);
  if (task.type === 'choice') return renderChoiceInner(station, task);
  if (task.type === 'note') return renderNoteInner(station, task);
  return '';
}
function renderTask(station, task) {
  const completed = !!state.stations[station.id].tasks[task.id]?.completed;
  const inReview = isTaskInReview(station.id, task.id);
  const cls = `task-card ${completed ? 'is-done' : ''} ${inReview && !completed ? 'is-review' : ''}`;
  const head = `<div class="task-head">
    <span class="task-type ${task.type === 'note' ? 'note' : task.type === 'choice' ? 'choice' : ''}">${icon(taskTypeIcon(task.type))} ${esc(task.label)}</span>
    ${completed ? `<span class="task-done-mark">${icon('check')} 已完成</span>` : ''}
    ${inReview && !completed ? `<span class="status-pill open">已存入思辨回顾集</span>` : ''}
  </div>`;
  if (completed && task.type !== 'note') {
    return `<article class="${cls}" data-task-id="${task.id}" data-task-type="${task.type}">
      ${head}
      <h3 class="task-title">${esc(task.title)}</h3>
      <p class="task-prompt">${esc(task.prompt)}</p>
      <p class="small-note">你已完成这项探究。可随时回到长卷和史料研读区，再看一遍。</p>
      <div class="task-footer">
        <button type="button" class="btn btn-outline btn-sm" data-task-action="show-answer">${icon('eye')} 直接显示答案</button>
        <span class="small-note">对照参考答案，看看自己的思路差在哪里</span>
      </div>
    </article>`;
  }
  return `<article class="${cls}" data-task-id="${task.id}" data-task-type="${task.type}">
    ${head}
    <h3 class="task-title">${esc(task.title)}</h3>
    <p class="task-prompt">${esc(task.prompt)}</p>
    <div class="task-body" data-task-body>${taskBodyHtml(station, task)}</div>
    <div class="task-footer">
      <button type="button" class="btn btn-outline btn-sm" data-task-action="show-answer">${icon('eye')} ${task.type === 'note' ? '看看可以怎么写' : '直接显示答案'}</button>
      <span class="small-note">${task.type === 'note' ? '开放任务没有标准答案，这里给的是可参考的思路' : '先自己想一想，再对照参考答案'}</span>
    </div>
  </article>`;
}
function renderCategorizeInner(station, task) {
  const d = getCatDraft(station.id, task);
  const itemMap = new Map(task.items.map(i => [i.id, i]));
  const unplaced = d.order.filter(id => !d.placements[id]);
  const selectedItem = d.selected ? itemMap.get(d.selected) : null;
  return `
    <div class="chip-pool ${unplaced.length ? '' : 'is-empty'}" data-pool="cat">
      ${unplaced.map(id => chipHtml(itemMap.get(id), d.selected === id, false)).join('')}
    </div>
    ${selectedItem ? `<div class="quick-pick">
      <span class="quick-pick-label">已选中：${esc(selectedItem.text)}　点下面按钮直接归类</span>
      ${task.categories.map(cat => `<button type="button" class="btn btn-outline btn-sm" data-quick-cat="${esc(cat.id)}">${esc(cat.label)}</button>`).join('')}
    </div>` : ''}
    <div class="cat-grid">
      ${task.categories.map(cat => {
        const placed = d.order.filter(id => d.placements[id] === cat.id);
        return `<div class="cat-zone" data-cat="${esc(cat.id)}">
          <div class="cat-zone-head"><span class="cat-zone-title">${esc(cat.label)}</span><span class="cat-zone-hint">${esc(cat.hint || '')}</span></div>
          <div class="cat-zone-items">${placed.length ? placed.map(id => chipHtml(itemMap.get(id), false, true)).join('') : '<span class="cat-zone-empty">点击或拖入史料卡</span>'}</div>
        </div>`;
      }).join('')}
    </div>
    <div class="task-actions">
      <button type="button" class="btn btn-primary btn-sm" data-task-action="check-categorize">${icon('check')} 验证我的分类</button>
      <button type="button" class="btn btn-ghost btn-sm" data-task-action="reset-task">${icon('undo')} 重新摆放</button>
      ${d.selected ? `<span class="small-note" style="align-self:center">已选中一张史料卡，请点击目标分类</span>` : ''}
    </div>`;
}
function renderCausalInner(station, task) {
  const d = getCausalDraft(station.id, task);
  const itemMap = new Map(task.items.map(i => [i.id, i]));
  const pool = d.order.filter(id => !d.slots.includes(id));
  const selectedItem = d.selected ? itemMap.get(d.selected) : null;
  return `
    <div class="chip-pool ${pool.length ? '' : 'is-empty'}" data-pool="causal">
      ${pool.map(id => chipHtml(itemMap.get(id), d.selected === id, false)).join('')}
    </div>
    ${selectedItem ? `<div class="quick-pick">
      <span class="quick-pick-label">已选中：${esc(selectedItem.text)}　选一个链条位置</span>
      ${task.items.map((_, idx) => `<button type="button" class="btn btn-outline btn-sm" data-quick-slot="${idx}">第 ${idx + 1} 环</button>`).join('')}
    </div>` : ''}
    <div class="slot-grid">
      ${task.items.map((_, idx) => `<div class="slot-item">
        <div class="slot-box ${d.slots[idx] ? 'is-filled' : ''}" data-slot="${idx}">
          <span class="slot-num">${idx + 1}</span>
          ${d.slots[idx] ? chipHtml(itemMap.get(d.slots[idx]), false, true) : `放入第 ${idx + 1} 环`}
        </div>
        ${idx < task.items.length - 1 ? '<span class="slot-arrow" aria-hidden="true">→</span>' : ''}
      </div>`).join('')}
    </div>
    <div class="task-actions">
      <button type="button" class="btn btn-primary btn-sm" data-task-action="check-causal">${icon('check')} 验证因果链</button>
      <button type="button" class="btn btn-ghost btn-sm" data-task-action="reset-task">${icon('undo')} 重新摆放</button>
      ${d.selected ? `<span class="small-note" style="align-self:center">已选中一个环节，请点击它应处的链条位置</span>` : ''}
    </div>`;
}
function renderOrderInner(station, task) {
  const d = getOrderDraft(station.id, task);
  const itemMap = new Map(task.items.map(i => [i.id, i]));
  return `
    <div class="order-list" data-order-list>
      ${d.order.map((id, idx) => `<div class="order-item ${d.selected === id ? 'is-selected' : ''}" draggable="true" data-order-item="${esc(id)}">
        <span class="order-handle" aria-hidden="true">⠿</span>
        <span class="order-index">${idx + 1}</span>
        <span class="order-text">${esc(itemMap.get(id).text)}</span>
        <span class="order-moves">
          <button type="button" class="mini-btn" data-order-move="up" data-item-id="${esc(id)}" ${idx === 0 ? 'disabled' : ''} aria-label="上移">↑</button>
          <button type="button" class="mini-btn" data-order-move="down" data-item-id="${esc(id)}" ${idx === d.order.length - 1 ? 'disabled' : ''} aria-label="下移">↓</button>
        </span>
      </div>`).join('')}
    </div>
    <div class="task-actions">
      <button type="button" class="btn btn-primary btn-sm" data-task-action="check-order">${icon('check')} 验证时间顺序</button>
      <button type="button" class="btn btn-ghost btn-sm" data-task-action="reset-task">${icon('undo')} 重新打乱</button>
      <span class="small-note" style="align-self:center">点击两张卡片可直接交换位置；也可拖动或使用上下按钮。</span>
    </div>`;
}
function renderChoiceInner(station, task) {
  return `
    <div class="choice-quote">${esc(task.quote)}<span class="source">—— ${esc(task.quoteSource)}</span></div>
    <div class="choice-list">
      ${task.options.map((opt, i) => `<button type="button" class="choice-option" data-choice-index="${i}">
        <span class="choice-letter">${'ABCD'[i] || i + 1}</span><span>${esc(opt)}</span>
      </button>`).join('')}
    </div>
    <p class="small-note">选出最符合史料与历史逻辑的一项。若判断出现偏差，不会扣分，只会打开“史料溯源”讲解。</p>`;
}
function renderNoteInner(station, task) {
  const note = getNoteByTask(station.id, task.id);
  return `
    <div>
      <label class="field-label" for="noteInput-${station.id}-${task.id}">我的思考</label>
      <textarea id="noteInput-${station.id}-${task.id}" class="textarea note-area" maxlength="2000" placeholder="${esc(task.placeholder || '写下你的理解……')}">${esc(note?.content || '')}</textarea>
    </div>
    <div class="note-hints">${(task.hints || []).map(h => `<span class="note-hint">${icon('lightbulb')} ${esc(h)}</span>`).join('')}</div>
    <div class="task-actions">
      <button type="button" class="btn btn-primary btn-sm" data-task-action="save-note">${icon('save')} ${note ? '更新到研学笔记' : '一键保存到研学笔记'}</button>
      ${note ? `<span class="note-saved">${icon('checkCircle')} 已存入研学笔记，可随时修改</span>` : '<span class="small-note" style="align-self:center">没有标准答案，写下你的真实理解即可。</span>'}
    </div>`;
}

/* ---------- 任务草稿与校验 ---------- */
function refreshTaskBody(stationId, taskId) {
  const station = getStation(stationId);
  const task = getTask(station, taskId);
  const taskEl = document.querySelector(`.task-card[data-task-id="${taskId}"]`);
  const body = taskEl ? taskEl.querySelector('[data-task-body]') : null;
  if (!body || !task) return;
  body.innerHTML = taskBodyHtml(station, task);
}
function placeCategorizeItem(stationId, task, itemId, catId) {
  const d = getCatDraft(stationId, task);
  if (!task.categories.some(c => c.id === catId)) return;
  d.placements[itemId] = catId;
  d.selected = null;
  refreshTaskBody(stationId, task.id);
}
function placeCausalItem(stationId, task, itemId, slotIdx) {
  const d = getCausalDraft(stationId, task);
  if (!itemId || slotIdx < 0 || slotIdx >= d.slots.length) return;
  for (let i = 0; i < d.slots.length; i++) if (d.slots[i] === itemId) d.slots[i] = null;
  d.slots[slotIdx] = itemId;
  d.selected = null;
  refreshTaskBody(stationId, task.id);
}
function swapOrderItems(stationId, task, idA, idB) {
  if (!idA || !idB || idA === idB) return;
  const d = getOrderDraft(stationId, task);
  const ia = d.order.indexOf(idA), ib = d.order.indexOf(idB);
  if (ia < 0 || ib < 0) return;
  [d.order[ia], d.order[ib]] = [d.order[ib], d.order[ia]];
  d.selected = null;
  refreshTaskBody(stationId, task.id);
}
function handleChipClick(chipEl) {
  const taskEl = chipEl.closest('[data-task-id]');
  if (!taskEl || !currentStationId) return;
  const task = getTask(getStation(currentStationId), taskEl.dataset.taskId);
  if (!task) return;
  const itemId = chipEl.dataset.itemId;
  const placed = chipEl.dataset.placed === '1';
  if (task.type === 'categorize') {
    const d = getCatDraft(currentStationId, task);
    if (placed) { delete d.placements[itemId]; d.selected = null; }
    else if (d.selected === itemId) d.selected = null;
    else d.selected = itemId;
    refreshTaskBody(currentStationId, task.id);
  } else if (task.type === 'causal') {
    const d = getCausalDraft(currentStationId, task);
    if (placed) {
      const idx = d.slots.indexOf(itemId);
      if (idx >= 0) d.slots[idx] = null;
      d.selected = null;
    } else if (d.selected === itemId) {
      d.selected = null;
    } else {
      d.selected = itemId;
    }
    refreshTaskBody(currentStationId, task.id);
  }
}
function handleCatZoneClick(zoneEl) {
  const taskEl = zoneEl.closest('[data-task-id]');
  if (!taskEl || !currentStationId) return;
  const task = getTask(getStation(currentStationId), taskEl.dataset.taskId);
  if (!task || task.type !== 'categorize') return;
  const d = getCatDraft(currentStationId, task);
  if (!d.selected) { showToast('先点选一张史料卡，再点击分类区。', 'warn', 1800); return; }
  placeCategorizeItem(currentStationId, task, d.selected, zoneEl.dataset.cat);
}
function handleSlotClick(slotEl) {
  const taskEl = slotEl.closest('[data-task-id]');
  if (!taskEl || !currentStationId) return;
  const task = getTask(getStation(currentStationId), taskEl.dataset.taskId);
  if (!task || task.type !== 'causal') return;
  const d = getCausalDraft(currentStationId, task);
  if (!d.selected) { showToast('先点选上方的一个环节，再点击链条位置。', 'warn', 1800); return; }
  placeCausalItem(currentStationId, task, d.selected, Number(slotEl.dataset.slot));
}
function handleOrderClick(orderEl) {
  const taskEl = orderEl.closest('[data-task-id]');
  if (!taskEl || !currentStationId) return;
  const task = getTask(getStation(currentStationId), taskEl.dataset.taskId);
  if (!task || task.type !== 'order') return;
  const d = getOrderDraft(currentStationId, task);
  const id = orderEl.dataset.orderItem;
  if (!d.selected) { d.selected = id; refreshTaskBody(currentStationId, task.id); return; }
  if (d.selected === id) { d.selected = null; refreshTaskBody(currentStationId, task.id); return; }
  swapOrderItems(currentStationId, task, d.selected, id);
}
function handleOrderMove(btnEl) {
  const taskEl = btnEl.closest('[data-task-id]');
  if (!taskEl || !currentStationId) return;
  const task = getTask(getStation(currentStationId), taskEl.dataset.taskId);
  if (!task || task.type !== 'order') return;
  const d = getOrderDraft(currentStationId, task);
  const id = btnEl.dataset.itemId;
  const idx = d.order.indexOf(id);
  const nextIdx = btnEl.dataset.orderMove === 'up' ? idx - 1 : idx + 1;
  if (idx < 0 || nextIdx < 0 || nextIdx >= d.order.length) return;
  [d.order[idx], d.order[nextIdx]] = [d.order[nextIdx], d.order[idx]];
  d.selected = null;
  refreshTaskBody(currentStationId, task.id);
}
function handleTaskAction(action, taskEl) {
  if (!currentStationId || !taskEl) return;
  const station = getStation(currentStationId);
  const task = getTask(station, taskEl.dataset.taskId);
  if (!task) return;
  if (action === 'reset-task') {
    clearDraftForTask(currentStationId, task);
    renderRoute({ preserveScroll: true });
    return;
  }
  if (action === 'show-answer') {
    showAnswerModal(station, task);
    return;
  }
  if (action === 'save-note') {
    saveOpenNote(station, task, taskEl);
    return;
  }
  if (action === 'check-categorize' && task.type === 'categorize') {
    const d = getCatDraft(currentStationId, task);
    if (Object.keys(d.placements).length < task.items.length) {
      showToast('还有史料卡没有归类，再想一想它们分别说明了什么。', 'warn', 2200);
      return;
    }
    const correct = task.items.every(it => d.placements[it.id] === it.category);
    clearDraftForTask(currentStationId, task);
    if (correct) completeTask(currentStationId, task.id);
    else handleWrong(currentStationId, task);
    return;
  }
  if (action === 'check-causal' && task.type === 'causal') {
    const d = getCausalDraft(currentStationId, task);
    if (d.slots.some(x => !x)) {
      showToast('请把每个环节都放入因果链中。', 'warn', 2000);
      return;
    }
    const correct = sameArray(d.slots, task.items.map(i => i.id));
    clearDraftForTask(currentStationId, task);
    if (correct) completeTask(currentStationId, task.id);
    else handleWrong(currentStationId, task);
    return;
  }
  if (action === 'check-order' && task.type === 'order') {
    const d = getOrderDraft(currentStationId, task);
    const correct = sameArray(d.order, task.items.map(i => i.id));
    clearDraftForTask(currentStationId, task);
    if (correct) completeTask(currentStationId, task.id);
    else handleWrong(currentStationId, task);
  }
}
function handleChoiceClick(optionEl) {
  const taskEl = optionEl.closest('[data-task-id]');
  if (!taskEl || !currentStationId) return;
  const station = getStation(currentStationId);
  const task = getTask(station, taskEl.dataset.taskId);
  if (!task || task.type !== 'choice') return;
  const idx = Number(optionEl.dataset.choiceIndex);
  if (idx === task.answer) completeTask(station.id, task.id);
  else handleWrong(station.id, task);
}
function saveOpenNote(station, task, taskEl) {
  const textarea = taskEl.querySelector('textarea');
  const content = textarea ? textarea.value.trim() : '';
  if (!content) { showToast('先写下一点你的想法，再保存吧。', 'warn', 2000); return; }
  const now = Date.now();
  let note = getNoteByTask(station.id, task.id);
  if (note) {
    note.content = content;
    note.updatedAt = now;
  } else {
    note = { id: `open-${station.id}-${task.id}`, stationId: station.id, taskId: task.id, kind: 'open', title: task.title, content, favorite: false, createdAt: now, updatedAt: now };
    state.notes.push(note);
  }
  saveState();
  const alreadyDone = !!state.stations[station.id].tasks[task.id]?.completed;
  if (alreadyDone) {
    renderRoute({ preserveScroll: true });
    showToast('笔记已更新。', 'success');
  } else {
    completeTask(station.id, task.id);
  }
}

/* ---------- 错误反馈：史料溯源，而不是标准答案 ---------- */
function addReview(stationId, task) {
  const id = `${stationId}-${task.id}`;
  const existing = state.reviews.find(r => r.id === id);
  const now = Date.now();
  const payload = {
    id, stationId, taskId: task.id, title: task.title, prompt: task.prompt,
    explanation: task.explanation || '回到长卷与史料研读区，重新梳理这一历史环节的前因后果。',
    trace: Array.isArray(task.trace) ? task.trace : [],
    source: task.source || '',
    updatedAt: now,
    clarified: false,
    clarifiedAt: null,
    note: existing ? (existing.note || '') : '',
    createdAt: existing ? (existing.createdAt || now) : now
  };
  if (existing) Object.assign(existing, payload);
  else state.reviews.push(payload);
}
/* ---------- 直接显示答案：给参考结论 + 溯源，不判定、不弹窗式说教 ---------- */
function answerHtmlFor(station, task) {
  if (task.type === 'categorize') {
    return `<div class="source-trace-box">
      <h5>参考分类</h5>
      ${task.categories.map(c => `<p style="margin:0 0 6px"><strong>${esc(c.label)}</strong>：${task.items.filter(i => i.category === c.id).map(i => esc(i.text)).join('；')}</p>`).join('')}
    </div>`;
  }
  if (task.type === 'causal') {
    return `<div class="source-trace-box">
      <h5>参考因果链</h5>
      <ol style="margin:6px 0 0;padding-left:20px;color:#5d4828;font-size:12.5px;line-height:1.9">
        ${task.items.map(i => `<li>${esc(i.text)}</li>`).join('')}
      </ol>
    </div>`;
  }
  if (task.type === 'order') {
    return `<div class="source-trace-box">
      <h5>参考时间顺序</h5>
      <ol style="margin:6px 0 0;padding-left:20px;color:#5d4828;font-size:12.5px;line-height:1.9">
        ${task.items.map(i => `<li><strong>${esc(i.date)}</strong>　${esc(i.text)}</li>`).join('')}
      </ol>
    </div>`;
  }
  if (task.type === 'choice') {
    return `<div class="source-trace-box">
      <h5>参考答案</h5>
      <p><strong>${'ABCD'[task.answer]}. ${esc(task.options[task.answer])}</strong></p>
    </div>`;
  }
  if (task.type === 'note') {
    return `<div class="source-trace-box">
      <h5>可以这样写</h5>
      <p>先给出你的判断：${esc(station.card.takeaway)}</p>
      <p>再用本驿站史料说明理由，可从这几个角度展开：${station.reading.focus.map(f => esc(f)).join('、')}。</p>
      <p>最后补一句你仍然想追问的问题，笔记就活了。</p>
    </div>
    <div class="source-trace-box">
      <h5>写之前可对照的线索</h5>
      <ul>${(task.hints || []).map(h => `<li>${esc(h)}</li>`).join('')}</ul>
    </div>`;
  }
  return '';
}

function showAnswerModal(station, task) {
  const completed = !!state.stations[station.id].tasks[task.id]?.completed;
  const isNote = task.type === 'note';
  const footer = `${completed ? '' : `<button type="button" class="btn btn-primary btn-sm" id="answerCompleteBtn">${icon('check')} 看懂了，完成这项</button>`}<button type="button" class="btn btn-ghost btn-sm" data-close-modal>${isNote ? '我自己写' : '我再想想'}</button>`;
  openModal({
    title: isNote ? '参考思路' : '参考答案',
    sub: `${stationLabel(station)} · ${task.title}`,
    body: `${answerHtmlFor(station, task)}
      ${task.explanation ? `<div class="source-trace-box"><h5>为什么这样理解</h5><p>${esc(task.explanation)}</p>${task.source ? `<span class="trace-source">来源：${esc(task.source)}</span>` : ''}</div>` : ''}
      ${task.type === 'choice' && task.quote ? quoteBlockHtml({ quote: task.quote, quoteType: 'quote', quoteLabel: '本项史料', quoteSource: task.quoteSource }) : ''}
      <p class="small-note">答案只是参照。更重要的是：你能不能在长卷里指出支持它的那一条史料。</p>`,
    footer,
    onMount(panel) {
      const doneBtn = panel.querySelector('#answerCompleteBtn');
      if (doneBtn) {
        doneBtn.addEventListener('click', () => {
          closeModal(true);
          completeTask(station.id, task.id);
        });
      }
    }
  });
}

function handleWrong(stationId, task) {
  addReview(stationId, task);
  saveState();
  // 重置任务草稿并保留当前滚动位置，再弹出史料溯源
  renderRoute({ preserveScroll: true });
  setTimeout(() => {
    if (location.hash !== `#/station/${stationId}`) return;
    showSourceModal({
      title: '史料溯源 · 理解可以再靠近一步',
      sub: '这次判断出现了偏差，先回到史料看看。',
      explanation: task.explanation,
      trace: task.trace,
      source: task.source,
      quote: task.quote,
      quoteType: task.quoteType,
      quoteLabel: task.quoteLabel,
      quoteSource: task.quoteSource,
      stationId,
      taskId: task.id
    });
  }, 90);
}
function showSourceModal({ title = '史料溯源 · 再看一遍', sub = '', explanation = '', trace = [], source = '', quote = '', quoteType = 'quote', quoteLabel = '史料摘录', quoteSource = '', stationId = null, taskId = null }) {
  const body = `
    ${quote ? quoteBlockHtml({ quote, quoteType, quoteLabel, quoteSource }) : ''}
    <div class="source-trace-box">
      <h5>史料溯源讲解</h5>
      <p>${esc(explanation)}</p>
      ${trace && trace.length ? `<ul>${trace.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      ${source ? `<span class="trace-source">来源：${esc(source)}</span>` : ''}
    </div>
    <div class="notice"><span>${icon('info')}</span><span>这一项已存入“思辨回顾集”。你可以随时回看长卷，从史料重新出发，也可以直接点“直接显示答案”对照一下。</span></div>`;
  const footer = `${stationId ? `<button type="button" class="btn btn-primary btn-sm" id="sourceBackBtn">${icon('scroll')} 回看长卷</button>` : ''}<button type="button" class="btn btn-outline btn-sm" data-close-modal>关闭，再试一次</button>`;
  openModal({
    title, sub, body, footer,
    onMount(panel) {
      const backBtn = panel.querySelector('#sourceBackBtn');
      if (backBtn) backBtn.addEventListener('click', () => { closeModal(true); scrollToScrollSection(); });
    }
  });
}
function scrollToScrollSection() {
  const el = document.getElementById('storyStart') || document.getElementById('narrationSection');
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 6;
  if (prefersReducedMotion()) { scrollWindowTo(top); return; }
  try {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    scrollWindowTo(top);
  }
}

/* ---------- 任务完成与驿站徽章 ---------- */
function completeTask(stationId, taskId) {
  const station = getStation(stationId);
  const st = state.stations[stationId];
  if (!station || !st) return;
  const now = new Date().toISOString();
  st.tasks[taskId] = { completed: true, completedAt: now };
  const allDone = station.tasks.every(t => st.tasks[t.id]?.completed);
  const newlyCompleted = allDone && !st.completed;
  if (newlyCompleted) {
    st.completed = true;
    st.completedAt = now;
    state.badges[stationId] = { unlockedAt: now };
  }
  saveState();
  renderRoute({ preserveScroll: true });
  if (newlyCompleted) {
    celebrateTimer = setTimeout(() => {
      celebrateTimer = null;
      if (location.hash === `#/station/${station.id}`) celebrateStation(station);
    }, 260);
  } else {
    showToast(allDone ? '已记录你的新思考。' : '这一步思辨已完成，继续向前。', 'success');
  }
}

function playBadgeParticles() {
  if (prefersReducedMotion()) return 0;
  const veil = document.createElement('div');
  veil.className = 'particle-veil';
  veil.innerHTML = '<div class="p-core"></div><div class="p-text">徽章汇聚中</div>';
  document.body.appendChild(veil);
  const count = 26;
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('span');
    dot.className = 'p-dot';
    veil.appendChild(dot);
    const angle = (Math.PI * 2 * i / count) + (Math.random() - 0.5) * 0.5;
    const radius = 150 + Math.random() * 180;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    dot.animate([
      { transform: `translate(${x}px, ${y}px) scale(${0.45 + Math.random() * 0.8})`, opacity: 0 },
      { opacity: 1, offset: 0.22 },
      { transform: 'translate(0px, 0px) scale(0.28)', opacity: 0.95, offset: 0.82 },
      { transform: 'translate(0px, 0px) scale(0)', opacity: 0 }
    ], { duration: 760 + Math.random() * 260, delay: Math.random() * 110, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' });
  }
  setTimeout(() => veil.remove(), 1320);
  return 1060;
}

function celebrateStation(station) {
  const delay = playBadgeParticles();
  if (!delay) { showStationCompleteModal(station); return; }
  if (celebrateTimer) clearTimeout(celebrateTimer);
  celebrateTimer = setTimeout(() => {
    celebrateTimer = null;
    if (location.hash === `#/station/${station.id}`) showStationCompleteModal(station);
  }, delay);
}

function showStationCompleteModal(station) {
  const puzzle = getPuzzleByStation(station.id);
  const next = getNextStation(station.id);
  const unlockLine = puzzle
    ? `已解锁拼图 ${pad2(puzzle.num)}「${puzzle.title}」，复原后可获得历史艺术收藏卡。`
    : '序章已完成，驿站 02 已解锁；完成驿站 02 后即可解锁拼图 01。';
  const primaryBtn = puzzle
    ? `<button type="button" class="btn btn-primary btn-sm" id="completePuzzleBtn">${icon('puzzle')} 进入拼图闯关</button>`
    : (next ? `<button type="button" class="btn btn-primary btn-sm" id="completeNextBtn">${icon('arrowRight')} 前往下一站</button>` : '');
  openModal({
    title: '研学徽章已点亮',
    sub: `${stationLabel(station)} · ${station.era}`,
    size: 'wide',
    body: `
      <div class="text-center" style="padding:4px 0 6px">
        ${badgeHtml(station, 'lg')}
        <p style="margin:12px 0 2px;font-family:var(--font-serif);font-size:20px;font-weight:900;color:var(--red-deep)">${esc(station.badge.name)}</p>
        <p style="margin:0;color:var(--muted);font-size:12.5px">${esc(station.badge.line)}</p>
      </div>
      <div class="gold-rule"></div>
      ${cognitionCardHtml(station)}
      <div class="notice" style="margin-top:10px"><span>${icon('spark')}</span><span>${esc(unlockLine)} 认知卡片已生成，可保存为图片，也会出现在“研学档案”的认知看板中。</span></div>
    `,
    footer: `<button type="button" class="btn btn-ghost btn-sm" data-close-modal>留在本驿站</button><button type="button" class="btn btn-gold btn-sm" id="completeSaveCardBtn">${icon('download')} 保存认知卡片</button>${primaryBtn}`,
    onMount(panel) {
      panel.querySelector('#completeSaveCardBtn').addEventListener('click', () => saveCognitionCard(station.id));
      const pBtn = panel.querySelector('#completePuzzleBtn');
      if (pBtn && puzzle) pBtn.addEventListener('click', () => { closeModal(true); navigate(`#/puzzle/${puzzle.id}`); });
      const nBtn = panel.querySelector('#completeNextBtn');
      if (nBtn && next) nBtn.addEventListener('click', () => { closeModal(true); navigate(`#/station/${next.id}`); });
    }
  });
}

/* ---------- 旁白播放 ---------- */
function setNarrationUI(playing) {
  const buttons = $$('[data-narration]');
  const status = document.getElementById('narrationStatus');
  buttons.forEach(btn => {
    btn.classList.toggle('is-playing', !!playing);
    btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    btn.innerHTML = icon(playing ? 'pause' : 'volume');
  });
  const box = document.getElementById('narrationBox');
  if (box) box.classList.toggle('is-playing', !!playing);
  if (status) {
    const st = currentStationId ? state.stations[currentStationId] : null;
    status.textContent = playing ? '正在聆听旁白…' : (st && st.narrated ? '已聆听，可再次播放' : '点击播放，聆听本驿站提要');
  }
}
function markNarrated(stationId) {
  const st = state.stations[stationId];
  if (!st) return;
  st.narrated = true;
  saveState();
  const status = document.getElementById('narrationStatus');
  if (status && currentStationId === stationId) status.textContent = '已聆听，可再次播放';
}
function toggleNarration(stationId) {
  if (!stationId) return;
  const station = getStation(stationId);
  if (!station) return;
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
    markNarrated(stationId);
    showToast('当前浏览器不支持语音朗读，已为你标记为“已阅读提要”。', 'warn', 2800);
    return;
  }
  const synth = window.speechSynthesis;
  if (narrationState.playing && narrationState.stationId === stationId) {
    speechToken++;
    synth.cancel();
    narrationState.playing = false;
    setNarrationUI(false);
    return;
  }
  synth.cancel();
  const token = ++speechToken;
  const utter = new SpeechSynthesisUtterance(`${station.title}。${station.narration}`);
  utter.lang = 'zh-CN';
  utter.rate = 0.92;
  utter.pitch = 1;
  try {
    const voices = synth.getVoices();
    const zh = voices.find(v => /^zh/i.test(v.lang) && /CN|Hans|Chinese/i.test(v.lang + ' ' + v.name)) || voices.find(v => /^zh/i.test(v.lang));
    if (zh) utter.voice = zh;
  } catch (err) {}
  utter.onstart = () => {
    if (token !== speechToken) return;
    narrationState = { stationId, playing: true };
    setNarrationUI(true);
    /* 开始播放即记为“已聊听”，避免中途切页导致没记录 */
    markNarrated(stationId);
  };
  utter.onend = () => {
    if (token !== speechToken) return;
    narrationState.playing = false;
    setNarrationUI(false);
    markNarrated(stationId);
  };
  utter.onerror = () => {
    if (token !== speechToken) return;
    narrationState.playing = false;
    setNarrationUI(false);
    showToast('语音播放未完成，可以直接阅读提要文字。', 'warn', 2400);
  };
  narrationState = { stationId, playing: true };
  setNarrationUI(true);
  try { synth.speak(utter); } catch (err) { narrationState.playing = false; setNarrationUI(false); }
  // 容错：部分环境装了浏览器却不含中文语音，此时不会触发 onstart/onend。
  // 若 1.2 秒内仍未开始播放，则提示用户直接阅读并把本驿站标记为“已聆听”。
  setTimeout(() => {
    if (token !== speechToken) return;
    if (!synth.speaking && !synth.pending) {
      narrationState.playing = false;
      setNarrationUI(false);
      markNarrated(stationId);
      showToast('未检测到可用的中文语音，可直接阅读提要文字。', 'warn', 2600);
    }
  }, 1200);
}

/* 手机端：按“上一屏 / 下一屏”按钮在整屏章节间跳转 */
function moveStoryStep(dir) {
  const sections = [
    document.getElementById('stationEntry'),
    ...Array.from(document.querySelectorAll('#mainView .story')),
    document.getElementById('readingSection'),
    document.getElementById('tasksSection')
  ].filter(Boolean);
  if (!sections.length) return;
  const mark = window.scrollY + window.innerHeight * 0.4;
  let idx = 0;
  sections.forEach((el, i) => {
    if (el.getBoundingClientRect().top + window.scrollY <= mark) idx = i;
  });
  const next = sections[Math.max(0, Math.min(sections.length - 1, idx + dir))];
  if (!next) return;
  scrollWindowTo(next.getBoundingClientRect().top + window.scrollY);
}

/* ---------- 竖屏长卷：进入视口渐显、视差与阅读进度 ---------- */
function initStoryFlow(station) {
  const stories = Array.from(document.querySelectorAll('#mainView .story'));
  const progress = document.getElementById('readProgress');
  if (!stories.length) return;

  const markViewed = (idx) => {
    const st = state.stations[station.id];
    if (!st || st.viewedCards.includes(idx)) return;
    st.viewedCards.push(idx);
    st.viewedCards.sort((a, b) => a - b);
    saveState();
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-active');
        const attr = entry.target.dataset.cardIndex;
        if (attr !== undefined) markViewed(Number(attr));
      });
    }, { threshold: 0.38, rootMargin: '0px 0px -10% 0px' });
    stories.forEach(s => io.observe(s));
    viewObservers.push(io);
  } else {
    stories.forEach(s => s.classList.add('is-active'));
  }
  /* 首屏立即可见，避免进入驿站时一片空白 */
  stories[0].classList.add('is-active');

  /* ---------- 背景交叉淡入：章节切换时两张图叠化，不再硬切 ---------- */
  const stage = document.getElementById('storyStage');
  const sections = Array.from(document.querySelectorAll('#mainView .entry, #mainView .story'));
  const stageLayers = stage ? Array.from(stage.querySelectorAll('.stage-layer')) : [];
  const stageArts = sections.map(el => {
    const raw = el.style.getPropertyValue(el.classList.contains('entry') ? '--entry-img' : '--story-img');
    const m = raw.match(/url\((['"]?)(.*)\1\)/);
    return m ? m[2] : '';
  });
  let front = 0;
  let currentIdx = -1;
  const paintStage = idx => {
    if (!stage || !stageLayers.length || idx === currentIdx || !stageArts[idx]) return;
    const back = 1 - front;
    stageLayers[back].style.backgroundImage = `url('${stageArts[idx]}')`;
    stageLayers[back].classList.add('is-on');
    stageLayers[front].classList.remove('is-on');
    front = back;
    currentIdx = idx;
  };
  if (stage && stageLayers.length && stageArts[0]) {
    stageLayers[0].style.backgroundImage = `url('${stageArts[0]}')`;
    stageLayers[0].classList.add('is-on');
    front = 0;
    currentIdx = 0;
    document.body.classList.add('stage-mode');
    stage.classList.add('is-on');
    viewCleanups.push(() => {
      document.body.classList.remove('stage-mode');
      stage.classList.remove('is-on');
      stageLayers.forEach(l => { l.classList.remove('is-on'); l.style.backgroundImage = ''; });
    });
  }

  /* 视差 + 顶部阅读进度：用 rAF 合并滚动回调，保证手机流畅 */
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const vh = window.innerHeight || 1;
      stories.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -vh * 0.4 || rect.top > vh * 1.4) return;
        const bg = el.querySelector('.story-bg');
        if (!bg) return;
        const p = (rect.top - vh / 2) / vh;
        bg.style.setProperty('--py', `${(p * -30).toFixed(1)}px`);
      });
      /* 画面按 55% 视口线判定当前章节，提前一点开始叠化 */
      if (sections.length) {
        const line = vh * 0.55;
        let idx = 0;
        for (let i = 0; i < sections.length; i += 1) {
          const r = sections[i].getBoundingClientRect();
          if (r.top <= line && r.bottom > line) { idx = i; break; }
          if (r.top > line) { idx = Math.max(0, i - 1); break; }
          idx = i;
        }
        paintStage(idx);
      }
      /* 滚到思辨探究区后收起背景层，避免半透明面板透出底图 */
      if (stage) {
        const tasksEl = document.getElementById('tasksSection');
        const hide = tasksEl ? tasksEl.getBoundingClientRect().top < vh * 0.85 : false;
        stage.classList.toggle('is-on', !hide);
      }
      if (progress) {
        const bar = progress.querySelector('i');
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
        if (bar) bar.style.width = `${pct.toFixed(1)}%`;
      }
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  viewCleanups.push(() => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
  });
  onScroll();

  /* 进入“思辨探究”区域时自动收起悬浮按钮，避免遮挡任务卡上的按钮 */
  const controls = document.querySelector('.story-controls');
  const tasks = document.getElementById('tasksSection');
  if (controls && tasks && 'IntersectionObserver' in window) {
    const io2 = new IntersectionObserver(entries => {
      entries.forEach(en => controls.classList.toggle('is-hidden', en.intersectionRatio > 0.18));
    }, { threshold: [0, 0.18, 0.4] });
    io2.observe(tasks);
    viewObservers.push(io2);
  }
}

/* ============================================================
   拼图闯关
   ============================================================ */
function renderPuzzles() {
  const completed = PUZZLES.filter(p => state.puzzles[p.id]?.completed).length;
  return `
  <div class="grid gap-4" style="gap:16px">
    <header>
      <div class="eyebrow">HISTORICAL PUZZLE</div>
      <h1 class="page-title">拼图闯关</h1>
      <p class="page-lead">拼图不是消遣，而是把历史图景重新拼合。九套拼图分别对应驿站 02—10，完成对应驿站后解锁；复原成功，将解锁教材史料片段、历史评述与一张历史艺术收藏卡。</p>
    </header>

    <div class="panel panel-soft">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-sm text-muted">${icon('puzzle')} 已完成复原 <strong class="text-red">${completed}/9</strong></span>
        <span class="small-note">点击两张方块交换位置 · 计时、步数、提示、重置、查看原图</span>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3" style="gap:14px">
      ${PUZZLES.map(p => {
        const unlocked = isPuzzleUnlocked(p.id);
        const done = !!state.puzzles[p.id]?.completed;
        const station = getStation(p.stationId);
        const art = getPuzzleArt(p);
        return `<a href="#/puzzle/${p.id}" class="puzzle-card ${unlocked ? '' : 'is-locked'}" data-goto-puzzle="${p.id}" aria-disabled="${!unlocked}">
          <div class="puzzle-thumb">
            <img src="${art}" alt="${esc(p.title)} 示意图" loading="lazy">
            <span class="puzzle-thumb-title">${esc(p.title)}</span>
            ${!unlocked ? `<span class="puzzle-thumb-lock">${icon('lock')}</span>` : ''}
            ${done ? `<span class="puzzle-thumb-done">${icon('check')} 已复原</span>` : ''}
          </div>
          <div class="puzzle-card-body">
            <h2 class="puzzle-card-title">拼图 ${pad2(p.num)} · ${esc(p.shortTitle)}</h2>
            <p class="puzzle-card-meta">${esc(p.year)} · ${esc(p.location)}</p>
            <span class="puzzle-card-req">${unlocked ? (done ? icon('eye') + ' 点击重温与查看收藏卡' : icon('puzzle') + ' 点击开始复原') : icon('lock') + ` 完成驿站 ${pad2(station.num)} 后解锁`}</span>
          </div>
        </a>`;
      }).join('')}
    </div>

    <div class="notice"><span>${icon('info')}</span><span>复原后会解锁一张收藏卡与一段评述，慢慢读完再走。真正的收获，是你在复原之后读懂的那段历史。</span></div>
  </div>`;
}

function renderPuzzle(puzzleId) {
  const p = getPuzzle(puzzleId);
  if (!p) return renderPuzzles();
  if (!isPuzzleUnlocked(p.id)) {
    const station = getStation(p.stationId);
    return `<div class="grid gap-4" style="gap:16px">
      <div><a href="#/puzzles" class="btn btn-ghost btn-sm">${icon('arrowLeft')} 返回拼图闯关</a></div>
      ${renderLockedScreen({
        iconName: 'lock',
        title: `拼图 ${pad2(p.num)} 尚未解锁`,
        text: `请先完成「${stationLabel(station)}」的全部探究任务并点亮徽章，拼图 ${pad2(p.num)} 会自动解锁。`,
        buttonHtml: `<button type="button" class="btn btn-primary btn-sm" data-goto-station="${station.id}">前往驿站 ${pad2(station.num)}</button>`
      })}
    </div>`;
  }
  const session = getPuzzleSession(p);
  const art = getPuzzleArt(p);
  return `
  <div class="grid gap-4" style="gap:16px">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <a href="#/puzzles" class="btn btn-ghost btn-sm">${icon('arrowLeft')} 返回拼图闯关</a>
      <span class="kbd-tip">${icon('spark')} 历史情感升华 · 非娱乐小游戏</span>
    </div>

    <header class="station-head" data-num="${pad2(p.num)}">
      <div class="eyebrow on-dark">PUZZLE ${pad2(p.num)} · 对应驿站 ${pad2(getStation(p.stationId).num)}</div>
      <h1 class="head-title">${esc(p.title)}</h1>
      <div class="head-meta">
        <span>${icon('calendar')} ${esc(p.year)}</span>
        <span>${icon('pin')} ${esc(p.location)}</span>
        <span>${icon('puzzle')} 3 × 3 · 交换复原</span>
      </div>
      <p class="head-tagline">点击两张方块交换位置，把被时间打乱的历史图景重新拼合。复原之后，请慢下来读一读那段史料。</p>
    </header>

    <div class="puzzle-stage">
      <div>
        <div class="puzzle-board-wrap">
          <div class="puzzle-board ${session.completed ? 'is-solved' : ''}" id="puzzleBoard" style="--puzzle-img:url(&quot;${esc(art)}&quot;)" role="group" aria-label="历史拼图：点击两张方块交换位置">
            ${renderPuzzleTiles(session)}
          </div>
        </div>
        <div class="puzzle-toolbar">
          <div class="puzzle-meters">
            <span class="meter">${icon('clock')} <span id="puzzleTimer">${fmtTime(session.seconds)}</span></span>
            <span class="meter">${icon('undo')} <span id="puzzleMoves">${session.moves}</span> 步</span>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="puzzleHint">${icon('lightbulb')} 提示</button>
        </div>
        <div class="puzzle-actions">
          <button type="button" class="btn btn-ghost btn-sm" id="puzzleReset">${icon('refresh')} 重置</button>
          <button type="button" class="btn btn-ghost btn-sm" id="puzzleOriginal">${icon('eye')} 查看原图</button>
          ${session.completed ? `<button type="button" class="btn btn-gold btn-sm" id="puzzleReplay">${icon('undo')} 再拼一次</button>` : ''}
        </div>
      </div>
      <aside class="puzzle-side">
        <div class="panel panel-soft">
          <h3 class="puzzle-note-title">${esc(p.shortTitle)}</h3>
          <p class="small-note">${esc(p.year)} · ${esc(p.location)}</p>
          <p class="small-note" style="margin-top:6px">画面为示意性艺术插画，不是历史照片。当前版本使用点击交换，适配手机触屏。</p>
        </div>
        <div class="panel panel-soft">
          <h3 class="puzzle-note-title">复原后的研学</h3>
          <p class="small-note">复原后进入四步研学：看画面 → 读史料 → 听讲解 → 想一想，并解锁一张历史艺术收藏卡。</p>
          <p class="small-note" style="margin-top:6px">计时与步数只是陪你看自己走了多远，不着急。</p>
        </div>
        <div class="notice"><span>${icon('info')}</span><span>点击第一张方块选中，再点击第二张即可交换。查看原图不会扣分，按自己的节奏来。</span></div>
      </aside>
    </div>
  </div>`;
}

function renderPuzzleTiles(session) {
  return session.values.map((value, pos) => {
    const r = Math.floor(value / 3), c = value % 3;
    const selected = session.selected === pos ? 'is-selected' : '';
    return `<button type="button" class="puzzle-tile ${selected}" style="--r:${r};--c:${c}" data-pos="${pos}" data-value="${value}" data-label="${value + 1}" aria-label="第 ${pos + 1} 格，图块 ${value + 1}"></button>`;
  }).join('');
}
function makeShuffledPuzzle() {
  const base = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  let values = shuffle(base);
  let tries = 0;
  while (values.every((v, i) => v === i) && tries < 20) { values = shuffle(base); tries++; }
  return values;
}
function getPuzzleSession(p) {
  if (!puzzleSessions[p.id]) {
    const done = !!state.puzzles[p.id]?.completed;
    if (done) {
      puzzleSessions[p.id] = {
        values: [0, 1, 2, 3, 4, 5, 6, 7, 8], selected: null,
        moves: state.puzzles[p.id].moves || 0, seconds: state.puzzles[p.id].seconds || 0,
        completed: true, paused: false
      };
    } else {
      puzzleSessions[p.id] = { values: makeShuffledPuzzle(), selected: null, moves: 0, seconds: 0, completed: false, paused: false };
    }
  }
  return puzzleSessions[p.id];
}
function updatePuzzleBoardDom() {
  const p = getPuzzle(currentPuzzleId);
  const s = p ? puzzleSessions[p.id] : null;
  const board = document.getElementById('puzzleBoard');
  if (!p || !s || !board) return;
  board.innerHTML = renderPuzzleTiles(s);
  board.classList.toggle('is-solved', !!s.completed);
  const movesEl = document.getElementById('puzzleMoves');
  if (movesEl) movesEl.textContent = s.moves;
  const timerEl = document.getElementById('puzzleTimer');
  if (timerEl) timerEl.textContent = fmtTime(s.seconds);
}
function handlePuzzleTileClick(pos) {
  if (!currentPuzzleId) return;
  const s = puzzleSessions[currentPuzzleId];
  if (!s) return;
  if (s.completed) { showToast('这幅历史图景已经复原，可点击“再拼一次”重新挑战。', 'warn', 2000); return; }
  if (s.selected === null) { s.selected = pos; updatePuzzleBoardDom(); return; }
  if (s.selected === pos) { s.selected = null; updatePuzzleBoardDom(); return; }
  const a = s.selected, b = pos;
  [s.values[a], s.values[b]] = [s.values[b], s.values[a]];
  s.selected = null;
  s.moves++;
  updatePuzzleBoardDom();
  if (s.values.every((v, i) => v === i)) solvePuzzle();
}
function solvePuzzle() {
  const p = getPuzzle(currentPuzzleId);
  const s = p ? puzzleSessions[p.id] : null;
  if (!p || !s) return;
  s.completed = true;
  s.selected = null;
  const now = new Date().toISOString();
  const prev = state.puzzles[p.id];
  state.puzzles[p.id] = {
    completed: true,
    moves: s.moves,
    seconds: s.seconds,
    completedAt: prev?.completedAt || now,
    lastCompletedAt: now
  };
  if (!state.cards[p.id]) state.cards[p.id] = { unlockedAt: now };
  saveState();
  updatePuzzleBoardDom();
  const board = document.getElementById('puzzleBoard');
  if (board) board.classList.add('is-solved');
  showToast('历史图景已复原，历史艺术收藏卡已解锁！', 'success', 2800);
  const delay = prefersReducedMotion() ? 260 : 1400;
  setTimeout(() => {
    if (location.hash === `#/puzzle/${p.id}`) showPuzzleCompleteModal(p);
  }, delay);
}
function resetPuzzleSession() {
  const p = getPuzzle(currentPuzzleId);
  if (!p) return;
  puzzleSessions[p.id] = { values: makeShuffledPuzzle(), selected: null, moves: 0, seconds: 0, completed: false, paused: false };
  renderRoute({ preserveScroll: true });
  showToast('已重新打乱图块，按自己的节奏来。', '', 2000);
}
function hintPuzzle() {
  const p = getPuzzle(currentPuzzleId);
  const s = p ? puzzleSessions[p.id] : null;
  const board = document.getElementById('puzzleBoard');
  if (!p || !s || !board) return;
  if (s.completed) { showToast('已经复原啦，可以点“再拼一次”继续练习。', '', 1800); return; }
  const pos = s.values.findIndex((v, i) => v !== i);
  if (pos < 0) return;
  const targetPos = s.values[pos];
  const a = board.querySelector(`.puzzle-tile[data-pos="${pos}"]`);
  const b = board.querySelector(`.puzzle-tile[data-pos="${targetPos}"]`);
  [a, b].forEach(el => { if (el) el.classList.add('is-hint'); });
  showToast(`提示：发光的方块应放到第 ${targetPos + 1} 格，试着把它与那一格交换。`, '', 3000);
  setTimeout(() => { if (a) a.classList.remove('is-hint'); if (b) b.classList.remove('is-hint'); }, 1550);
}
function replayPuzzle() {
  resetPuzzleSession();
}
function showPuzzleOriginal(p) {
  const s = puzzleSessions[p.id];
  const continueTimer = () => { if (s) s.paused = false; };
  if (s) s.paused = true;
  const art = getPuzzleArt(p);
  openModal({
    title: `查看原图 · ${p.shortTitle}`,
    sub: `${p.year} · ${p.location}`,
    size: 'wide',
    body: `<img src="${art}" alt="${esc(p.title)} 原图示意图" style="width:100%;border-radius:8px;border:1px solid rgba(212,175,55,.6);display:block"><p class="small-note" style="margin-top:10px">原图仅用于观察构图与细节。计时会在关闭后继续，查看原图不会带来任何扣分。</p>`,
    footer: `<button type="button" class="btn btn-primary btn-sm" data-close-modal>看完了，继续复原</button>`,
    onClose: continueTimer
  });
}
/* ---------- 拼图复原后的“研究—讲解—思考”三步研学流程 ---------- */
function openPuzzleNote(p) {
  openNoteEditor(null, {
    stationId: p.stationId,
    title: `拼图 ${pad2(p.num)} · ${p.shortTitle} 研学笔记`,
    content: `我复原的画面是：${p.caption.replace(/^你复原的画面：/, '')}\n\n${p.think.q}\n我的想法：\n`
  });
}

function showPuzzleCompleteModal(p) {
  if (!state.puzzles[p.id]?.completed) return;
  const art = getPuzzleArt(p);
  const next = PUZZLES.find(x => x.num === p.num + 1);
  const nextReady = next ? isPuzzleUnlocked(next.id) : false;
  const station = getStation(p.stationId);
  const points = Array.isArray(p.points) ? p.points : [];
  const think = p.think || { q: '这段历史给你留下了什么印象？', hint: '可以从事件、人物或你自己的经验谈起。' };

  const steps = [
    {
      key: 'picture',
      label: '看画面',
      render: () => `
        <img src="${art}" alt="${esc(p.title)} 插画" class="edu-art">
        <p class="edu-caption">${esc(p.caption || '')}</p>
        <div class="notice" style="margin-top:10px"><span>${icon('info')}</span><span>这只是示意性的艺术插画，不是历史照片。真实的现场，要去史料里找。</span></div>
        <p class="small-note" style="margin-top:8px">你已经把它一块块拼回来了。接下来，看看这个画面背后发生了什么。</p>`
    },
    {
      key: 'source',
      label: '读史料',
      render: () => `
        ${quoteBlockHtml({ quote: p.quote, quoteType: p.quoteType, quoteLabel: p.quoteLabel, quoteSource: p.quoteSource })}
        <div class="source-trace-box">
          <h5>读的时候留意三件事</h5>
          <ul>
            <li>这句话是谁说的、写给谁看的？</li>
            <li>它出现在什么处境下——胜利、危机，还是转折？</li>
            <li>它想让人相信什么、去做什么？</li>
          </ul>
        </div>`
    },
    {
      key: 'explain',
      label: '听讲解',
      render: () => `
        <div class="source-trace-box">
          <h5>这一段历史在讲什么</h5>
          <p>${esc(p.commentary)}</p>
          <span class="trace-source">依据：${esc(p.quoteSource)}</span>
        </div>
        <ol class="edu-points">
          ${points.map((t, i) => `<li><span class="edu-num">${i + 1}</span><span>${esc(t)}</span></li>`).join('')}
        </ol>
        ${station ? `<p class="small-note" style="margin-top:10px">它属于 ${esc(stationLabel(station))}：${esc(station.shortTitle)}。想读完整的来龙去脉，可以回到这一站的长卷。</p>` : ''}`
    },
    {
      key: 'think',
      label: '想一想',
      render: () => `
        <div class="edu-think">
          <h5>留一个问题给你</h5>
          <p class="edu-q">${esc(think.q)}</p>
          <p class="small-note">提示：${esc(think.hint)}</p>
        </div>
        <div class="edu-actions">
          <button type="button" class="btn btn-outline btn-sm" data-edu-note>${icon('pen')} 写进我的研学笔记</button>
          ${station ? `<button type="button" class="btn btn-ghost btn-sm" data-edu-station="${esc(station.id)}">${icon('scroll')} 回到这一站长卷</button>` : ''}
        </div>
        <div class="source-trace-box" style="margin-top:12px">
          <h5>本期收藏卡</h5>
          <p>${esc(p.shortTitle)} · ${esc(p.year)} · ${esc(p.location)}</p>
          <span class="trace-source">已存入“研学档案 → 认知看板与徽章收藏册”</span>
        </div>`
    }
  ];

  let step = 0;
  openModal({
    title: '历史图景已复原',
    sub: `${p.title} · 共 ${steps.length} 步，慢慢读`,
    size: 'wide',
    body: '',
    footer: '',
    onMount(panel) {
      const body = panel.querySelector('.modal-body');
      const foot = panel.querySelector('.modal-foot');
      const draw = () => {
        body.innerHTML = `
          <div class="edu-steps" aria-hidden="true">
            ${steps.map((s, i) => `<span class="edu-dot ${i === step ? 'is-on' : ''} ${i < step ? 'is-done' : ''}">${i + 1}</span>`).join('<i class="edu-line"></i>')}
          </div>
          <div class="edu-label">第 ${step + 1} 步 · ${steps[step].label}</div>
          ${steps[step].render()}`;
        foot.innerHTML = `
          ${step > 0 ? `<button type="button" class="btn btn-ghost btn-sm" data-edu-prev>上一步</button>` : `<button type="button" class="btn btn-ghost btn-sm" data-close-modal>先不看</button>`}
          ${step < steps.length - 1
            ? `<button type="button" class="btn btn-primary btn-sm" data-edu-next>${step === 0 ? '读一读史料' : step === 1 ? '听讲解' : '想一想'} ${icon('arrowRight')}</button>`
            : `<button type="button" class="btn btn-gold btn-sm" data-edu-save>${icon('download')} 保存收藏卡</button>${next && nextReady ? `<button type="button" class="btn btn-primary btn-sm" data-edu-next-puzzle="${esc(next.id)}">下一幅 ${icon('arrowRight')}</button>` : `<button type="button" class="btn btn-primary btn-sm" data-edu-done>完成</button>`}`}`;
        body.scrollTop = 0;
        const prev = foot.querySelector('[data-edu-prev]');
        if (prev) prev.addEventListener('click', () => { if (step > 0) { step--; draw(); } });
        const nextBtn = foot.querySelector('[data-edu-next]');
        if (nextBtn) nextBtn.addEventListener('click', () => { if (step < steps.length - 1) { step++; draw(); } });
        const saveBtn = foot.querySelector('[data-edu-save]');
        if (saveBtn) saveBtn.addEventListener('click', () => saveArtCard(p.id));
        const nextPuzzle = foot.querySelector('[data-edu-next-puzzle]');
        if (nextPuzzle) nextPuzzle.addEventListener('click', () => { closeModal(true); navigate(`#/puzzle/${nextPuzzle.dataset.eduNextPuzzle}`); });
        const doneBtn = foot.querySelector('[data-edu-done]');
        if (doneBtn) doneBtn.addEventListener('click', () => closeModal(true));
        const noteBtn = body.querySelector('[data-edu-note]');
        if (noteBtn) noteBtn.addEventListener('click', () => { closeModal(true); openPuzzleNote(p); });
        const stationBtn = body.querySelector('[data-edu-station]');
        if (stationBtn) stationBtn.addEventListener('click', () => { closeModal(true); goToStation(stationBtn.dataset.eduStation); });
      };
      draw();
    }
  });
}

/* ---------- 各视图渲染后的绑定 ---------- */
function afterRenderHome() {
  /* 研学路径始终从第 1 站开头展示，避免上次滑动后停在中途 */
  const strip = document.querySelector('#mainView .home-path');
  if (strip) strip.scrollLeft = 0;
  const cta = document.querySelector('#mainView [data-nav^="#/station/"]');
  if (cta) cta.setAttribute('data-current-station', cta.getAttribute('data-nav') || '');
}
function afterRenderStations() { /* 同上 */ }
function afterRenderStation(stationId) {
  const station = getStation(stationId);
  if (!station || !isStationUnlocked(stationId)) return;
  currentStationId = stationId;
  initStoryFlow(station);
  if (pendingScrollTarget) {
    pendingScrollTarget = null;
    setTimeout(scrollToScrollSection, 80);
  } else {
    /* 从路径进入时总是从封面开始，避免沿用上一次的滚动位置 */
    scrollWindowTo(0);
  }
}
function afterRenderPuzzles() { /* 拼图列表通过全局事件处理 */ }
function afterRenderPuzzle(puzzleId) {
  const p = getPuzzle(puzzleId);
  if (!p || !isPuzzleUnlocked(p.id)) return;
  currentPuzzleId = puzzleId;
  getPuzzleSession(p);
  viewIntervals.push(setInterval(() => {
    const s = puzzleSessions[currentPuzzleId];
    if (!s || s.completed || s.paused) return;
    s.seconds++;
    const timerEl = document.getElementById('puzzleTimer');
    if (timerEl) timerEl.textContent = fmtTime(s.seconds);
  }, 1000));
}
