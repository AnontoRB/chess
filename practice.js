// Practice: checkmates, endgames, openings and board coordinates.
// While a drill runs, window.puzzle is also set, so it is not saved, rated or reviewed.
(() => {
  const DRILLS = {
    'Checkmates': [
      { name: 'Queen and king', fen: '4k3/8/8/8/8/8/8/3QK3 w - - 0 1' },
      { name: 'Two rooks', fen: '4k3/8/8/8/8/8/8/R3K2R w - - 0 1' },
      { name: 'Rook and king', fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1' },
      { name: 'Two bishops', fen: '4k3/8/8/8/8/8/8/2B1KB2 w - - 0 1' },
    ],
    'Endgames': [
      { name: 'Promote a pawn', fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', promote: true },
      { name: 'Lucena position', fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', promote: true },
    ],
    'Openings': [
      { name: 'Italian Game', side: 'w', line: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O' },
      { name: 'Ruy Lopez', side: 'w', line: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1' },
      { name: "Queen's Gambit", side: 'w', line: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3' },
      { name: 'London System', side: 'w', line: 'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3' },
      { name: 'Sicilian Defense', side: 'b', line: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6' },
      { name: 'Caro-Kann Defense', side: 'b', line: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6' },
    ],
  };
  const BEST = 'schess-coords';

  const panel = document.createElement('section');
  panel.id = 'practice';
  panel.hidden = true;
  document.querySelector('aside').append(panel);
  const nav = document.createElement('button');
  nav.dataset.a = 'practice';
  nav.textContent = '🎯 Practice';
  const side = $('side');
  side.querySelector('[data-a=puzzle]').after(nav);

  let drill = null, // the drill being played
    engine = null,
    waiting = null, // the reply that is about to be made
    oldTime = null,
    done = false,
    score = 0,
    target = '',
    ticking = null;

  const element = (tag, text, cls) => {
    const e = document.createElement(tag);
    e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };
  const button = (text, action, cls = 'b') => {
    const b = element('button', text, cls);
    b.type = 'button';
    b.onclick = action;
    return b;
  };
  const say = (text) => (panel.querySelector('p').textContent = text);

  function stopTimers() {
    clearTimeout(waiting);
    clearInterval(ticking);
    engine?.terminate();
    engine = null;
  }

  // Leaves practice and puts everything back.
  function leaveDrill() {
    if (!window.drill) return;
    stopTimers();
    window.drill = drill = null;
    window.puzzle = false;
    panel.hidden = true;
    document.body.classList.remove('drill', 'coords');
    if (oldTime !== null) $('time').value = oldTime;
    oldTime = null;
  }

  // Clears the board and shows the practice panel.
  function prepare() {
    leaveDrill();
    $('back').onclick(); // ends whatever was on the board
    oldTime = $('time').value;
    $('time').value = 0;
    window.drill = window.puzzle = true;
    document.body.classList.add('drill');
    panel.hidden = false;
  }

  function menu() {
    // close a puzzle first, so its clock setting is put back
    if (window.puzzle && !window.drill) $('puz').querySelectorAll('button')[3].click();
    prepare();
    game.reset();
    panel.replaceChildren(element('h2', 'Practice'));
    for (const [title, list] of Object.entries(DRILLS)) {
      panel.append(element('h3', title));
      for (const d of list) panel.append(button(d.name, () => run(d)));
    }
    panel.append(element('h3', 'Board vision'), button('Coordinates (30 seconds)', coordinates));
    draw();
  }

  function screen(title, text, again) {
    const p = element('p', text);
    p.setAttribute('aria-live', 'polite');
    panel.replaceChildren(element('h2', title), p, button('Start again', again, 'b main'), button('All practice', menu));
  }

  // --- Checkmates, endgames and openings ---
  function run(d) {
    prepare();
    drill = d;
    done = false;
    if (d.fen) game.load(d.fen);
    else game.reset();
    me = d.side || 'w';
    playing = true;
    over = view = sel = last = null;
    flip = false;
    heard = 0;
    times = [];
    const goal = d.line
      ? `Play the moves of the ${d.name} as ${me === 'w' ? 'White' : 'Black'}.`
      : d.promote
        ? 'Get your pawn to the last rank safely.'
        : 'Checkmate the black king.';
    screen(d.name, goal, () => run(d));
    if (d.line) panel.insertBefore(button('💡 Show move', showMove), panel.querySelector('.main'));
    draw();
    if (d.line && game.turn() !== me) reply();
  }

  const expected = () => drill.line.split(' ')[game.history().length];

  function showMove() {
    if (done || !drill?.line || game.turn() !== me) return;
    const c = new Chess(game.fen()),
      m = c.move(expected());
    arrows = [[m.from, m.to, '#2f80ed']];
    paint();
  }

  function made(m) {
    last = m;
    sel = null;
    arrows = [];
    draw();
    paint();
  }

  function finish(text) {
    done = true;
    say(text);
  }

  // The other side's move.
  function reply() {
    if (drill.line) {
      waiting = setTimeout(() => {
        made(game.move(expected()));
        if (!expected()) finish('✅ Line complete. Well played!');
      }, 400);
      return;
    }
    if (!engine) engine = new Worker('engine.js');
    engine.onerror = () => say('The engine did not load. Press Start again.');
    engine.onmessage = (e) => {
      const text = String(e.data);
      if (!text.startsWith('bestmove')) return;
      const uci = text.split(' ')[1];
      made(game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }));
      if (game.game_over()) finish('Draw. Press Start again.');
    };
    engine.postMessage('position fen ' + game.fen());
    engine.postMessage('go depth 12');
  }

  function play(to) {
    const m = game.move({ from: sel, to, promotion: $('promo').value });
    sel = null;
    if (!m) {
      fx('illegal');
      return draw();
    }
    if (drill.line) {
      const plain = (s) => s.replace(/[+#]/g, '');
      const wanted = drill.line.split(' ')[game.history().length - 1];
      if (plain(m.san) !== wanted) {
        game.undo();
        heard = game.history().length;
        fx('illegal');
        draw();
        return say('❌ Not the move in this line. Try again.');
      }
      made(m);
      if (!expected()) return finish('✅ Line complete. Well played!');
      say('✅ Correct.');
      return reply();
    }
    made(m);
    if (game.in_checkmate()) return finish('✅ Checkmate. Well done!');
    if (drill.promote && m.promotion) {
      const lost = game.moves({ verbose: true }).some((x) => x.to === m.to);
      return finish(lost ? '❌ The new piece can be taken. Start again.' : '✅ Promoted safely!');
    }
    if (game.game_over()) return finish('Draw. Press Start again.');
    reply();
  }

  // --- Coordinates: click the named square ---
  function coordinates() {
    prepare();
    drill = { coords: true };
    done = false;
    score = 0;
    let left = 30;
    game.clear();
    me = 'w';
    playing = true;
    over = view = sel = last = null;
    flip = false;
    heard = 0;
    document.body.classList.add('coords');
    screen('Coordinates', '', coordinates);
    const show = () => say(`Find ${target}\nScore ${score} · ${left}s left`);
    const pick = () => {
      let next;
      do next = 'abcdefgh'[Math.floor(Math.random() * 8)] + (1 + Math.floor(Math.random() * 8));
      while (next === target);
      target = next;
      show();
    };
    drill.guess = (s) => {
      if (s !== target) return fx('illegal');
      score++;
      pick();
    };
    ticking = setInterval(() => {
      if (--left > 0) return show();
      clearInterval(ticking);
      let best = score;
      try {
        best = Math.max(score, +localStorage.getItem(BEST) || 0);
        localStorage.setItem(BEST, best);
      } catch (e) {}
      finish(`Time! You found ${score}. Your best is ${best}.`);
    }, 1000);
    draw();
    pick();
  }

  const normalClick = click;
  click = function (s) {
    if (!window.drill) return normalClick(s);
    if (!drill || done) return;
    if (drill.coords) return drill.guess(s);
    if (game.turn() !== me) return;
    if (game.get(s)?.color === me) {
      sel = s;
      return draw();
    }
    if (sel) play(s);
  };

  const base = draw;
  draw = function () {
    base();
    if (window.drill) {
      $('puz').hidden = true;
      $('tabs').hidden = true;
      $('menu').style.display = 'none';
      $('game').hidden = true;
      $('ginfo').hidden = true;
      [...side.children].forEach((b) => b.classList.toggle('on', b === nav));
      const bars = document.querySelectorAll('#stage .bar > span');
      if (bars.length) {
        bars[0].textContent = me === 'w' ? '♚ Black' : '♔ White';
        bars[1].textContent = (me === 'w' ? '♔ ' : '♚ ') + (myName() || 'You');
      }
      return;
    }
    // Game Review only: name the opening chosen by the player at the bottom of the board
    if (!$('rvnav').hidden) {
      const colour = (me === 'w') !== flip ? 'w' : 'b';
      const replay = new Chess();
      let name = '';
      for (const m of game.history()) {
        const made = replay.move(m);
        const found = made.color === colour && bookName(replay.fen());
        if (found) name = found;
      }
      $('opening').textContent = (colour === 'w' ? 'White: ' : 'Black: ') + (name || 'no named opening');
    }
  };

  // leaving by any other route ends the drill first
  document.addEventListener(
    'click',
    (e) => {
      if (e.target.closest('#side [data-a]:not([data-a=practice]), #home')) leaveDrill();
    },
    true,
  );
  side.addEventListener('click', (e) => e.target.dataset.a === 'practice' && menu());
  const back = $('back').onclick;
  $('back').onclick = () => {
    leaveDrill();
    back();
  };
  const begin = start;
  start = function (c) {
    leaveDrill();
    begin(c);
  };
  draw();
})();
