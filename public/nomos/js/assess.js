(function (NOMOS) {
  'use strict';

  const DATA = window.NOMOS_SUBJECTS;
  const THRESHOLD = 60;
  const CELLS = 20;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const sum = factors => Math.min(100, factors.reduce((total, factor) => total + factor[2], 0));
  const pad2 = value => String(value).padStart(2, '0');
  const rail = text => NOMOS.rail && NOMOS.rail(text);
  const say = (key, text) => NOMOS.say && NOMOS.say(key, text);
  // Lines print at the visitor's measured reading pace once the rail has one.
  const cadence = () => NOMOS.pace ? Math.round(Math.min(160, Math.max(45, 26000 / NOMOS.pace))) : 90;

  function rng(label) {
    let seed = 2166136261;
    for (const char of label) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
    return () => {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function actionFor(score) {
    return score >= THRESHOLD ? '前方节点拦停核验'
      : score >= 40 ? '持续关注，跨节点接力追踪'
      : score >= 20 ? '记录在案，无需处置'
      : '无需处置 · 模型稳定样本';
  }

  // A stranger without a written file: assembled from the pools, seeded by the box id.
  function assemble(box) {
    const random = rng(box.id);
    const pick = list => list[Math.floor(random() * list.length)];
    const { pools } = DATA;
    const far = box.h < 110;
    const fever = box.t >= 37.3;
    const factors = [['基础分', '在公共空间出现', 5]];
    factors.push(['体温', box.t.toFixed(1) + '°C' + (fever ? ' · 发热' : ''), fever ? Math.round((box.t - 37) * 12) : 0, fever]);
    if (box.v < .2) factors.push(['静止', '非通行状态 · 已持续 ' + (40 + Math.floor(random() * 1100)) + ' 秒', 14, true]);
    else factors.push(['步态', 'v=' + box.v.toFixed(2) + ' m/s · ' + (box.v > 1.25 ? '快于区域均值' : '接近区域均值'), box.v > 1.25 ? 4 : 1]);
    if (box.flag) factors.push(['节点标记', box.flag, 18, true]);
    for (const [dimension, pool] of [['携带物', pools.carried], ['既往记录', pools.record], ['精神状态', pools.mind], ['社会关系', pools.social]]) {
      const [reading, points, hot] = pick(pool);
      factors.push([dimension, reading, points, Boolean(hot)]);
    }
    const leak = random() < .24 ? pick(pools.leaks) : null;
    return {
      profile: far ? '远景个体 · 特征不足 · 按群体均值推断'
        : '推断：' + pick(pools.profile) + ' · ' + pick(pools.age) + ' 岁 · p=0.' + (52 + Math.floor(random() * 40)),
      since: (2011 + Math.floor(random() * 14)) + '-' + pad2(1 + Math.floor(random() * 12)) + '-' + pad2(1 + Math.floor(random() * 28)),
      nodes: 1 + Math.floor(random() * 40),
      factors,
      leak,
      action: actionFor(sum(factors)),
    };
  }

  function subjectFor(id, scene) {
    const box = scene.boxes.find(item => item.id === id);
    const file = DATA.people[id] || assemble(box);
    return { ...file, id, box, cam: scene.cam, code: 'OBJ_0x' + id, score: sum(file.factors) };
  }

  // The visitor's own file. Every line is measured on this page, in this tab, and nowhere else.
  function visitorSubject(people) {
    const v = NOMOS.visitor || { path: 0, jerks: 0, reversals: 0, absences: 0, away: 0, copies: [], peeks: 0, peekMs: 0, peeked: new Map(), viewed: new Map(), appeals: 0, clicks: [], idleMax: 0, start: Date.now() };
    const now = new Date();
    const hour = now.getHours();
    const late = hour >= 23 || hour < 5;
    const work = !late && now.getDay() % 6 !== 0 && hour >= 9 && hour < 18;
    const threads = navigator.hardwareConcurrency || 0;
    let referrer = '';
    try { referrer = document.referrer ? new URL(document.referrer).host : ''; } catch { referrer = ''; }
    const longest = (map, skip) => [...map].filter(([id]) => id !== skip).sort((a, b) => b[1] - a[1])[0];
    const watched = longest(v.viewed, 'VISITOR');
    const watchedHot = watched && people.get(watched[0]) && people.get(watched[0]).score >= THRESHOLD;
    const factors = [['基础分', '访问本页', 5]];
    factors.push(['访问时段', '本地 ' + now.toTimeString().slice(0, 5) + (late ? ' · 深夜' : work ? ' · 工作时间' : ''), late ? 8 : work ? 4 : 2, late]);
    factors.push(['来源', referrer || '直接访问 · 链接可能由他人转发', 3]);
    if (threads) factors.push(['本地算力', threads + ' 线程' + (threads >= 12 ? ' · 接近申报阈值' : ''), threads >= 12 ? 12 : threads >= 8 ? 6 : 2, threads >= 12]);
    factors.push(['输入', v.touch ? '触屏 · 点按 ' + v.clicks.length + ' 次' : '指针轨迹 ' + Math.round(v.path).toLocaleString('en-US') + ' px · 急动 ' + v.jerks + ' 次', Math.min(10, v.jerks * 2)]);
    if (v.reversals) factors.push(['回看', '往回翻阅 ' + v.reversals + ' 次', Math.min(8, v.reversals * 2)]);
    if (watched) factors.push(['关注对象', 'OBJ_0x' + watched[0] + ' · ' + (watched[1] / 1000).toFixed(1) + ' 秒' + (watchedHot ? ' · 该对象高于处置阈值' : ''), watchedHot ? 8 : 4, watchedHot]);
    if (v.peeks) factors.push(['越权查看', '掀开遮蔽字段 ' + v.peeks + ' 次 · 合计 ' + (v.peekMs / 1000).toFixed(1) + ' 秒', Math.min(24, v.peeks * 6), true]);
    if (v.absences) factors.push(['离开页面', v.absences + ' 次 · 合计 ' + v.away.toFixed(1) + ' 秒', Math.min(6, v.absences * 2)]);
    if (v.copies.length) factors.push(['复制', v.copies.length + ' 次 · 「' + v.copies[v.copies.length - 1].slice(0, 16) + '」', Math.min(9, v.copies.length * 3)]);
    if (v.appeals) factors.push(['申诉', v.appeals + ' 次', v.appeals * 2]);

    const stay = (Date.now() - v.start) / 1000;
    const peeked = longest(v.peeked);
    let text;
    if (peeked) text = '您掀开遮蔽字段，一共看了 ' + (v.peekMs / 1000).toFixed(1) + ' 秒。停留最久的，是 OBJ_0x' + peeked[0] + ' 的那一条。没有人要求您这样做。';
    else if (watched) text = '您看 OBJ_0x' + watched[0] + ' 看了 ' + (watched[1] / 1000).toFixed(1) + ' 秒，比看其他任何人都久。';
    else text = '您在这个页面停留了 ' + Math.floor(stay / 60) + ' 分 ' + Math.floor(stay % 60) + ' 秒，最长一次 ' + v.idleMax.toFixed(1) + ' 秒没有任何操作。';
    const score = sum(factors);
    let zone = 'UTC';
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { zone = 'UTC'; }
    return {
      visitor: true,
      id: 'VISITOR',
      code: 'VISITOR // SELF',
      cam: 'THIS_TAB',
      profile: '访客 · ' + (navigator.language || 'und') + ' · ' + zone,
      meta: '本次会话开始于 ' + new Date(v.start).toTimeString().slice(0, 8) + ' · 已停留 ' + Math.floor(stay / 60) + ' 分 ' + Math.floor(stay % 60) + ' 秒',
      factors,
      score,
      leak: { source: '本页面 · 您的浏览器', text },
      action: v.peeks ? '列入「好奇心」观察名单 · 本条不会通知您' : '无需处置 · 感谢您的配合',
      note: '以上数据只存在于您当前的浏览器标签页，没有发送到任何地方。我们不需要。',
    };
  }

  function drawCrop(canvas, feed, box) {
    const dpr = devicePixelRatio || 1;
    canvas.width = Math.round(120 * dpr);
    canvas.height = Math.round(160 * dpr);
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#121211';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const images = feed && feed.images;
    if (images && box) {
      const { w, h } = feed.scene;
      const [x0, y0] = NOMOS.media.distortPoint(box.x, box.y, w, h);
      const [x1, y1] = NOMOS.media.distortPoint(box.x + box.w, box.y + box.h, w, h);
      const aspect = canvas.width / canvas.height;
      let cw = (x1 - x0) * 1.24;
      let ch = (y1 - y0) * 1.1;
      if (cw / ch > aspect) ch = cw / aspect; else cw = ch * aspect;
      // Downsample hard: the dossier keeps the facial-geometry fold of protocol v4.2 while printing the diary.
      const small = document.createElement('canvas');
      small.width = 36;
      small.height = 48;
      small.getContext('2d').drawImage(images.degraded, (x0 + x1) / 2 - cw / 2, (y0 + y1) / 2 - ch / 2, cw, ch, 0, 0, 36, 48);
      ctx.drawImage(small, 0, 0, 36, 48, 0, 0, canvas.width, canvas.height);
    } else {
      ctx.fillStyle = '#5C5C57';
      ctx.font = Math.round(10 * dpr) + 'px monospace';
      ctx.fillText('NO_FRAME', 10 * dpr, 20 * dpr);
    }
    brackets(ctx, canvas.width, canvas.height, dpr);
  }

  function drawPortrait(canvas) {
    const dpr = devicePixelRatio || 1;
    const W = canvas.width = Math.round(120 * dpr);
    const H = canvas.height = Math.round(160 * dpr);
    const ctx = canvas.getContext('2d');
    const v = NOMOS.visitor;
    ctx.fillStyle = '#121211';
    ctx.fillRect(0, 0, W, H);
    // The page as a map: one hairline per section boundary.
    const full = document.documentElement.scrollHeight;
    ctx.fillStyle = '#3A3A37';
    for (const section of document.querySelectorAll('main > section, .technical-grid > section')) {
      const y = Math.round(section.getBoundingClientRect().top + scrollY) / full * H;
      ctx.fillRect(0, Math.round(y), W, Math.max(1, Math.round(dpr)));
    }
    ctx.strokeStyle = '#8E8E87';
    ctx.lineWidth = Math.max(1, Math.round(dpr));
    ctx.strokeRect(1, Math.round(scrollY / full * H), W - 2, Math.max(2, Math.round(innerHeight / full * H)));
    if (v && v.trail.length > 1) {
      ctx.fillStyle = '#E0E0D9';
      for (const [x, y] of v.trail) ctx.fillRect(Math.round(x * (W - 2)), Math.round(y * (H - 2)), Math.round(dpr), Math.round(dpr));
    }
    if (v) {
      ctx.fillStyle = '#D91E18';
      const size = Math.round(3 * dpr);
      for (const [x, y] of v.clicks.slice(-80)) ctx.fillRect(Math.round(x * W) - 1, Math.round(y * H) - 1, size, size);
    }
    brackets(ctx, W, H, dpr);
  }

  function brackets(ctx, W, H, dpr) {
    const arm = Math.round(12 * dpr);
    const unit = Math.max(1, Math.round(dpr));
    ctx.fillStyle = '#D91E18';
    for (const [x, y, sx, sy] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]]) {
      ctx.fillRect(sx > 0 ? x : x - arm, sy > 0 ? y : y - unit, arm, unit);
      ctx.fillRect(sx > 0 ? x : x - unit, sy > 0 ? y : y - arm, unit, arm);
    }
  }

  class Dossier {
    constructor(host, live) {
      this.host = host;
      this.live = live;
      this.timers = [];
      this.subject = null;
    }

    clear() {
      this.timers.forEach(clearTimeout);
      this.timers = [];
      if (this.closePeek) this.closePeek();
      this.closePeek = null;
    }

    later(fn, ms) { this.timers.push(setTimeout(fn, ms)); }

    show(subject, source = {}) {
      this.clear();
      this.subject = subject;
      this.source = source;
      const hot = subject.score >= THRESHOLD;
      const over = subject.score - THRESHOLD;
      const cells = Array.from({ length: CELLS }, (_, i) => `<i${i >= THRESHOLD / 5 ? ' class="over"' : ''}></i>`).join('');
      const rows = subject.factors.map(([dimension, reading, points, warm]) => `
        <tr data-step${warm ? ' class="hot"' : ''}><th scope="row">${esc(dimension)}</th><td${warm ? ' data-red-text' : ''}>${esc(reading)}</td><td>+${points}</td></tr>`).join('');
      const leak = subject.leak ? `
        <div class="dossier-leak" data-step data-leak>
          <p class="leak-label"><span data-red-text>附加观测 · L4</span><span>来源：${esc(subject.leak.source)}</span></p>
          <div class="leak-body">
            <p class="leak-text"></p>
            <button type="button" class="leak-cover" aria-label="显示被遮蔽的 L4 字段" aria-pressed="false" hidden><span>■■■■ 超出公开授权</span><span>${matchMedia('(pointer: fine)').matches ? '悬停查看' : '点按查看'}</span></button>
          </div>
        </div>` : '';
      this.host.innerHTML = `
        <article class="dossier"${hot ? ' data-hot' : ''} aria-labelledby="${this.host.id}-title">
          <header class="dossier-head">
            <figure class="dossier-figure">
              <canvas class="dossier-crop" aria-hidden="true"></canvas>
              <figcaption>${subject.visitor ? '肖像：您的指针轨迹' : '面部已几何折叠 · v4.2'}</figcaption>
            </figure>
            <div class="dossier-id">
              <p class="dossier-code">${esc(subject.code)} // ${esc(subject.cam)} // ${new Date().toTimeString().slice(0, 8)}</p>
              <h3 class="dossier-title" id="${this.host.id}-title" tabindex="-1">${esc(subject.profile)}</h3>
              <p class="dossier-meta">${esc(subject.meta || '首次入网 ' + subject.since + ' · 今日经过节点 ' + subject.nodes + ' 个')}</p>
            </div>
          </header>
          <div class="dossier-score" data-step data-score>
            <p class="score-line"><span class="score-label">综合危险度</span><b class="score-num"${hot ? ' data-red-text' : ''}>0</b><span class="score-max">/ 100</span></p>
            <div class="score-bar" aria-hidden="true">${cells}</div>
            <p class="score-note">处置阈值 ${THRESHOLD} · ${hot ? '高于阈值 ' + over + ' 分' : '低于阈值 ' + -over + ' 分'}</p>
          </div>
          <table class="dossier-factors">
            <caption>评分依据 · 每项得分直接相加</caption>
            <thead><tr><th scope="col">维度</th><th scope="col">读数</th><th scope="col">得分</th></tr></thead>
            <tbody>${rows}</tbody>
            <tfoot data-step><tr><th scope="row" colspan="2">合计</th><td>${subject.score}</td></tr></tfoot>
          </table>${leak}
          <p class="dossier-action" data-step><span>处置建议</span><strong${hot ? ' data-red-text' : ''}>${esc(subject.action)}</strong></p>
          <footer class="dossier-foot" data-step>
            <button type="button" class="appeal">对评估有异议</button>
            <p class="appeal-log"></p>
            <small>${esc(subject.note || '本评估由机器出具，已尽量使用您能理解的语言。')}</small>
          </footer>
        </article>`;

      const canvas = this.host.querySelector('.dossier-crop');
      if (subject.visitor) drawPortrait(canvas);
      else drawCrop(canvas, source.feed, subject.box);
      if (this.live) {
        this.live.textContent = subject.code + '，综合危险度 ' + subject.score + '，' + (hot ? '高于' : '低于') + '处置阈值。处置建议：' + subject.action + '。';
      }
      this.wireAppeal();
      this.play();
    }

    play() {
      const steps = [...this.host.querySelectorAll('[data-step]')];
      if (reduced.matches) {
        this.fillScore(this.subject.score);
        const leak = this.host.querySelector('[data-leak]');
        if (leak) this.printLeak(leak, true);
        return;
      }
      steps.forEach(step => step.setAttribute('data-pending', ''));
      const pace = cadence();
      let at = 0;
      for (const step of steps) {
        this.later(() => {
          step.removeAttribute('data-pending');
          if (step.hasAttribute('data-score')) this.countUp();
          if (step.hasAttribute('data-leak')) this.printLeak(step, false);
        }, at);
        at += step.hasAttribute('data-score') ? pace * 4 : step.hasAttribute('data-leak') ? pace * 2 + this.subject.leak.text.length * 26 : pace;
      }
    }

    fillScore(value) {
      const num = this.host.querySelector('.score-num');
      if (!num) return;
      num.textContent = value;
      this.host.querySelectorAll('.score-bar i').forEach((cell, i) => cell.classList.toggle('on', i < Math.ceil(value / 5)));
    }

    countUp() {
      const target = this.subject.score;
      const step = Math.max(1, Math.ceil(target / 12));
      let value = 0;
      const tick = () => {
        value = Math.min(target, value + step);
        this.fillScore(value);
        if (value < target) this.later(tick, 34);
      };
      tick();
    }

    printLeak(step, instant) {
      const text = this.subject.leak.text;
      const out = step.querySelector('.leak-text');
      const cover = step.querySelector('.leak-cover');
      if (instant) out.textContent = text;
      else {
        let i = 0;
        const type = () => {
          out.textContent = text.slice(0, ++i);
          if (i < text.length) this.later(type, 26);
        };
        type();
      }
      if (this.subject.visitor) return;
      // The field is legible for a moment, then the page remembers it should not have printed it.
      this.later(() => {
        cover.hidden = false;
        rail('L4_FIELD_RENDERED // ' + this.subject.code + ' // RE-OCCLUDED');
        this.wirePeek(step.querySelector('.leak-body'), cover);
      }, instant ? 0 : text.length * 26 + 2400);
    }

    wirePeek(body, cover) {
      const subject = this.subject;
      const visitor = NOMOS.visitor;
      let openedAt = 0;
      let auto = 0;
      const open = () => {
        if (openedAt) return;
        openedAt = performance.now();
        body.classList.add('peeking');
        cover.setAttribute('aria-pressed', 'true');
        rail('L4_PEEK: ' + subject.code);
        if (visitor && ++visitor.peeks === 1) say('peek', '您也想知道，对吗？');
      };
      const close = () => {
        if (!openedAt) return;
        const ms = performance.now() - openedAt;
        openedAt = 0;
        clearTimeout(auto);
        body.classList.remove('peeking');
        cover.setAttribute('aria-pressed', 'false');
        rail('L4_PEEK_END: ' + (ms / 1000).toFixed(1) + 's // VIEWER_NOTED');
        if (visitor) {
          visitor.peekMs += ms;
          visitor.peeked.set(subject.id, (visitor.peeked.get(subject.id) || 0) + ms);
        }
      };
      this.closePeek = close;
      body.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') open(); });
      body.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') close(); });
      cover.addEventListener('click', () => {
        if (openedAt && matchMedia('(pointer: fine)').matches && cover.matches(':hover')) return;
        if (openedAt) close();
        else {
          open();
          auto = setTimeout(close, 5000);
        }
      });
    }

    wireAppeal() {
      const subject = this.subject;
      const button = this.host.querySelector('.appeal');
      const out = this.host.querySelector('.appeal-log');
      button.addEventListener('click', () => {
        const visitor = NOMOS.visitor;
        if (visitor) visitor.appeals++;
        const number = 'AP-' + Date.now().toString(36).toUpperCase().slice(-6);
        if (subject.visitor) {
          out.textContent = '申诉 ' + number + ' 已受理。';
          this.later(() => {
            subject.score = Math.min(100, subject.score + 2);
            subject.factors.push(['申诉', number, 2]);
            out.textContent = '申诉 ' + number + ' 已驳回，依据推论 4.2。本次申诉已计入评分（+2）。';
            this.fillScore(subject.score);
            if (this.onScore) this.onScore(subject.score);
          }, 350);
        } else {
          out.textContent = '您正在代 ' + subject.code + ' 申诉。';
          this.later(() => {
            out.textContent = '代理申诉不予受理。您的代理行为已记录。';
          }, 350);
        }
        out.toggleAttribute('data-red-text', true);
        out.classList.add('alert');
        rail('APPEAL ' + number + ' // ' + subject.code + ' // AUTO_REJECTED 0.35s');
        say('appeal', '我们理解您的感受。');
      });
    }
  }

  function startAssess() {
    const section = document.getElementById('assess');
    const scene = window.NOMOS_SCENES.assess;
    const index = section.querySelector('.subject-index');
    const live = document.getElementById('assess-live');
    const host = document.getElementById('assess-dossier');
    const dossier = new Dossier(host, live);
    const people = new Map(scene.boxes.filter(box => box.kind === 'BIO')
      .map(box => subjectFor(box.id, scene)).sort((a, b) => b.score - a.score).map(subject => [subject.id, subject]));
    const feed = new NOMOS.Feed(document.getElementById('assess-feed'), null, {
      onSelect: id => choose(id, true),
      onHover: id => index.querySelectorAll('.subject').forEach(button => button.classList.toggle('is-hover', button.dataset.id === id)),
    });
    for (const subject of people.values()) feed.tags.set(subject.id, { text: '▲' + subject.score, full: 'THREAT ' + subject.score, hot: subject.score >= THRESHOLD });
    feed.setScene('assess');

    index.innerHTML = [...people.values()].map(subject => `
      <button type="button" class="subject" data-id="${subject.id}" aria-pressed="false" aria-controls="assess-dossier"${subject.score >= THRESHOLD ? ' data-hot' : ''}>
        <span>0x${subject.id}</span><b${subject.score >= THRESHOLD ? ' data-red-text' : ''}>${subject.score}</b>
      </button>`).join('') + `
      <button type="button" class="subject subject-visitor" data-id="VISITOR" aria-pressed="false" aria-controls="assess-dossier">
        <span>访客 · 您</span><b>--</b>
      </button>`;
    const buttons = [...index.querySelectorAll('.subject')];

    let current = null;
    let since = 0;
    let stare = 0;
    let shown = false;
    function account() {
      const visitor = NOMOS.visitor;
      if (current && visitor) visitor.viewed.set(current, (visitor.viewed.get(current) || 0) + performance.now() - since);
    }
    function choose(id, fromFeed) {
      account();
      current = id;
      since = performance.now();
      clearTimeout(stare);
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.id === id)));
      if (id === 'VISITOR') {
        feed.select(null);
        const self = visitorSubject(people);
        dossier.onScore = score => { index.querySelector('.subject-visitor b').textContent = score; };
        dossier.show(self);
        dossier.onScore(self.score);
        rail('ASSESS: VISITOR // SELF');
      } else {
        dossier.onScore = null;
        feed.select(id);
        dossier.show(people.get(id), { feed });
        rail('ASSESS: OBJ_0x' + id + ' // THREAT ' + people.get(id).score);
        stare = setTimeout(() => {
          if (current === id && shown) say('stare', '您看 0x' + id + ' 看了 14 秒。我们也是。');
        }, 14000);
      }
      if (fromFeed && matchMedia('(max-width: 899px)').matches) host.scrollIntoView({ block: 'start' });
    }
    buttons.forEach((button, i) => {
      button.addEventListener('click', () => choose(button.dataset.id, false));
      button.addEventListener('keydown', event => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        buttons[(i + step + buttons.length) % buttons.length].focus();
      });
    });

    new IntersectionObserver(([entry]) => {
      shown = entry.isIntersecting;
      // First sight: open the file the machine is most interested in, so nothing waits on a click.
      if (shown && !current) choose('7E40', false);
    }, { threshold: .2 }).observe(section);

    startDrawer(live);
  }

  // Everyone in every other feed opens in a side drawer with the same renderer.
  function startDrawer(live) {
    const drawer = document.getElementById('dossier-drawer');
    const dossier = new Dossier(drawer.querySelector('.dossier-host'), live);
    const label = drawer.querySelector('.drawer-cam');
    let owner = null;
    let returnTo = null;
    function close() {
      if (drawer.hidden) return;
      dossier.clear();
      drawer.hidden = true;
      if (owner) owner.select(null);
      owner = null;
      if (returnTo && returnTo.isConnected) returnTo.focus({ preventScroll: true });
    }
    NOMOS.assessFromFeed = (id, feed) => {
      if (owner && owner !== feed) owner.select(null);
      owner = feed;
      feed.select(id);
      const subject = subjectFor(id, feed.scene);
      label.textContent = feed.scene.cam;
      if (drawer.hidden) returnTo = document.activeElement;
      drawer.hidden = false;
      dossier.show(subject, { feed });
      drawer.querySelector('.dossier-title').focus({ preventScroll: true });
      rail('ASSESS: ' + subject.code + ' // ' + feed.scene.cam);
    };
    drawer.querySelector('.drawer-close').addEventListener('click', close);
    addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
  }

  NOMOS.startAssess = startAssess;
}(window.NOMOS));
