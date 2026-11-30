(function (NOMOS) {
  'use strict';

  const FRAME_MS = 1000 / 12;
  const JST_START = Date.UTC(2026, 10, 30, 17, 42, 8, 311);
  const started = performance.now();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const noFeeds = new URLSearchParams(location.search).has('nofeeds');
  const debug = new URLSearchParams(location.search).has('debug');
  const cache = new Map();
  const feeds = new Set();
  const palette = getComputedStyle(document.documentElement);
  const token = name => palette.getPropertyValue(name).trim();
  const alertLine = text => text.startsWith('[ERR') || text.includes('->');
  const pad = value => String(Math.round(value)).padStart(4, '0');
  const nextGlitch = () => 5000 + Math.random() * 6000;
  const red = token('--wound-red');
  const archive = token('--bg-archive');
  const surface = token('--bg-surface');
  const ink = token('--ink-primary');
  const black = token('--occlusion-black');
  const mono = token('--font-mono');

  function sceneImage(id) {
    if (!cache.has(id)) cache.set(id, NOMOS.media.prepare(id, window.NOMOS_SCENES[id], noFeeds));
    return cache.get(id);
  }

  let animation = 0;
  function wake() {
    if (!animation && !document.hidden && [...feeds].some(feed => feed.visible)) {
      animation = requestAnimationFrame(frame);
    }
  }
  function frame(now) {
    animation = 0;
    if (document.hidden) return;
    for (const feed of feeds) if (feed.visible) feed.tick(now);
    wake();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(animation);
      animation = 0;
      for (const feed of feeds) feed.sleep();
    } else wake();
  });

  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const feed = [...feeds].find(item => item.element === entry.target);
      feed.visible = entry.isIntersecting;
      if (!feed.visible) feed.sleep();
      else feed.resize();
    }
    wake();
  });

  class Feed {
    constructor(element, onEvent, options = {}) {
      this.element = element;
      this.onEvent = onEvent;
      this.options = options;
      // Assessment: BIO boxes become targets. tags holds a per-id chip suffix ({ text, hot }).
      this.tags = new Map();
      this.selected = null;
      this.hover = null;
      this.hits = [];
      this.layers = [true, true, true, true];
      this.redMarks = [];
      this.lastFrame = 0;
      this.lastClock = 0;
      this.glitchAt = 0;
      this.combUntil = 0;
      this.mediaDirty = true;
      this.visible = false;
      element.insertAdjacentHTML('afterbegin', `
        <canvas class="feed-media" aria-hidden="true"></canvas>
        <div class="feed-decay" aria-hidden="true">
          <i class="grain"></i><i class="scanlines"></i><i class="vignette"></i>
          <i class="lens-spot"></i><i class="lens-spot"></i><i class="lens-spot"></i>
        </div>
        <canvas class="feed-geometry" aria-hidden="true"></canvas>
        <div class="feed-notes"><span class="feed-anomaly" hidden></span><span class="feed-event" hidden></span></div>
        <div class="feed-meta" aria-hidden="true">
          <span class="camera-id"></span><time></time>
          <span class="rec">REC <i class="red-dot" data-red></i></span>
        </div>`);
      this.media = element.querySelector('.feed-media');
      this.decay = element.querySelector('.feed-decay');
      this.geometry = element.querySelector('.feed-geometry');
      this.noteLayer = element.querySelector('.feed-notes');
      this.note = element.querySelector('.feed-anomaly');
      this.event = element.querySelector('.feed-event');
      this.clock = element.querySelector('time');
      this.ctx = this.geometry.getContext('2d');
      this.camera = this.media.getContext('2d', { alpha: false });
      this.combed = null;
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(element);
      feeds.add(this);
      visibility.observe(element);
      this.resize();
      if (options.onSelect) this.listen();
    }

    listen() {
      const { element } = this;
      element.classList.add('feed-targets');
      const at = event => {
        // Only the bare picture is a target; copy panels and chrome laid over the feed are not.
        if (event.target !== element) return null;
        const rect = element.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        let best = null;
        for (const hit of this.hits) {
          if (x < hit.x || y < hit.y || x > hit.x + hit.w || y > hit.y + hit.h) continue;
          if (!best || hit.w * hit.h < best.w * best.h) best = hit;
        }
        return best;
      };
      element.addEventListener('pointermove', event => {
        const hit = at(event);
        const id = hit ? hit.id : null;
        element.classList.toggle('feed-on-target', Boolean(id));
        if (id === this.hover) return;
        this.hover = id;
        if (this.options.onHover) this.options.onHover(id);
        this.drawGeometry();
      });
      element.addEventListener('pointerleave', () => {
        element.classList.remove('feed-on-target');
        if (this.hover === null) return;
        this.hover = null;
        if (this.options.onHover) this.options.onHover(null);
        this.drawGeometry();
      });
      element.addEventListener('click', event => {
        const hit = at(event);
        if (hit) this.options.onSelect(hit.id, this);
      });
    }

    select(id) {
      this.selected = id;
      this.drawGeometry();
    }

    setScene(id) {
      const scene = window.NOMOS_SCENES[id];
      this.scene = scene;
      this.boxes = new Map(scene.boxes.map(box => [box.id, box]));
      this.images = null;
      this.event.hidden = true;
      this.sleep();
      this.element.querySelector('.camera-id').textContent = scene.cam;
      this.note.hidden = !scene.anomaly;
      if (scene.anomaly) {
        const { at, text } = scene.anomaly;
        const hot = Boolean(this.boxes.get(at)?.flag) || alertLine(text);
        this.note.textContent = text;
        this.note.classList.toggle('alert', hot);
        this.note.toggleAttribute('data-red-text', hot);
      }
      this.updateClock(performance.now());
      this.render();
      sceneImage(id).then(images => {
        if (this.scene !== scene) return;
        this.images = images;
        this.mediaDirty = true;
        if (this.visible && !document.hidden) this.drawMedia();
      });
    }

    setLayer(index, enabled) {
      this.layers[index] = enabled;
      this.element.classList.toggle('feed-collapse', this.collapse);
      this.media.hidden = !this.layers[0];
      this.decay.hidden = !this.layers[1];
      this.geometry.hidden = !this.layers[2];
      this.noteLayer.hidden = !this.layers[3];
      if (index <= 1) this.sleep();
      this.render();
    }

    get collapse() { return !this.layers[0] && !this.layers[1]; }

    sleep() {
      this.glitchAt = 0;
      this.combUntil = 0;
      this.mediaDirty = true;
      this.event.hidden = true;
    }

    resize() {
      const { width, height } = this.element.getBoundingClientRect();
      const dpr = devicePixelRatio || 1;
      const w = Math.max(1, Math.round(width * dpr));
      const h = Math.max(1, Math.round(height * dpr));
      this.dpr = dpr;
      if (this.w !== w || this.h !== h) {
        this.w = this.geometry.width = this.media.width = w;
        this.h = this.geometry.height = this.media.height = h;
        this.mediaDirty = true;
        this.render();
      }
    }

    cover() {
      const { w, h, focus } = this.scene;
      const scale = Math.max(this.w / w, this.h / h);
      return { scale, x: (this.w - w * scale) * focus[0], y: (this.h - h * scale) * focus[1] };
    }

    point(x, y, transform) {
      if (this.layers[0] && this.layers[1]) {
        [x, y] = NOMOS.media.distortPoint(x, y, this.scene.w, this.scene.h);
      }
      return [transform.x + x * transform.scale, transform.y + y * transform.scale];
    }

    resolve(target) {
      if (Array.isArray(target)) return target;
      const box = this.boxes.get(target);
      return box && [box.x + box.w / 2, box.y + box.h / 2, '0x' + box.id];
    }

    updateNote() {
      if (!this.scene.anomaly || !this.layers[3]) return;
      const target = this.scene.anomaly.at;
      const box = this.boxes.get(target);
      const anchor = box ? [box.x, box.y + box.h] : this.resolve(target);
      if (!anchor) return;
      const [x, y] = this.point(...anchor, this.cover());
      this.note.style.left = Math.round(x / this.dpr) + 'px';
      this.note.style.top = (Math.round(y / this.dpr) + 4) + 'px';
    }

    updateClock(now) {
      this.clock.textContent = new Date(JST_START + now - started).toISOString().slice(0, 23).replace('T', ' ') + ' JST';
      this.lastClock = now;
    }

    render() {
      if (!this.scene) return;
      this.drawMedia();
      this.updateNote();
      this.drawGeometry();
    }

    drawMedia() {
      this.mediaDirty = false;
      if (!this.layers[0]) return;
      const { camera: ctx, scene, images, w, h } = this;
      ctx.fillStyle = token('--bg-feed-void');
      ctx.fillRect(0, 0, w, h);
      if (!images) return;
      const { x, y, scale } = this.cover();
      const source = this.layers[1] ? images.degraded : images.raw;
      ctx.drawImage(source, x, y, scene.w * scale, scene.h * scale);
    }

    comb() {
      const scratch = this.combed || (this.combed = document.createElement('canvas'));
      scratch.width = this.w;
      const band = scratch.height = Math.max(8, Math.round(this.h * (.07 + Math.random() * .10)));
      const y = Math.floor(this.h * (.15 + Math.random() * .65));
      scratch.getContext('2d').drawImage(this.media, 0, y, this.w, band, 0, 0, this.w, band);
      const shift = Math.max(1, Math.round((Math.random() > .55 ? 3 : 2) * this.dpr));
      for (let row = 1; row < band; row += 2) {
        this.camera.drawImage(scratch, 0, row, this.w - shift, 1, shift, y + row, this.w - shift, 1);
      }
    }

    tick(now) {
      if (!this.scene) return;
      if (this.mediaDirty || (this.combUntil && now >= this.combUntil)) {
        this.combUntil = 0;
        this.drawMedia();
      }
      if (now - this.lastClock > 80) this.updateClock(now);
      if (!this.event.hidden && now >= this.eventUntil) this.event.hidden = true;
      const physical = !reduced.matches && this.layers[1] && (this.layers[0] ? this.images : true);
      if (!physical) this.glitchAt = 0;
      else if (!this.glitchAt) this.glitchAt = now + nextGlitch();
      if (now - this.lastFrame < FRAME_MS - 5) return;
      this.lastFrame = now;
      if (physical && now >= this.glitchAt) {
        this.glitchAt = now + nextGlitch();
        const interlace = this.layers[0] && Math.random() > .5;
        this.report(interlace ? 'INTERLACE_BAND // FIELD_OFFSET' : 'FRAME_DROP // REPEAT_PREVIOUS', now);
        if (!interlace) return;
        this.comb();
        this.combUntil = now + 80;
      }
      this.drawGeometry();
    }

    report(text, now) {
      if (this.onEvent) this.onEvent(text);
      else {
        this.event.textContent = text;
        this.event.hidden = false;
        this.eventUntil = now + 1300;
      }
    }


    drawGeometry() {
      this.redMarks = [];
      if (!this.layers[2]) return;
      const { ctx, dpr, w, h } = this;
      const unit = Math.max(1, Math.round(dpr));
      const transform = this.cover();
      const point = (x, y) => this.point(x, y, transform);
      const foreground = this.collapse ? ink : '#D4D4CD';
      const lineInk = this.collapse ? ink : '#BCBCB4';
      const noteInk = this.collapse ? ink : '#E0E0D9';
      ctx.clearRect(0, 0, w, h);
      ctx.font = Math.round(10 * dpr) + 'px ' + mono;
      ctx.textBaseline = 'top';

      const mark = (x, y, width, height) => {
        if (debug) this.redMarks.push([x / dpr, y / dpr, width / dpr, height / dpr]);
      };
      const fill = (x, y, width, height, color) => {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, width, height);
        if (color === red) mark(x, y, width, height);
      };
      const type = (text, x, y, color) => {
        x = Math.round(x);
        y = Math.round(y);
        ctx.fillStyle = color;
        ctx.fillText(text, x, y);
        if (color === red && debug) mark(x, y, ctx.measureText(text).width, 10 * dpr);
      };
      const stroke = (x, y, width, height, color) => {
        const half = Math.floor((unit - 1) / 2);
        fill(x - half, y - half, width + unit, unit, color);
        fill(x - half, y + height - half, width + unit, unit, color);
        fill(x - half, y - half + unit, unit, Math.max(0, height - unit), color);
        fill(x + width - half, y - half + unit, unit, Math.max(0, height - unit), color);
      };
      const line = (from, to, color, dash = null) => {
        // Rasterize on device-pixel centers so diagonal runs have hard edges too.
        let [x, y] = from.map(Math.round);
        const [endX, endY] = to.map(Math.round);
        const dx = Math.abs(endX - x);
        const dy = Math.abs(endY - y);
        const sx = x < endX ? 1 : -1;
        const sy = y < endY ? 1 : -1;
        if (!dash && (dx === 0 || dy === 0)) {
          fill(Math.min(x, endX), Math.min(y, endY), dx + unit, dy + unit, color);
          return;
        }
        const step = Math.hypot(dx, dy) / Math.max(dx, dy, 1);
        let error = dx - dy;
        let distance = 0;
        const half = Math.floor((unit - 1) / 2);
        ctx.fillStyle = color;
        ctx.beginPath();
        for (;;) {
          if (!dash || (distance % ((dash[0] + dash[1]) * dpr)) < dash[0] * dpr) {
            if (x > -unit && y > -unit && x < w + unit && y < h + unit) {
              ctx.rect(x - half, y - half, unit, unit);
              if (color === red) mark(x - half, y - half, unit, unit);
            }
          }
          if (x === endX && y === endY) break;
          const twice = 2 * error;
          if (twice > -dy) { error -= dy; x += sx; }
          if (twice < dx) { error += dx; y += sy; }
          distance += step;
        }
        ctx.fill();
      };

      // Segmentation masks: the detector's low-resolution bitmask, filled flat. Bone masks cut people out
      // of the record down to the archive paper; red marks the one that does not classify.
      if (!this.collapse) {
        for (const mask of this.scene.masks || []) {
          if (mask.select && mask.at !== this.selected) continue;
          const color = mask.fill === 'red' ? red : archive;
          const size = mask.cell || 8;
          for (const [x, y, width] of mask.runs) {
            const [left, top] = point(x, y);
            const [right, bottom] = point(x + width, y + size);
            const l = Math.floor(left), t = Math.floor(top);
            fill(l, t, Math.ceil(right) - l, Math.ceil(bottom) - t, color);
          }
        }
      }

      for (const ray of this.scene.rays) {
        const from = point(...ray.from);
        const color = ray.red ? red : lineInk;
        if (!ray.quiet) type(ray.name, from[0] + 4 * dpr, from[1] - 11 * dpr, color);
        for (const target of ray.to) {
          const anchor = this.resolve(target);
          if (!anchor) continue;
          const to = point(anchor[0], anchor[1]);
          const distance = Math.hypot(ray.from[0] - anchor[0], ray.from[1] - anchor[1]) * this.scene.mpp;
          const reading = ray.unit === 'dBm'
            ? (-39 - 20 * Math.log10(1 + distance)).toFixed(1) + 'dBm'
            : 'd=' + distance.toFixed(1) + 'm';
          line(from, to, color);
          if (!ray.quiet) type(reading, (from[0] + to[0]) / 2 + 3 * dpr, (from[1] + to[1]) / 2 - 9 * dpr, color);
        }
      }

      ctx.setLineDash([3, 3]);
      const dash = ctx.getLineDash();
      for (const mesh of this.scene.mesh) {
        const nodes = mesh.nodes.map(node => this.resolve(node));
        for (const [a, b] of mesh.edges) {
          if (nodes[a] && nodes[b]) line(point(...nodes[a]), point(...nodes[b]), lineInk, dash);
        }
        for (const node of nodes) {
          if (!node) continue;
          const [x, y] = point(...node).map(Math.round);
          const radius = Math.round(2 * dpr);
          stroke(x - radius, y - radius, radius * 2, radius * 2, lineInk);
          if (node[2]) type(node[2], x + 5 * dpr, y + 4 * dpr, noteInk);
        }
      }
      ctx.setLineDash([]);

      const targets = Boolean(this.options.onSelect);
      this.hits = [];
      let lock = null;
      for (const box of this.scene.boxes) {
        const { x, y, w, h, kind, id, flag } = box;
        const tag = this.tags.get(id);
        const chosen = id === this.selected;
        const hovered = id === this.hover && !chosen;
        const hot = Boolean(flag || (tag && tag.hot) || chosen);
        const color = hot ? red : hovered ? '#FFFFFF' : this.selected ? '#8E8E87' : foreground;
        if (targets && kind === 'BIO') {
          const [l, t] = point(x, y);
          const [r, b] = point(x + w, y + h);
          this.hits.push({ id, x: l / dpr, y: t / dpr, w: (r - l) / dpr, h: (b - t) / dpr });
        }
        const jitter = () => chosen ? 0 : (Math.floor(Math.random() * 3) - 1) * dpr;
        if (this.collapse && kind === 'BIO') {
          const cx = x + w / 2;
          const cy = y + h / 2;
          const [dx, dy] = point(cx, cy).map(Math.round);
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(dx, dy, 1.5 * dpr, 0, 2 * Math.PI);
          ctx.fill();
          if (flag) mark(dx - 1.5 * dpr, dy - 1.5 * dpr, 3 * dpr, 3 * dpr);
          type('(' + pad(cx) + ',' + pad(cy) + ')', dx + 5 * dpr, dy - 7 * dpr, color);
          continue;
        }
        const jx = jitter();
        const jy = jitter();
        const [left, top] = point(x, y).map((value, axis) => Math.round(value + (axis ? jy : jx)));
        const [right, bottom] = point(x + w, y + h).map((value, axis) => Math.round(value + (axis ? jy : jx)));
        stroke(left, top, right - left, bottom - top, color);
        if (chosen || hovered) stroke(left - unit, top - unit, right - left + 2 * unit, bottom - top + 2 * unit, color);
        if (chosen) lock = [left - unit, top - unit, right + unit, bottom + unit];
        const flicker = () => Math.random() < .3 ? (Math.random() > .5 ? 1 : -1) : 0;
        const temperature = (box.t + .1 * flicker()).toFixed(1);
        const reading = kind === 'BIO'
          ? 'v=' + Math.max(0, box.v + .01 * flicker()).toFixed(2) + 'm/s' + (flag ? '' : ' | PASS')
          : 'P=' + box.p + 'W | m≈' + (box.m + .1 * flicker()).toFixed(1) + 'kg';
        // The detector prints less for what is small or far away: full readout, short tag, bare hash.
        const size = (bottom - top) / dpr;
        let label = box.label ? 'OBJ_0x' + id + ' | ' + box.label
          : flag || size >= 64 ? 'OBJ_0x' + id + ' | ' + temperature + 'C | ' + reading
          : size >= 30 ? 'OBJ_0x' + id + ' | ' + (kind === 'BIO' ? 'PASS' : 'P=' + box.p + 'W')
          : '0x' + id;
        // Scored crowds print the score and little else; only the subject being assessed gets the full line.
        if (tag) {
          const narrow = w / dpr < 560;
          label = chosen ? (narrow ? '0x' + id + ' ' : 'OBJ_0x' + id + ' | ' + temperature + 'C | ') + (tag.full || tag.text)
            : narrow ? tag.text : '0x' + id + ' ' + tag.text;
        }
        if (chosen) label += ' // ASSESSING';
        else if (hovered) label += ' [ASSESS]';
        const chipHeight = Math.round(13 * dpr);
        const inset = Math.round(3 * dpr);
        const chip = hot ? red : hovered ? '#FFFFFF' : this.collapse ? surface : black;
        fill(left, top - chipHeight, Math.ceil(ctx.measureText(label).width) + 2 * inset, chipHeight, chip);
        type(label, left + inset, top - chipHeight + Math.round(1 * dpr), hot ? '#FFFFFF' : hovered ? black : this.selected ? '#8E8E87' : foreground);
      }

      // Target lock: four hard lines from the frame corners to the subject's corners.
      if (lock) {
        const [l, t, r, b] = lock;
        line([0, 0], [l, t], red);
        line([w - 1, 0], [r, t], red);
        line([0, h - 1], [l, b], red);
        line([w - 1, h - 1], [r, b], red);
      }

      // Red solids are capped at 6% of the viewport; the client lifted the old 2% rule.
      let blockBudget = innerWidth * innerHeight * dpr ** 2 * .06;
      for (const block of this.scene.blocks) {
        let [x, y] = point(block.x, block.y).map(Math.round);
        const [right, bottom] = point(block.x + block.w, block.y + block.h).map(Math.round);
        let width = right - x;
        let height = bottom - y;
        if (block.fill === 'hatch') {
          // Cadastral hatching: 45° hairlines every 7 px inside a hard outline.
          if (this.collapse) continue;
          const gap = Math.round(7 * dpr);
          ctx.save();
          ctx.beginPath();
          ctx.rect(x, y, width, height);
          ctx.clip();
          for (let offset = -height; offset < width; offset += gap) {
            line([x + offset, y + height], [x + offset + height, y], red);
          }
          ctx.restore();
          stroke(x, y, width, height, red);
          continue;
        }
        if (block.fill === 'red') {
          const fit = Math.min(1, Math.sqrt(blockBudget / Math.max(1, width * height)));
          const fittedWidth = Math.floor(width * fit);
          const fittedHeight = Math.floor(height * fit);
          x += Math.floor((width - fittedWidth) / 2);
          y += Math.floor((height - fittedHeight) / 2);
          width = fittedWidth;
          height = fittedHeight;
          blockBudget -= width * height;
        }
        fill(x, y, width, height, block.fill === 'red' ? red : black);
      }
      for (const note of this.scene.notes) {
        type(note.text, ...point(note.x, note.y), noteInk);
      }
    }
  }

  NOMOS.Feed = Feed;
  NOMOS.alertLine = alertLine;
  NOMOS.geometryFeeds = feeds;
  NOMOS.warmScene = sceneImage;
}(window.NOMOS));

