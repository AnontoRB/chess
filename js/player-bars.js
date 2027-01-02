// ======================================================================
// 6. PLAYER BARS AND GAME-OVER BOX
// ======================================================================

// Player bars, replay buttons and the game-over box.

(() => {
  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    e.className = cls;
    e.innerHTML = html || '';
    return e;
  };
  const stage = el('div', ''),
    top = el('div', 'bar', '<span></span><output></output>'),
    bot = top.cloneNode(true);
  stage.id = 'stage';
  $('board').before(stage);
  stage.append(top, $('board'), bot);
  const steps = el('div', 'nav');
  steps.id = 'steps';
  [
    ['first', '⏮', 'First move'],
    ['prev', '◀', 'Previous move'],
    ['play', '⏯', 'Replay'],
    ['next', '▶', 'Next move'],
    ['end', '⏭', 'Last move'],
    ['flip', '⇅', 'Flip board'],
  ].forEach(([id, t, l]) => {
    const b = $(id);
    b.textContent = t + '\uFE0E';
    b.title = l;
    b.ariaLabel = l;
    steps.append(b);
  });
  $('moves').after(steps);
  const clocks = showClock;
  showClock = function () {
    clocks();
    const f = (t) =>
      Math.floor(t / 60000) + ':' + String(Math.floor(t / 1000) % 60).padStart(2, '0');
    const mine = flip ? top : bot,
      theirs = flip ? bot : top;
    [
      [mine, me, myName() || 'You'],
      [theirs, me === 'w' ? 'b' : 'w', rivalName()],
    ].forEach(([bar, c, name]) => {
      // an imported game shows the names from its file
      if (window.viewing && window.names) name = window.names[c];
      bar.children[0].textContent = (c === 'w' ? '♔ ' : '♚ ') + name;
      const o = bar.children[1];
      o.hidden = !playing || !+$('time').value;
      o.textContent = f(clock[c]);
      o.classList.toggle('run', !over && !game.game_over() && game.turn() === c);
    });
  };
  const d = $('end1');
  let shown = false;
  d.onclick = (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (!a) return;
    if (!(net && a === 'rematch')) d.close(); // stay open while waiting for the friend
    if (a !== 'x') $(a).click();
  };
  // Covers each king's square, then shrinks into the corner as the box opens.
  let markKey = '',
    markedAt = 0;
  // Marks the kings on any checkmate (games, puzzles and replays), and when a game ends another way.
  function markKings() {
    const mate = view === null && game.in_checkmate(),
      ended = view === null && shownEnd && shownEnd.result !== 'draw';
    if (!mate && !ended) {
      markKey = '';
      return;
    }
    const other = me === 'w' ? 'b' : 'w',
      winner = mate ? (game.turn() === 'w' ? 'b' : 'w') : shownEnd.result === 'win' ? me : other,
      how = mate ? 'mate' : shownEnd.how,
      [icon, word] = {
        mate: ['#', 'Checkmate'],
        time: ['⏱\uFE0E', 'Time out'],
        resign: ['⚑\uFE0E', 'Resigned'],
        left: ['⚑\uFE0E', 'Left'],
        link: ['⚑\uFE0E', 'Disconnected'],
      }[how];
    // start the animation once for each new ending
    if (markKey !== game.fen() + how) {
      markKey = game.fen() + how;
      markedAt = Date.now();
    }
    for (const el of $('board').querySelectorAll('.sq')) {
      const p = game.get(el.dataset.s);
      if (p?.type !== 'k') continue;
      const won = p.color === winner,
        mark = document.createElement('u');
      mark.className = 'fin ' + (won ? 'win' : 'lose');
      // carries on from where it was if the board is redrawn
      mark.style.setProperty('--ago', markedAt - Date.now() + 'ms');
      mark.innerHTML = `<i>${won ? '★' : icon}</i><em>${won ? 'Winner' : word}</em>`;
      // on the top row the word goes under the square, so it isn't cut off
      if ([...el.parentNode.children].indexOf(el) < 8) mark.classList.add('top');
      el.append(mark);
    }
  }
  // How the game ended, from your side.
  function outcome() {
    if (!over) {
      if (game.in_checkmate())
        return { result: game.turn() === me ? 'loss' : 'win', how: 'mate' };
      const how = game.in_stalemate()
        ? 'stalemate'
        : game.insufficient_material()
          ? 'material'
          : game.in_threefold_repetition()
            ? 'repeat'
            : 'fifty';
      return { result: 'draw', how };
    }
    const result = /You win|You won/.test(over) ? 'win' : /Draw/i.test(over) ? 'draw' : 'loss';
    const how = /time/i.test(over)
      ? 'time'
      : /resigned/.test(over)
        ? 'resign'
        : /left the game/.test(over)
          ? 'left'
          : /reconnect|connection/.test(over)
            ? 'link'
            : 'agreed';
    return { result, how };
  }
  // [reason under the title, comment when you win, comment when you lose]
  const WORDS = {
    mate: ['By checkmate', 'Checkmate! You finished the job.', 'You got checkmated. Check how the attack began.'],
    time: ['On time', 'You managed the clock better.', 'The clock beat you. Try moving faster in simple positions.'],
    resign: ['By resignation', 'Your opponent gave up. Strong play!', 'You resigned. See where it started to go wrong.'],
    left: ['Opponent left the game', 'Your friend left, so the point is yours.', ''],
    link: ['Connection lost', "Your friend didn't come back in time.", 'Your connection dropped for too long.'],
    agreed: ['By agreement'],
    stalemate: ['By stalemate'],
    material: ['Insufficient material'],
    repeat: ['By repetition'],
    fifty: ['By the 50-move rule'],
  };
  // A comment that fits the game, made sharper once the moves are analysed.
  // Rating kept in this browser (Elo system).
  let rated = null; // the change for the current game, once counted
  const begun = start;
  start = function (c) {
    forfeit();
    rated = null;
    helped = false;
    begun(c);
    // ratings as they stood when this game began, for the saved games list
    window.startElo = { me: myRating(), bot: Math.max(100, +$('level').value) };
  };
  function rate(result) {
    const old = myRating();
    if (rated !== null) return [old, rated];
    rated = 0;
    judging = false;
    store('schess-open', null);
    // not counted: hardly any moves, or a bot game with hints or takebacks
    if (game.history().length < 2 || (!net && helped)) return [old, 0];
    const other = net ? friendRating : Math.max(100, +$('level').value),
      score = { win: 1, draw: 0.5, loss: 0 }[result],
      next = Math.max(100, Math.round(old + 32 * (score - 1 / (1 + 10 ** ((other - old) / 400)))));
    rated = next - old;
    store('schess-rating', next);
    // games of 10 or more moves (both sides) are also judged on how they were played
    if (game.history().length >= 10) {
      judging = true;
      judge(old, other, score);
    }
    return [next, rated];
  }
  // Leaving a rated game before it ends counts as a loss.
  const store = (k, v) => {
    try {
      if (v === undefined) return localStorage.getItem(k);
      if (v === null) localStorage.removeItem(k);
      else localStorage.setItem(k, v);
    } catch (e) {}
    return null;
  };
  const eloChange = (old, other, score) =>
    32 * (score - 1 / (1 + 10 ** ((other - old) / 400)));
  function forfeit() {
    const other = +store('schess-open');
    if (!other) return;
    store('schess-open', null);
    const old = myRating();
    store('schess-rating', Math.max(100, Math.round(old + eloChange(old, other, 0))));
  }
  forfeit();
  $('back').addEventListener('click', forfeit);
  // Average move accuracy (0 to 100) of one colour, from a quick engine check.
  function accuracy(moves, colour) {
    return new Promise((done) => {
      const engine = new Worker('engine.js'),
        p = new Chess(),
        wins = [];
      let i = 0,
        cp = 0;
      const end = (value) => {
        engine.terminate();
        done(value);
      };
      const next = () => {
        while (i <= moves.length) {
          if (!p.game_over()) {
            engine.postMessage('position fen ' + p.fen());
            return engine.postMessage('go depth 12');
          }
          take(p.in_checkmate() ? -10000 : 0);
        }
        const list = [];
        moves.forEach((m, n) => {
          if ((n % 2 ? 'b' : 'w') !== colour) return;
          const loss = Math.max(0, (wins[n] - wins[n + 1]) * (colour === 'w' ? 1 : -1));
          list.push(Math.max(0, Math.min(100, 103.17 * Math.exp(-4.354 * loss) - 3.17)));
        });
        end(list.reduce((s, x) => s + x, 0) / list.length);
      };
      // score is for the side to move; stored as White's winning chance
      const take = (score) => {
        wins.push(1 / (1 + Math.exp(-0.00368 * score * (p.turn() === 'w' ? 1 : -1))));
        if (i < moves.length) p.move(moves[i]);
        i++;
      };
      engine.onerror = () => end(null);
      engine.onmessage = (e) => {
        const s = String(e.data),
          m = s.match(/score (cp|mate) (-?\d+)/);
        if (m && !/bound/.test(s)) cp = m[1] === 'cp' ? +m[2] : +m[2] > 0 ? 9999 : -9999;
        if (s.startsWith('bestmove')) {
          take(cp);
          next();
        }
      };
      next();
    });
  }
  // Half the usual result points, plus or minus points for how well you played.
  const pending = () => {
    try {
      return JSON.parse(store('schess-pending')) || [];
    } catch (e) {
      return [];
    }
  };
  async function judge(old, other, score, job) {
    const game1 = job ? undefined : shownEnd;
    if (!job) {
      job = { id: Date.now(), old, other, score, moves: game.history(), colour: me };
      store('schess-pending', JSON.stringify([...pending(), job]));
    }
    // a finished game uses its Game Review; the quick check is only for a review that was cut off
    const shared = game1 ? await window.reviewed(job.moves.join(' ')) : null,
      acc = shared ? shared[job.colour] : await accuracy(job.moves, job.colour);
    if (acc === null) return;
    // another tab may have counted it already
    const list = pending();
    if (!list.some((x) => x.id === job.id)) return;
    store('schess-pending', JSON.stringify(list.filter((x) => x.id !== job.id)));
    const expected = Math.min(85, 55 + old / 60),
      change = Math.max(-30, Math.min(30,
        Math.round(eloChange(old, other, score) / 2 + (acc - expected) * 0.8))),
      // replace the result-only points that were counted when the game ended
      provisional = Math.max(100, Math.round(old + eloChange(old, other, score))),
      next = Math.max(100, myRating() + old + change - provisional);
    store('schess-rating', next);
    if (game1 !== undefined && shownEnd === game1) {
      rated = next - old;
      showRating(next, rated);
    }
  }
  function showRating(rating, change) {
    $('endrating').textContent = rating;
    const c = $('endchange');
    c.textContent = change === null ? '…' : (change > 0 ? '+' : '') + change;
    c.className = change > 0 ? 'up' : change < 0 ? 'down' : '';
  }
  let shownEnd = null,
    judging = false;
  // finish any rating check that was cut off when the page closed
  pending().forEach((job) => judge(job.old, job.other, job.score, job));
  function stats(counts) {
    const mine = counts?.[me],
      kinds =
        shownEnd.result === 'loss'
          ? [['★', 'best', 'Best'], ['?', 'mistake', 'Mistake'], ['??', 'blunder', 'Blunder']]
          : [['!', 'great', 'Great'], ['★', 'best', 'Best'], ['✓', 'excellent', 'Excellent']];
    $('endstats').innerHTML = kinds
      .map(
        ([icon, k, name]) =>
          `<div class="${k}"><span><i>${icon}</i>${mine ? mine[k] || 0 : counts === null ? '–' : '…'}</span>${name}</div>`,
      )
      .join('');
  }
  window.onReview = (counts) => {
    if (shownEnd) stats(counts);
  };
  function fill() {
    const end = (shownEnd = outcome()),
      [rating, change] = rate(end.result);
    d.querySelector('h2').textContent = { win: '🏆 You Won!', loss: 'You Lost', draw: 'Draw' }[end.result];
    $('endhow').textContent = WORDS[end.how][0].replace('Opponent', rivalName());
    showRating(rating, judging ? null : change);
    stats(undefined);
    paintRematch();
  }
  const base = draw;
  draw = function () {
    base();
    showClock();
    const done =
      !window.viewing &&
      !window.puzzle &&
      playing &&
      !!(over || game.game_over()) &&
      game.history().length > 0;
    const fresh = done && !shown;
    if (playing && !done && !window.viewing && !window.puzzle && game.history().length >= 2) {
      if (!net && helped) store('schess-open', null);
      else if (rated === null)
        store('schess-open', net ? friendRating : Math.max(100, +$('level').value));
    }
    if (!done && d.open) d.close();
    if (done !== shown) paintRematch();
    shown = done;
    if (!done) shownEnd = null;
    if (fresh) {
      fill();
      // the kings are marked first, then the result box opens
      const end = shownEnd,
        line = game.history().join(' ');
      setTimeout(() => {
        if (shownEnd !== end) return window.settleReview(line, null);
        if (!d.open) d.showModal();
        window.quietReview();
      }, 1700);
    }
    markKings();
  };
  addEventListener('resize', () => draw());
  draw();
})();
