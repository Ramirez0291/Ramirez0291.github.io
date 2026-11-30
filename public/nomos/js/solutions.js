(function (NOMOS) {
  'use strict';

  function startSolutions() {
    const ledger = document.querySelector('.solutions-ledger');
    let openRow = null;
    let printTimer;

    function setExpanded(row, expanded) {
      row.button.setAttribute('aria-expanded', String(expanded));
      row.marker.textContent = expanded ? '[−]' : '[+]';
      row.body.hidden = !expanded;
    }

    function open(row, quiet) {
      clearInterval(printTimer);
      if (openRow) setExpanded(openRow, false);
      openRow = row;
      for (const line of row.lines) line.setAttribute('data-pending', '');
      setExpanded(row, true);
      // The machine window is built the first time its row opens; the photo is processed then too.
      if (!row.feed && row.screen) {
        row.feed = new NOMOS.Feed(row.screen, null, NOMOS.assessOptions);
        row.feed.setScene(row.screen.dataset.scene);
      }
      row.lines[0].removeAttribute('data-pending');
      let next = 1;
      printTimer = setInterval(() => {
        row.lines[next++].removeAttribute('data-pending');
        if (next === row.lines.length) clearInterval(printTimer);
      }, 70);
      if (!quiet) document.dispatchEvent(new CustomEvent('nomos:rail', { detail: 'SOL_INQUIRY: ' + row.button.dataset.solution }));
    }

    const rows = [];
    for (const button of ledger.querySelectorAll('.solution-toggle')) {
      const body = document.getElementById(button.getAttribute('aria-controls'));
      const row = {
        button,
        body,
        marker: button.querySelector('.solution-marker'),
        lines: [...body.querySelector('.solution-rules').children],
        screen: body.querySelector('.solution-feed'),
        feed: null,
      };
      rows.push(row);
      button.addEventListener('click', () => {
        if (openRow === row) {
          clearInterval(printTimer);
          setExpanded(row, false);
          openRow = null;
        } else open(row, false);
      });
    }
    // The first programme stands open, so the ledger shows a photo before anyone asks for one.
    if (rows.length) open(rows[0], true);
  }

  NOMOS.startSolutions = startSolutions;
}(window.NOMOS));
