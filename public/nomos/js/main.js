(function (NOMOS) {
  'use strict';

  const inspector = document.getElementById('inspector');
  const log = document.getElementById('case-log');
  const switches = [...inspector.querySelectorAll('[data-layer]')];
  const cases = [...inspector.querySelectorAll('[data-case]')];
  const assess = { onSelect: (id, feed) => NOMOS.assessFromFeed(id, feed) };
  NOMOS.assessOptions = assess;
  const hero = new NOMOS.Feed(document.getElementById('hero-feed'), null, assess);
  let startupTimers = [];
  let idleTimer = 0;
  let visible = false;
  let frame = 0;
  let opening = false;
  let queuedLogs = null;
  let pending = [];
  const caseFeed = new NOMOS.Feed(document.getElementById('case-feed'), line => {
    if (opening) pending.push(line);
    else print(line);
  }, assess);

  function print(line) {
    NOMOS.appendLine(log, line, 72, NOMOS.alertLine(line));
  }

  function idle() {
    idleTimer = setTimeout(() => {
      if (visible && !document.hidden && caseFeed.layers[3]) {
        frame += 18 + Math.floor(Math.random() * 13);
        const index = Math.floor(Math.random() * caseFeed.scene.boxes.length);
        const box = caseFeed.scene.boxes[index];
        if (frame % 4 === 0) print(box ? 'RE-DETECT: OBJ_0x' + box.id : 'RE-DETECT: NO_OBJECT / MESH_PERSIST');
        else print('FRAME_CNT: ' + String(frame).padStart(7, '0') + ' // TAXONOMY_IDLE');
      }
      idle();
    }, 1150 + Math.random() * 1150);
  }

  function openCase(id) {
    for (const timer of startupTimers) clearTimeout(timer);
    clearTimeout(idleTimer);
    startupTimers = [];
    pending = [];
    frame = 0;
    opening = true;
    log.replaceChildren();
    cases.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.case === id)));
    caseFeed.setScene(id);
    queuedLogs = window.NOMOS_SCENES[id].log;
    if (visible) playOpening();
  }

  function playOpening() {
    if (!queuedLogs) return;
    const lines = queuedLogs;
    queuedLogs = null;
    lines.forEach((line, index) => startupTimers.push(setTimeout(() => print(line), 55 + index * 230)));
    startupTimers.push(setTimeout(() => {
      opening = false;
      pending.forEach(print);
      pending = [];
      idle();
    }, 100 + Math.max(0, lines.length - 1) * 230));
  }

  function toggle(index) {
    const button = switches[index];
    const next = !caseFeed.layers[index];
    button.setAttribute('aria-checked', String(next));
    button.querySelector('.switch-value').textContent = next ? 'ON' : 'OFF';
    caseFeed.setLayer(index, next);
    if (index === 3) {
      log.classList.toggle('log-off', !next);
      log.tabIndex = next ? 0 : -1;
    }
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .001;
    if (visible) playOpening();
  }, { threshold: .001 }).observe(inspector);
  addEventListener('keydown', event => {
    if (!visible || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!document.getElementById('fault-overlay').hidden) return;
    if (/^[0-3]$/.test(event.key)) toggle(Number(event.key));
  });
  switches.forEach((button, index) => button.addEventListener('click', () => toggle(index)));
  cases.forEach(button => button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') !== 'true') openCase(button.dataset.case);
  }));
  hero.setScene('hero');
  openCase('inc-0419');

  const warm = work => 'requestIdleCallback' in window ? requestIdleCallback(work, { timeout: 1800 }) : setTimeout(work, 180);
  warm(() => NOMOS.warmScene('inc-0892').then(() => warm(() => NOMOS.warmScene('inc-1104'))));
  NOMOS.startTelemetry();
  NOMOS.startAssess();
  NOMOS.startSolutions();
  NOMOS.startFaults();

  if (new URLSearchParams(location.search).has('debug')) {
    const viewport = () => ({ left: 0, top: 32, right: document.documentElement.clientWidth, bottom: innerHeight - (innerWidth < 900 ? 28 : 0) });
    const bounds = (a, b) => ({
      left: Math.max(a.left, b.left), top: Math.max(a.top, b.top),
      right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom),
    });
    const area = rect => Math.max(0, rect.right - rect.left) * Math.max(0, rect.bottom - rect.top);

    function visibleRed() {
      let sum = 0;
      const overlay = document.getElementById('fault-overlay');
      if (!overlay.hidden) return area(overlay.querySelector('.fault-scan').getBoundingClientRect());
      const view = viewport();
      for (const feed of NOMOS.geometryFeeds) {
        if (!feed.visible || !feed.layers[2]) continue;
        const rect = feed.element.getBoundingClientRect();
        const clip = bounds(rect, view);
        const copy = feed.element.querySelector('.hero-copy');
        const covered = copy ? copy.getBoundingClientRect() : null;
        for (const [x, y, width, height] of feed.redMarks) {
          const mark = bounds({ left: rect.left + x, top: rect.top + y, right: rect.left + x + width, bottom: rect.top + y + height }, clip);
          sum += area(mark) - (covered ? area(bounds(mark, covered)) : 0);
        }
      }
      const screen = { ...view, top: 0, bottom: innerHeight };
      for (const element of document.querySelectorAll('[data-red], [data-red-stroke], [data-red-text], .failover .fault-metric')) {
        if (!element.getClientRects().length || getComputedStyle(element).visibility === 'hidden') continue;
        const clipping = element.closest('.feed, .case-log, .rail-stream');
        const region = element.closest('.telemetry, .rail, .crosshair') ? screen : view;
        const clip = clipping ? bounds(clipping.getBoundingClientRect(), region) : region;
        const rect = element.getBoundingClientRect();
        if (element.hasAttribute('data-red-stroke')) {
          const { left, right, top, bottom } = rect;
          sum += area(bounds({ left, right, top, bottom: top + 1 }, clip))
            + area(bounds({ left, right, top: bottom - 1, bottom }, clip))
            + area(bounds({ left, right: left + 1, top: top + 1, bottom: bottom - 1 }, clip))
            + area(bounds({ left: right - 1, right, top: top + 1, bottom: bottom - 1 }, clip));
        } else if (element.hasAttribute('data-red')) {
          sum += area(bounds(rect, clip));
        } else {
          const text = document.createRange();
          text.selectNodeContents(element);
          for (const line of text.getClientRects()) sum += area(bounds(line, clip));
        }
      }
      return sum;
    }

    setInterval(() => {
      if (document.hidden) return;
      const percentage = 100 * visibleRed() / (document.documentElement.clientWidth * innerHeight);
      console.info('[NOMOS] Visible red area ≤ ' + percentage.toFixed(3) + '% of viewport');
    }, 1000);
  }
}(window.NOMOS));
