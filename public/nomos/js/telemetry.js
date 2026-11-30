(function (NOMOS) {
  'use strict';

  const id = name => document.getElementById(name);
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function appendLine(container, text, limit, hot = false) {
    const line = document.createElement(container.id === 'case-log' ? 'p' : 'div');
    line.textContent = text;
    line.classList.toggle('alert', hot);
    line.toggleAttribute('data-red-text', hot);
    container.append(line);
    if (container.childElementCount > limit) container.firstElementChild.remove();
    container.scrollTop = container.scrollHeight;
    return line;
  }

  function startTelemetry() {
    const nodes = id('nodes-online');
    const stream = id('rail-stream');
    const latest = id('rail-latest');
    const input = id('rail-input');
    const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    let hash = 2166136261;
    for (const char of `${screen.width}x${screen.height}|${localZone}`) {
      hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
    }
    id('rail-hash-value').textContent = '0x' + (hash & 65535).toString(16).toUpperCase().padStart(4, '0');
    id('rail-timezone').textContent = 'TZ: ' + localZone;
    let lastLine = '';
    let motorLine = null;
    let lastMotor = 0;
    let confidence = 98.7;
    function setLatest() {
      latest.textContent = motorLine ? 'MOTOR_ANOMALY_DETECTED' : lastLine;
      latest.classList.toggle('alert', Boolean(motorLine));
      latest.toggleAttribute('data-red-text', Boolean(motorLine));
    }

    function log(text, hot = false) {
      lastLine = text;
      const line = appendLine(stream, text, 60, hot);
      setLatest();
      return line;
    }

    document.addEventListener('nomos:rail', event => log(event.detail));

    // The machine's human voice: polite, accommodating, and every line of it is true. Each key speaks once.
    const said = new Set();
    function say(key, text) {
      if (key && said.has(key)) return;
      if (key) said.add(key);
      lastLine = text;
      appendLine(stream, text, 60).classList.add('human');
      setLatest();
    }
    NOMOS.say = say;
    NOMOS.rail = log;

    // Everything the visitor dossier will print. It never leaves this tab.
    const visitor = NOMOS.visitor = {
      start: Date.now(), path: 0, jerks: 0, reversals: 0, absences: 0, away: 0, idleMax: 0,
      copies: [], peeks: 0, peekMs: 0, peeked: new Map(), viewed: new Map(), appeals: 0,
      trail: [], clicks: [], touch: false, sections: new Map(),
    };
    if (document.documentElement.classList.contains('late')) {
      setTimeout(() => say('late', '夜深了。已为您把页面调暗了一点。'), 2900);
    }
    addEventListener('pointerdown', event => {
      visitor.clicks.push([event.clientX / innerWidth, (event.clientY + scrollY) / document.documentElement.scrollHeight]);
    }, { passive: true });
    addEventListener('touchstart', () => { visitor.touch = true; }, { passive: true, once: true });
    document.addEventListener('copy', () => {
      const text = String(getSelection() || '').replace(/\s+/g, ' ').trim();
      if (!text) return;
      visitor.copies.push(text.slice(0, 60));
      log('COPY_EVENT: ' + text.length + ' CHARS');
      say('copy', '已为您记住复制的内容。');
    });
    let lastScroll = scrollY;
    let direction = 0;
    let travel = 0;
    addEventListener('scroll', () => {
      const delta = scrollY - lastScroll;
      lastScroll = scrollY;
      if (!delta) return;
      if (Math.sign(delta) !== direction) {
        if (direction === 1 && travel > 160 && ++visitor.reversals === 3) {
          say('reread', '您往回翻了 3 次。需要的话，我们可以再慢一点。');
        }
        direction = Math.sign(delta);
        travel = 0;
      }
      travel += Math.abs(delta);
    }, { passive: true });

    function viewport(logChange) {
      const line = `VIEWPORT: ${innerWidth}×${innerHeight}`;
      id('rail-viewport').textContent = line;
      if (logChange) log(line);
    }
    viewport(false);

    // What any page can read without asking. The rail prints it the way a receipt would.
    const clockNow = () => new Date().toTimeString().slice(0, 8);
    const referrer = (() => { try { return document.referrer ? new URL(document.referrer).host : 'NONE'; } catch { return 'NONE'; } })();
    [
      'SESSION_OPEN: ' + clockNow(),
      'REFERRER: ' + referrer,
      'LOCALE: ' + (navigator.language || 'UND'),
      'DPR: ' + (devicePixelRatio || 1).toFixed(2) + ' / DEPTH: ' + screen.colorDepth + 'bit',
      'LOCAL_COMPUTE: ' + (navigator.hardwareConcurrency || '?') + ' THREADS // BELOW_REPORTING_THRESHOLD',
      'PERMISSIONS_REQUESTED: 0 // NOT_REQUIRED',
    ].forEach((line, index) => setTimeout(() => log(line), 260 + index * 340));

    let resizeTimer;
    addEventListener('resize', () => {
      viewport(false);
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => viewport(true), 170);
    });

    function updateInput() {
      input.textContent = `INPUT_PATTERN: ORGANIC (${confidence.toFixed(1)}%)`;
    }

    function anomaly(now, severity) {
      if (now - lastMotor > 600) visitor.jerks++;
      confidence = clamp(confidence - clamp(severity, 1.1, 8), 53.1, 98.7);
      lastMotor = now;
      if (!motorLine || !motorLine.isConnected) motorLine = log('MOTOR_ANOMALY_DETECTED', true);
      setLatest();
      updateInput();
    }

    const cross = id('crosshair');
    const lockBox = cross.querySelector('.fixation-box');
    const lockLabel = cross.querySelector('.fixation-label');
    const fine = matchMedia('(pointer: fine)');
    const readout = id('pointer-readout');
    let current = null;
    let active = false;
    let lastMove = 0;
    let velocity = 0;
    let path = 0;
    let lastInput = performance.now();
    let hasSample = false;
    const coord = number => String(Math.max(0, Math.round(number))).padStart(4, '0');

    function setCrosshair(on) {
      if (active === on) return;
      active = on;
      cross.hidden = !on;
      lockBox.hidden = lockLabel.hidden = true;
      if (on) lastMove = performance.now();
    }

    function checkTarget(target) {
      setCrosshair(Boolean(current && fine.matches && target?.closest('.feed') && id('fault-overlay').hidden));
    }

    addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      const now = performance.now();
      const { clientX: x, clientY: y } = event;
      if (current) {
        const distance = Math.hypot(x - current.x, y - current.y);
        const dt = Math.max(7, now - current.at);
        const speed = distance / dt;
        velocity = .46 * velocity + .54 * speed;
        path += distance;
        visitor.path = path;
        if (now - (visitor.trail.lastAt || 0) > 60) {
          visitor.trail.lastAt = now;
          visitor.trail.push([x / innerWidth, (y + scrollY) / document.documentElement.scrollHeight]);
          if (visitor.trail.length > 2400) visitor.trail.shift();
        }
        if (distance >= 52 && speed > 3.1) anomaly(now, (speed - 2.5) * 1.8);
        if (distance) {
          lastMove = now;
          lockBox.hidden = lockLabel.hidden = true;
        }
      } else lastMove = now;
      current = { x, y, at: now };
      hasSample = true;
      checkTarget(event.target);
      if (!active) return;
      cross.style.setProperty('--ptr-x', Math.round(x) + 'px');
      cross.style.setProperty('--ptr-y', Math.round(y) + 'px');
      cross.style.setProperty('--fixation-x', clamp(Math.round(x) + 13, 0, innerWidth - 112) + 'px');
      cross.style.setProperty('--fixation-y', clamp(Math.round(y) + 11, 0, innerHeight - 21) + 'px');
    }, { passive: true });

    addEventListener('scroll', () => {
      if (current) checkTarget(document.elementFromPoint(current.x, current.y));
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => {
      setCrosshair(false);
      current = null;
    });
    fine.addEventListener('change', () => {
      if (current) checkTarget(document.elementFromPoint(current.x, current.y));
    });

    let previousWheel = 0;
    let previousSpeed = 0;
    let lastWheelLog = -Infinity;
    addEventListener('wheel', event => {
      const now = performance.now();
      const step = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
      const delta = Math.abs(event.deltaY * step);
      const dt = now - previousWheel < 250 ? Math.max(12, now - previousWheel) : 100;
      const speed = delta / dt;
      const acceleration = Math.abs(speed - (dt === 100 ? 0 : previousSpeed)) / dt;
      previousWheel = now;
      previousSpeed = speed;
      if (now - lastWheelLog > 230) {
        log('WHEEL_ACCEL: ' + acceleration.toFixed(2) + 'px/ms²');
        lastWheelLog = now;
      }
      if (delta > 320 || (speed > 11 && delta >= 120)) anomaly(now, Math.max(delta / 125, speed / 4));
    }, { passive: true });

    const dwell = new Map();
    const dwellObserver = new IntersectionObserver(entries => {
      const now = performance.now();
      for (const entry of entries) {
        const section = entry.target.dataset.dwell;
        const started = dwell.get(section);
        if (entry.isIntersecting && entry.intersectionRatio >= .15) {
          if (!started && !document.hidden) {
            dwell.set(section, { entered: now });
            log(`ENTER ${section}`);
          }
        } else if (started) {
          const seconds = (now - started.entered) / 1000;
          if (seconds > .35) log(`DWELL ${section}: ${seconds.toFixed(1)}s`);
          visitor.sections.set(section, (visitor.sections.get(section) || 0) + seconds);
          dwell.delete(section);
          // Reading pace from the first section read slowly enough to count. The dossier prints at it.
          const chars = seconds >= 8 && !NOMOS.pace ? entry.target.innerText.replace(/\s/g, '').length : 0;
          if (chars >= 200) {
            const pace = Math.round(clamp(chars / (seconds / 60), 90, 900));
            NOMOS.pace = pace;
            log('READING_PACE: ' + pace + ' CHAR/MIN');
            say('pace', `已按您的阅读速度（约每分钟 ${pace} 字）调整了打印节奏。`);
          }
        }
      }
    }, { threshold: [.15] });
    // One quiet line every few seconds, rotating through what the page can measure.
    let nextAmbient = performance.now() + 4800;
    let turn = 0;
    function ambient(now) {
      const probe = document.elementFromPoint(innerWidth / 2 - (innerWidth >= 900 ? 100 : 0), innerHeight / 2);
      const section = probe?.closest('[data-dwell]')?.dataset.dwell;
      const lines = [
        () => section && dwell.has(section) && `DWELL ${section}: ${((now - dwell.get(section).entered) / 1000).toFixed(1)}s`,
        () => `SCROLL_Y: ${String(Math.round(scrollY)).padStart(5, '0')} / ${String(document.documentElement.scrollHeight - innerHeight).padStart(5, '0')}`,
        () => hasSample && `PTR_PATH: ${Math.round(path).toLocaleString('en-US')}px`,
        () => now - lastInput > 4000 && `INPUT_IDLE: ${((now - lastInput) / 1000).toFixed(1)}s`,
        () => current && document.elementFromPoint(current.x, current.y)?.closest('.feed') && `GAZE_TARGET: ${document.elementFromPoint(current.x, current.y).closest('.feed').id.toUpperCase()}`,
      ];
      for (let i = 0; i < lines.length; i++) {
        const line = lines[(turn + i) % lines.length]();
        if (line) { turn = (turn + i + 1) % lines.length; log(line); return; }
      }
    }
    for (const type of ['pointermove', 'wheel', 'keydown', 'touchstart']) {
      addEventListener(type, () => { lastInput = performance.now(); }, { passive: true });
    }

    const sections = document.querySelectorAll('[data-dwell]');
    sections.forEach(section => dwellObserver.observe(section));
    let absentAt = null;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        absentAt = performance.now();
        setCrosshair(false);
        current = null;
        dwell.clear();
      } else if (absentAt !== null) {
        const away = (performance.now() - absentAt) / 1000;
        if (away >= .3) {
          log('TAB_ABSENCE: ' + away.toFixed(1) + 's');
          visitor.absences++;
          visitor.away += away;
        }
        if (away >= 8) say('back', `欢迎回来。您离开了 ${away.toFixed(1)} 秒，我们没有动任何东西。`);
        absentAt = null;
        dwellObserver.disconnect();
        sections.forEach(section => dwellObserver.observe(section));
      }
    });

    function tickNodes() {
      setTimeout(() => {
        nodeCount += (Math.random() < .5 ? -1 : 1) * (1 + Math.floor(Math.random() * 6));
        nodes.textContent = nodeCount.toLocaleString('en-US');
        tickNodes();
      }, 860 + Math.random() * 280);
    }
    let nodeCount = 14820419;
    tickNodes();

    setInterval(() => {
      if (document.hidden) return;
      const now = performance.now();
      if (motorLine && now - lastMotor >= 3000) {
        motorLine.classList.remove('alert');
        motorLine.removeAttribute('data-red-text');
        motorLine = null;
        confidence = 98.7;
        setLatest();
        updateInput();
      }
      if (now >= nextAmbient) {
        nextAmbient = now + 5200 + Math.random() * 3600;
        ambient(now);
      }
      visitor.idleMax = Math.max(visitor.idleMax, (now - lastInput) / 1000);
      if (now - lastInput > 30000) say('idle', '您还在吗？不着急，我们会等。');
      if (!hasSample) return;
      if (!current || now - current.at > 95) velocity *= .55;
      if (current) readout.textContent = `PTR_X: ${coord(current.x + scrollX)} | PTR_Y: ${coord(current.y + scrollY)} | VEL: ${velocity.toFixed(2)}px/ms`;
      if (active && !id('fault-overlay').hidden) setCrosshair(false);
      if (active && now - lastMove >= 2500) {
        lockBox.hidden = lockLabel.hidden = false;
        lockLabel.textContent = 'FIXATION: ' + ((now - lastMove) / 1000).toFixed(1) + 's';
      }
    }, 80);

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const dot = document.querySelector('.telemetry-brand .red-dot');
    let breatheTimer;
    function breathe() {
      clearTimeout(breatheTimer);
      dot.style.opacity = reduced.matches ? '' : (.63 + Math.random() * .37).toFixed(2);
      if (!reduced.matches) breatheTimer = setTimeout(breathe, 180 + Math.random() ** 1.9 * 1450);
    }
    reduced.addEventListener('change', breathe);
    breathe();
  }

  NOMOS.appendLine = appendLine;
  NOMOS.startTelemetry = startTelemetry;
}(window.NOMOS));
