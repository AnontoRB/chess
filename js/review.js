// ======================================================================
// 4. GAME REVIEW
// ======================================================================

// Game Review, powered by Stockfish.

// Game review, using Stockfish.js (GPLv3)
(() => {
  // Symbol, colour and name for each move rating.
  const TAG = {
    brilliant: ['!!', '#1fae96', 'Brilliant'],
    great: ['!', '#5b8bb5', 'Great'],
    tricky: ['!?', '#7b61ff', 'Tricky'],
    book: ['📖', '#b98b68', 'Book'],
    best: ['★', '#6a9f3a', 'Best'],
    excellent: ['✓', '#6a9f3a', 'Excellent'],
    good: ['✓', '#7d8f86', 'Good'],
    inaccuracy: ['?!', '#d9a520', 'Inaccuracy'],
    mistake: ['?', '#e8862e', 'Mistake'],
    miss: ['✕', '#f06a60', 'Miss'],
    blunder: ['??', '#d63b3b', 'Blunder'],
  };
  // Is this position known opening theory? BOOK_POSITIONS comes from book.js.
  const inBook = (fen) => BOOK_POSITIONS.has(bookKey(fen));
  const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  // Does this move give up material? True if a knight or better can be won on its square.
  function sacrifices(fen, m) {
    if (m.piece === 'p' || m.piece === 'k' || m.promotion) return false;
    const c = new Chess(fen);
    c.move(m);
    const takes = c.moves({ verbose: true }).filter((x) => x.to === m.to);
    if (!takes.length) return false;
    const gained = m.captured ? VALUE[m.captured] : 0;
    return takes.some((x) => {
      const after = new Chess(c.fen());
      after.move(x);
      const defended = after.moves({ verbose: true }).some((y) => y.to === m.to);
      return VALUE[m.piece] - (defended ? VALUE[x.piece] || VALUE[m.piece] : 0) - gained >= 2;
    });
  }
  const box = document.createElement('div');
  box.style.cssText = 'display:grid;gap:8px';
  box.innerHTML =
    '<button class="b main" id="rvgo">★ Game Review</button><div id="rvout" aria-live="polite"></div><div class="nav" id="rvnav" hidden><button aria-label="Previous move">◀&#xFE0E;</button><button aria-label="Next move">▶&#xFE0E;</button></div><svg id="rvgraph" viewBox="0 0 100 40" preserveAspectRatio="none" style="width:100%;height:60px;background:#555;cursor:pointer" hidden></svg>';
  $('status').after(box);
  let R = null,
    detail = false, // false: summary first, true: move-by-move analysis
    worker = null,
    run = 0;
  const key = () => game.history().join(' ');
  // Cancels a running review.
  function stop() {
    if (R?.busy) window.settleReview(R.key, null);
    run++;
    worker?.terminate();
    worker = null;
    R = null;
    detail = false;
  }
  // The rating check waits here for the review, so each game is analysed only once.
  const waiters = new Map();
  window.reviewed = (line) => new Promise((done) => waiters.set(line, done));
  window.settleReview = (line, acc) => {
    waiters.get(line)?.(acc);
    waiters.delete(line);
  };
  // Asks the engine to rate one position.
  function ask(fen, worker) {
    return new Promise((res, rej) => {
      let cp = 0,
        second = null;
      const t = setTimeout(() => rej(Error('timeout')), 300000);
      worker.onerror = (e) => {
        clearTimeout(t);
        rej(e);
      };
      worker.onmessage = (e) => {
        const s = String(e.data),
          m = s.match(/score (cp|mate) (-?\d+)/);
        if (m && !/(lower|upper)bound/.test(s)) {
          const v = m[1] === 'cp' ? +m[2] : (+m[2] > 0 ? 1 : -1) * (10000 - Math.abs(m[2]));
          if (/ multipv 2 /.test(s)) second = v;
          else cp = v;
        }
        if (s.startsWith('bestmove')) {
          clearTimeout(t);
          const side = fen.split(' ')[1] === 'w' ? 1 : -1;
          res({
            cp: cp * side,
            second: second === null ? null : second * side,
            best: s.split(' ')[1],
          });
        }
      };
      worker.postMessage('position fen ' + fen);
      worker.postMessage('go depth 17');
    });
  }
  // Positions are analysed in blocks of 8, last one first, so the engine can reuse what it has
  // just worked out. It forgets everything between blocks, so a block always gives the same
  // results, whether it was analysed during the game or afterwards.
  const ready = new Map(); // finished blocks
  const blockKey = (block) => block.map((job) => job[1]).join('|');
  async function analyse(block, engine, step) {
    engine.postMessage('ucinewgame');
    const out = [];
    for (const [, fen] of block) {
      out.push(await ask(fen, engine));
      step?.();
    }
    ready.set(blockKey(block), out);
    if (ready.size > 80) ready.delete(ready.keys().next().value);
    return out;
  }
  // While a game is being played, one engine analyses each block of 8 as soon as it is complete,
  // so the review has little left to do at the end. Nothing is shown during the game.
  let helper = null,
    current = null; // the block the helper is working on
  function background() {
    if (current || R?.busy) return;
    const live = playing && !window.viewing && !window.puzzle && !over && !game.game_over();
    if (!live) {
      helper?.terminate();
      helper = null;
      return;
    }
    if (navigator.hardwareConcurrency < 2) return; // it would slow the game down
    const moves = game.history({ verbose: true });
    if (moves.length < 7) return;
    const p = startPos(),
      fens = [p.fen()];
    for (const m of moves) {
      p.move(m);
      fens.push(p.fen());
    }
    for (let a = 0; a + 8 <= fens.length; a += 8) {
      const block = fens.slice(a, a + 8).map((fen, i) => [a + i, fen]).reverse(),
        k = blockKey(block);
      if (ready.has(k)) continue;
      if (!helper) {
        helper = new Worker('engine.js');
        helper.postMessage('setoption name MultiPV value 2');
      }
      const job = analyse(block, helper)
        .catch(() => {
          helper?.terminate();
          helper = null;
          return null;
        })
        .finally(() => (current = null));
      current = { key: k, job };
      return;
    }
  }
  setInterval(background, 1000);
  // Turns an engine score into a winning chance from 0 to 1.
  const win = (cp) => 1 / (1 + Math.exp(-0.00368 * cp));
  // Rates every move of the finished game.
  // quiet: run in the background for the result box, without moving the board
  async function review(quiet) {
    stop();
    const id = run,
      k = key(),
      moves = game.history({ verbose: true }),
      p = startPos(),
      ev = [];
    R = { key: k, busy: true };
    ui();
    try {
      $('rvout').textContent = 'Loading the engine…';
      if (id !== run) return;
      // several engines share the positions; one core is left free for the page
      // (each engine needs memory, so devices with little of it run fewer)
      const most = navigator.deviceMemory <= 4 ? 3 : 6,
        size = Math.max(1, Math.min(most, (navigator.hardwareConcurrency || 2) - 1));
      // finished reviews are saved, so opening the same game again is quick
      const line = 'sf17-d17-v3 ' + (game.header().FEN || '') + moves.map((x) => x.san).join(' ');
      let saved = [];
      try {
        saved = JSON.parse(localStorage.getItem('schess-reviews')) || [];
      } catch (e) {}
      const hit = saved.find((x) => x[0] === line);
      const jobs = [];
      for (let i = 0; i <= moves.length; i++) {
        if (p.in_checkmate()) ev[i] = { cp: p.turn() === 'w' ? -10000 : 10000 };
        else if (p.game_over()) ev[i] = { cp: 0 };
        else jobs.push([i, p.fen()]);
        if (i < moves.length) p.move(moves[i]);
      }
      if (hit) hit[1].forEach((x, i) => (ev[i] = x));
      if (hit) jobs.length = 0;
      let finished = moves.length + 1 - jobs.length;
      const blocks = [];
      for (let i = 0; i < jobs.length; i += 8) blocks.push(jobs.slice(i, i + 8).reverse());
      const put = (block, out) => block.forEach(([i], n) => (ev[i] = out[n]));
      const progress = () => ($('rvout').textContent = 'Analysing… ' + finished + '/' + moves.length);
      const count = (n) => {
        if (id !== run) return;
        finished += n;
        progress();
      };
      const todo = [],
        waiting = [];
      for (const block of blocks) {
        const k = blockKey(block),
          done = ready.get(k);
        if (done) {
          put(block, done);
          finished += block.length;
        } else if (current?.key === k)
          // the helper is on this one already
          waiting.push(
            current.job.then((out) => {
              if (!out) return todo.push(block);
              put(block, out);
              count(block.length);
            }),
          );
        else todo.push(block);
      }
      progress();
      await Promise.all(waiting);
      if (id !== run) return;
      const pool = Array.from({ length: Math.min(size, todo.length) }, () => new Worker('engine.js'));
      worker = { terminate: () => pool.forEach((e) => e.terminate()) };
      await Promise.all(
        pool.map(async (engine) => {
          engine.postMessage('setoption name MultiPV value 2');
          while (todo.length && id === run) {
            const block = todo.shift();
            put(block, await analyse(block, engine, () => count(1)));
          }
        }),
      );
      if (id !== run) return;
      if (!hit)
        try {
          localStorage.setItem('schess-reviews', JSON.stringify([[line, ev], ...saved].slice(0, 20)));
        } catch (e) {}
    } catch (e) {
      if (id !== run) return;
      stop();
      $('rvout').textContent = 'Review failed. Reload the page and try again.';
      $('rvgo').hidden = false;
      window.settleReview(k, null);
      window.onReview?.(null);
      return;
    }
    worker?.terminate();
    worker = null;
    const q = startPos(),
      acc = { w: [], b: [] },
      count = { w: {}, b: {} },
      // accuracy of each colour's moves in the opening, middlegame and endgame
      phases = { w: [[], [], []], b: [[], [], []] };
    let theory = true; // stays true until the game leaves the opening
    const list = moves.map((m, i) => {
      const best = ev[i].best,
        b = new Chess(q.fen()),
        bm = best && b.move({ from: best.slice(0, 2), to: best.slice(2, 4), promotion: best[4] });
      const loss = Math.max(0, (win(ev[i].cp) - win(ev[i + 1].cp)) * (m.color === 'w' ? 1 : -1));
      const isBest = best === m.from + m.to + (m.promotion || '');
      // great: the only good move, and not just taking a piece back
      const recapture = i && moves[i - 1].captured && moves[i - 1].to === m.to;
      const onlyMove =
        ev[i].second != null &&
        (win(ev[i].cp) - win(ev[i].second)) * (m.color === 'w' ? 1 : -1) >= 0.2;
      const sign = m.color === 'w' ? 1 : -1;
      const before = win(ev[i].cp * sign),
        now = win(ev[i + 1].cp * sign);
      // a named opening can contain a trap or a bad move, so those keep their real label
      const after = new Chess(q.fen());
      after.move(m);
      theory = theory && inBook(after.fen());
      const book = theory && loss < 0.1;
      // tricky: sound, and the opponent has only one good reply (not a simple recapture)
      const next = ev[i + 1],
        reply = moves[i + 1];
      const tricky =
        loss < 0.05 &&
        !m.captured &&
        next.second != null &&
        !(reply && reply.captured && reply.to === m.to) &&
        (win(next.second * sign) - win(next.cp * sign)) >= 0.2;
      // miss: the opponent slipped and this move let the chance go
      const missed =
        i > 0 &&
        loss >= 0.1 &&
        (win(ev[i].cp * sign) - win(ev[i - 1].cp * sign)) >= 0.1 &&
        now >= win(ev[i - 1].cp * sign) - 0.05;
      const tag = book
        ? 'book'
        : loss < 0.02 && now >= 0.45 && (before < 0.95 || ev[i + 1].cp * sign > 9000) && sacrifices(q.fen(), m)
          ? 'brilliant'
          : isBest && onlyMove && !recapture
            ? 'great'
            : tricky
              ? 'tricky'
              : isBest
                ? 'best'
                : loss < 0.02
                  ? 'excellent'
                  : loss < 0.05
                    ? 'good'
                    : missed
                      ? 'miss'
                      : loss < 0.1
                        ? 'inaccuracy'
                        : loss < 0.2
                          ? 'mistake'
                          : 'blunder';
      acc[m.color].push(
        isBest ? 100 : Math.max(0, Math.min(100, 103.17 * Math.exp(-4.354 * loss) - 3.17)),
      );
      count[m.color][tag] = (count[m.color][tag] || 0) + 1;
      // endgame: 6 or fewer queens, rooks, bishops and knights left; opening: the first 10 moves
      const pieces = q.board().flat().filter((x) => x && x.type !== 'p' && x.type !== 'k').length;
      phases[m.color][pieces <= 6 ? 2 : i < 20 ? 0 : 1].push(acc[m.color][acc[m.color].length - 1]);
      q.move(m);
      return { tag, best: isBest ? null : bm };
    });
    const wanted = !quiet || R.wanted;
    R = { key: k, ev, list, acc, count, phases };
    const mean = (x) => (x.length ? x.reduce((a, b) => a + b) / x.length : null);
    window.settleReview(k, { w: mean(acc.w), b: mean(acc.b) });
    window.onReview?.(count);
    if (wanted) go(0);
    else draw();
  }
  // The bar beside the board: the white part grows when White is ahead.
  const bar = document.createElement('div');
  bar.id = 'evalbar';
  bar.setAttribute('role', 'img');
  bar.innerHTML = '<i></i><b></b>';
  function evalBar(cp) {
    const stage = $('stage'),
      on = cp !== null && !!stage;
    document.body.classList.toggle('evaling', on);
    if (!on) return bar.remove();
    stage.append(bar);
    bar.style.top = $('board').offsetTop + 'px';
    bar.style.height = $('board').offsetHeight + 'px';
    const mate = Math.abs(cp) > 9000,
      share = mate ? (cp > 0 ? 1 : 0) : win(cp),
      text = mate
        ? Math.abs(cp) === 10000
          ? cp > 0 ? '1-0' : '0-1'
          : 'M' + (10000 - Math.abs(cp))
        : (Math.abs(cp) / 100).toFixed(1);
    bar.classList.toggle('flipped', (me === 'w') === flip); // Black is at the bottom
    bar.classList.toggle('black', share < 0.5);
    bar.firstChild.style.height = share * 100 + '%';
    bar.lastChild.textContent = text;
    bar.setAttribute('aria-label', 'Evaluation: ' + (cp < 0 ? 'Black ' : 'White ') + text);
  }
  // Shows the results, graph and best-move arrow.
  function ui() {
    const done = !!(over || game.game_over()) && game.history().length > 0;
    if (R && (!done || R.key !== key())) stop();
    box.hidden = !done;
    $('rvgo').hidden = !!R;
    const g = $('rvgraph');
    g.toggleAttribute('hidden', !R?.list || !detail);
    $('rvnav').hidden = !R?.list || !detail;
    // the summary sits at the top of the menu, without the move list under it
    $('game').classList.toggle('rvsum', !!R?.list && !detail);
    if (R?.list) {
      if ($('game').firstElementChild !== box) $('game').prepend(box);
    } else if ($('status').nextElementSibling !== box) $('status').after(box);
    evalBar(R?.list ? R.ev[view ?? R.list.length].cp : null);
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
    // the player at the bottom of the board comes first
    const [one, two] = (me === 'w') !== flip ? ['w', 'b'] : ['b', 'w'],
      colourName = { w: 'White', b: 'Black' };
    const score =
      Math.abs(e) > 9000
        ? Math.abs(e) === 10000
          ? 'Checkmate'
          : 'Mate in ' + (10000 - Math.abs(e))
        : (e > 0 ? '+' : '') + (e / 100).toFixed(2);
    const mean = (x) => x.reduce((a, b) => a + b) / x.length;
    // a rough guess from accuracy alone; too few moves to guess from shows '-'
    const rating = (c) =>
      R.acc[c].length < 5
        ? '-'
        : Math.max(100, Math.min(2500, Math.round(((mean(R.acc[c]) - 49) * 45) / 50) * 50));
    const phase = (c, p) => {
      const x = R.phases[c][p];
      if (!x.length) return '<td>-</td>';
      const score = Math.round(mean(x)),
        tag = [[90, 'best'], [80, 'excellent'], [70, 'good'], [60, 'inaccuracy'], [50, 'mistake'], [0, 'blunder']]
          .find(([least]) => score >= least)[1];
      return '<td><i style="background:' + TAG[tag][1] + '">' + TAG[tag][0] + '</i> ' + score + '</td>';
    };
    const extra =
      '<tr class="acc"><td><b>' + rating(one) + '</b></td><th>Game rating (estimate)</th><td><b>' + rating(two) + '</b></td></tr>' +
      ['Opening', 'Middlegame', 'Endgame']
        .map((name, p) => '<tr>' + phase(one, p) + '<th>' + name + '</th>' + phase(two, p) + '</tr>')
        .join('');
    const summary =
      '<table class="rvt"><tr><th>' + colourName[one] + '</th><th></th><th>' + colourName[two] + '</th></tr>' +
      '<tr class="acc"><td><b>' + avg(one) + '</b></td><th>Accuracy</th><td><b>' + avg(two) + '</b></td></tr>' +
      Object.entries(TAG)
        .map(([t, [icon, colour, name]]) => {
          const n = (c) => '<td style="color:' + colour + '">' + (R.count[c][t] || 0) + '</td>';
          return (
            '<tr>' + n(one) +
            '<th><i style="background:' + colour + '">' + icon + '</i>' + name + '</th>' + n(two) + '</tr>'
          );
        })
        .join('') +
      extra +
      '</table><button type="button" class="b main" id="rvmore">Detailed analysis</button>';
    const details =
      '<button type="button" class="b" id="rvless">Back to summary</button><p><b>' +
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
        : ' — tap a move to step through') +
      '</p>';
    $('rvout').innerHTML = detail ? details : summary;
    $(detail ? 'rvless' : 'rvmore').onclick = () => {
      detail = !detail;
      draw();
    };
    const W = 100 / R.list.length,
      y = (i) => 40 - 40 * win(R.ev[i].cp);
    if (cur) {
      const [icon, colour, name] = TAG[cur.tag],
        badge = document.createElement('b');
      badge.className = 'badge';
      badge.textContent = icon;
      badge.title = name;
      badge.style.background = colour;
      const to = game.history({ verbose: true })[n - 1].to;
      $('board').querySelector('[data-s=' + to + ']')?.append(badge);
    }
    // a dot for every move that was far better or worse than normal
    const dots = R.list
      .map((m, i) => {
        if (['good', 'excellent', 'book', 'best'].includes(m.tag)) return '';
        const at = 'x1="' + (i + 1) * W + '" y1="' + y(i + 1) + '"';
        return (
          '<line ' + at + ' ' + at.replace('x1', 'x2').replace('y1', 'y2') +
          ' stroke="' + TAG[m.tag][1] +
          '" stroke-width="8" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'
        );
      })
      .join('');
    g.innerHTML =
      '<path fill="#fff" d="M0 40 ' +
      R.ev.map((_, i) => 'L' + i * W + ' ' + y(i)).join(' ') +
      ' L100 40Z"/><line x1="0" x2="100" y1="20" y2="20" stroke="#999" stroke-width="1" vector-effect="non-scaling-stroke"/><line x1="' +
      n * W +
      '" x2="' +
      n * W +
      '" y1="0" y2="40" stroke="#e8862e" stroke-width="2" vector-effect="non-scaling-stroke"/>' +
      dots;
    arrows = cur?.best ? [[cur.best.from, cur.best.to, '#5a9e3a']] : [];
    paint();
  }
  $('rvgo').onclick = () => {
    if (R?.list) go(0);
    else if (R?.busy) R.wanted = true;
    else review();
  };
  window.quietReview = () => {
    if (!R) review(true);
  };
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
