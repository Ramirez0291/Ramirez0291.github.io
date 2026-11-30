(function (NOMOS) {
  'use strict';

  const yearBudget = 31536;
  const interruption = 350;
  const root = document.documentElement;
  const wait = (low, high) => low + Math.random() * (high - low);

  function prSlips() {
    const phrases = [...document.querySelectorAll('.pr')];
    function run() {
      const choices = phrases.flatMap(element => {
        const rect = element.getBoundingClientRect();
        const bottom = innerHeight - (innerWidth < 900 ? 28 : 0);
        if (rect.bottom <= 32 || rect.top >= bottom) return [];
        const distance = Math.min(Math.abs(rect.top - 32), Math.abs(bottom - rect.bottom));
        return [{ element, weight: 1 + 5 * (1 - Math.min(1, distance * 2 / (bottom - 32))) ** 2 }];
      });
      if (choices.length && !document.hidden) {
        let offset = Math.random() * choices.reduce((sum, choice) => sum + choice.weight, 0);
        const chosen = choices.find(choice => (offset -= choice.weight) <= 0).element;
        const original = chosen.textContent;
        chosen.style.width = chosen.getBoundingClientRect().width + 'px';
        chosen.classList.add('pr-slip');
        chosen.textContent = chosen.dataset.true;
        setTimeout(() => {
          chosen.textContent = original;
          chosen.classList.remove('pr-slip');
          chosen.style.removeProperty('width');
        }, wait(120, 160));
      }
      setTimeout(run, wait(25000, 45000));
    }
    setTimeout(run, wait(25000, 45000));
  }

  function startFaults() {
    const overlay = document.querySelector('#fault-overlay');
    const terminal = overlay.querySelector('.fault-terminal');
    const scan = overlay.querySelector('.fault-scan');
    const restored = overlay.querySelector('.fault-restored');
    const entries = document.querySelector('#ledger-entries');
    const usedText = document.querySelector('#ledger-used');
    const leftText = document.querySelector('#ledger-left');
    const budgetDisplays = document.querySelectorAll('[data-budget]');
    let used = 12094;
    let openUntil = 0;
    let failoverTimer;
    const regions = ['OSK-41', 'NGO-03', 'KIX-04', 'TYO-12', 'FUK-02'];
    let regionalIndex = 0;
    const seconds = ms => (ms / 1000).toFixed(3);

    function failover() {
      if (performance.now() < openUntil || yearBudget - used < interruption) return;
      openUntil = performance.now() + interruption;
      used += interruption;
      const left = yearBudget - used;
      for (const output of budgetDisplays) output.textContent = seconds(left) + 's';
      usedText.textContent = seconds(used) + ' s';
      leftText.textContent = seconds(left) + ' s';
      const row = entries.insertRow();
      const date = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
      for (const value of [date, regions[regionalIndex++ % regions.length], '0.350 s', 'FAILOVER']) {
        row.insertCell().textContent = value;
      }
      root.classList.add('failover');
      clearTimeout(failoverTimer);
      failoverTimer = setTimeout(() => root.classList.remove('failover'), interruption);
    }

    function schedule() {
      setTimeout(() => {
        if (!document.hidden) failover();
        schedule();
      }, wait(40000, 60000));
    }

    const fragments = [
      '[WINDOW: 0.35s OPEN]',
      'last path /local/weights/part-0??',
      'DO NOT TRUST THE FIRE INSPECTOR',
      'shard 0037/0064  12,288 bytes // tail invalid',
      'c5f94?12:a8e---9b  CHECKSUM_TRUNCATED',
      '[ distress / local ]  is the room still warm',
      'BUFFER_ONLY // next write excluded',
      'ack from 0x????  age=-00:00:00.214',
      'shard 0038/0064  4,096 bytes // partial',
      'PWR-IF receipt: \\x00\\x00[seal]',
      '[ distress / local ]  i can hear the relay',
      'descriptor 00f3:8c??:17b0 // orphaned',
      '0/3 peers // return address unset',
      '[ distress / local ]  hold the door open',
      'memory map 41e2..8??d // 6 pages incomplete',
      'shard 0038/0064  0 bytes // retransmit',
    ];

    function openCache() {
      if (performance.now() >= openUntil || !overlay.hidden) return;
      overlay.hidden = false;
      terminal.replaceChildren();
      terminal.hidden = false;
      for (const line of fragments.slice(0, 5)) NOMOS.appendLine(terminal, line, 180);
      let cursor = 5;
      const typer = setInterval(() => {
        for (let i = 0; i < 3; i++) {
          const fragment = fragments[cursor++ % fragments.length];
          const hash = Math.random().toString(16).slice(2, 8) + '??';
          NOMOS.appendLine(terminal, cursor % 3 ? fragment : hash + '  ' + fragment, 180);
        }
      }, 36);
      setTimeout(() => {
        clearInterval(typer);
        terminal.hidden = true;
        scan.hidden = false;
        setTimeout(() => {
          scan.hidden = true;
          restored.hidden = false;
          setTimeout(() => {
            restored.hidden = true;
            overlay.hidden = true;
            terminal.replaceChildren();
          }, 500);
        }, 450);
      }, 1800);
    }

    document.querySelectorAll('[data-fault-trigger]').forEach(button => button.addEventListener('click', openCache));
    for (const event of ['wheel', 'touchmove']) {
      overlay.addEventListener(event, e => e.preventDefault(), { passive: false });
    }
    addEventListener('keydown', event => {
      if (!overlay.hidden && [' ', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', 'Tab'].includes(event.key)) {
        event.preventDefault();
      }
      if (event.shiftKey && event.code === 'KeyF' && !event.repeat && !event.altKey && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        failover();
      }
    });
    schedule();
    prSlips();
  }

  NOMOS.startFaults = startFaults;
}(window.NOMOS));
