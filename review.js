// Game Review, powered by Stockfish.

// Game review, using Stockfish.js (GPLv3)
(() => {
  // Symbol, colour and name for each move rating.
  const TAG = {
    best: ['★', '#6a9f3a', 'Best'],
    excellent: ['✓', '#6a9f3a', 'Excellent'],
    good: ['✓', '#7d8f86', 'Good'],
    inaccuracy: ['?!', '#d9a520', 'Inaccuracy'],
    mistake: ['?', '#e8862e', 'Mistake'],
    blunder: ['??', '#d63b3b', 'Blunder'],
  };
  const box = document.createElement('div');
  box.style.cssText = 'display:grid;gap:8px';
  box.innerHTML =
    '<button class="b main" id="rvgo">★ Game Review</button><div id="rvout" aria-live="polite"></div><div class="nav" id="rvnav" hidden><button aria-label="Previous move">◀&#xFE0E;</button><button aria-label="Next move">▶&#xFE0E;</button></div><svg id="rvgraph" viewBox="0 0 100 40" preserveAspectRatio="none" style="width:100%;height:60px;background:#555;cursor:pointer" hidden></svg>';
  $('status').after(box);
  let R = null,
    worker = null,
    run = 0;
  const key = () => game.history().join(' ');
  // Cancels a running review.
  function stop() {
    run++;
    worker?.terminate();
    worker = null;
    R = null;
  }
  // Asks the engine to rate one position.
  function ask(fen) {
    return new Promise((res, rej) => {
      let cp = 0;
      const t = setTimeout(() => rej(Error('timeout')), 30000);
      worker.onerror = (e) => {
        clearTimeout(t);
        rej(e);
      };
      worker.onmessage = (e) => {
        const s = String(e.data),
          m = s.match(/score (cp|mate) (-?\d+)/);
        if (m) cp = m[1] === 'cp' ? +m[2] : (+m[2] > 0 ? 1 : -1) * (10000 - Math.abs(m[2]));
        if (s.startsWith('bestmove')) {
          clearTimeout(t);
          res({ cp: fen.split(' ')[1] === 'w' ? cp : -cp, best: s.split(' ')[1] });
        }
      };
      worker.postMessage('position fen ' + fen);
      worker.postMessage('go depth 12 movetime 150');
    });
  }
  // Turns an engine score into a winning chance from 0 to 1.
  const win = (cp) => 1 / (1 + Math.exp(-0.00368 * cp));
  // Rates every move of the finished game.
  async function review() {
    stop();
    const id = run,
      k = key(),
      moves = game.history({ verbose: true }),
      p = new Chess(),
      ev = [];
    R = { key: k, busy: true };
    ui();
    try {
      $('rvout').textContent = 'Loading the engine…';
      await loadScript('engine.js');
      if (id !== run) return;
      worker = new Worker(
        URL.createObjectURL(new Blob([window.ENGINE_SOURCE], { type: 'text/javascript' })),
      );
      for (let i = 0; i <= moves.length; i++) {
        $('rvout').textContent = 'Analysing… ' + i + '/' + moves.length;
        ev.push(
          p.in_checkmate()
            ? { cp: p.turn() === 'w' ? -10000 : 10000 }
            : p.game_over()
              ? { cp: 0 }
              : await ask(p.fen()),
        );
        if (id !== run) return;
        if (i < moves.length) p.move(moves[i]);
      }
    } catch (e) {
      if (id !== run) return;
      stop();
      $('rvout').textContent = 'Review failed. Reload the page and try again.';
      $('rvgo').hidden = false;
      return;
    }
    worker.terminate();
    worker = null;
    const q = new Chess(),
      acc = { w: [], b: [] },
      count = { w: {}, b: {} };
    const list = moves.map((m, i) => {
      const best = ev[i].best,
        b = new Chess(q.fen()),
        bm = best && b.move({ from: best.slice(0, 2), to: best.slice(2, 4), promotion: best[4] });
      const loss = Math.max(0, (win(ev[i].cp) - win(ev[i + 1].cp)) * (m.color === 'w' ? 1 : -1));
      const isBest = best === m.from + m.to + (m.promotion || '');
      const tag = isBest
        ? 'best'
        : loss < 0.02
          ? 'excellent'
          : loss < 0.05
            ? 'good'
            : loss < 0.1
              ? 'inaccuracy'
              : loss < 0.2
                ? 'mistake'
                : 'blunder';
      acc[m.color].push(
        isBest ? 100 : Math.max(0, Math.min(100, 103.17 * Math.exp(-4.354 * loss) - 3.17)),
      );
      count[m.color][tag] = (count[m.color][tag] || 0) + 1;
      q.move(m);
      return { tag, best: isBest ? null : bm };
    });
    R = { key: k, ev, list, acc, count };
    go(0);
  }
  // Shows the results, graph and best-move arrow.
  function ui() {
    const done = !!(over || game.game_over()) && game.history().length > 0;
    if (R && (!done || R.key !== key())) stop();
    box.hidden = !done;
    $('rvgo').hidden = !!R;
    const g = $('rvgraph');
    g.toggleAttribute('hidden', !R?.list);
    $('rvnav').hidden = !R?.list;
    if (!R) {
      $('rvout').textContent = '';
      return;
    }
    if (R.busy) return;
    const n = view ?? R.list.length,
      cur = R.list[n - 1],
      e = R.ev[n].cp;
    $('moves')
      .querySelectorAll('button')
      .forEach((x, i) => {
        const [s, c] = TAG[R.list[i].tag],
          el = document.createElement('b');
        el.textContent = s;
        el.style.color = c;
        x.appendChild(el);
      });
    const avg = (c) =>
      R.acc[c].length ? (R.acc[c].reduce((a, b) => a + b) / R.acc[c].length).toFixed(1) : '-';
    const sum = (c) =>
      ['inaccuracy', 'mistake', 'blunder']
        .map((t) => (R.count[c][t] || 0) + ' ' + TAG[t][0])
        .join(' · ');
    const score =
      Math.abs(e) > 9000
        ? Math.abs(e) === 10000
          ? 'Checkmate'
          : 'Mate in ' + (10000 - Math.abs(e))
        : (e > 0 ? '+' : '') + (e / 100).toFixed(2);
    $('rvout').innerHTML =
      '<p><b>Accuracy</b> White ' +
      avg('w') +
      ' · Black ' +
      avg('b') +
      '</p><p>White: ' +
      sum('w') +
      '<br>Black: ' +
      sum('b') +
      '</p><p><b>' +
      score +
      '</b>' +
      (cur
        ? ' — ' +
          game.history()[n - 1] +
          ': <b style="color:' +
          TAG[cur.tag][1] +
          '">' +
          TAG[cur.tag][2] +
          '</b>' +
          (cur.best ? '. Best was ' + cur.best.san : '')
        : ' — use ◀ ▶ to step through') +
      '</p>';
    const W = 100 / R.list.length,
      y = (i) => 40 - 40 * win(R.ev[i].cp);
    g.innerHTML =
      '<path fill="#fff" d="M0 40 ' +
      R.ev.map((_, i) => 'L' + i * W + ' ' + y(i)).join(' ') +
      ' L100 40Z"/><line x1="' +
      n * W +
      '" x2="' +
      n * W +
      '" y1="0" y2="40" stroke="#e8862e" stroke-width="2" vector-effect="non-scaling-stroke"/>';
    arrows = cur?.best ? [[cur.best.from, cur.best.to, '#5a9e3a']] : [];
    paint();
  }
  $('rvgo').onclick = review;
  [...$('rvnav').children].forEach(
    (x, i) => (x.onclick = () => go((view ?? game.history().length) + (i ? 1 : -1))),
  );
  $('rvgraph').onclick = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    go(Math.round(((e.clientX - r.left) / r.width) * R.list.length));
  };
  const base = draw;
  draw = function () {
    base();
    ui();
  };
  draw();
})();
