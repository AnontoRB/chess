// ======================================================================
// PUZZLE MAKER AND SOLVER
// ======================================================================

// Finds forced checkmates and invents new puzzles. Also runs in a background worker,
// so it must not use anything outside itself.
function puzzleTools(Chess) {
  // 'abc..' name of a square number used inside chess.js
  const square = (i) => 'abcdefgh'[i & 15] + (8 - (i >> 4));
  const plain = (m) => ({ from: square(m.from), to: square(m.to), promotion: m.promotion });

  // every move that forces mate within n moves (stops after `limit` of them)
  function winners(game, n, limit) {
    const found = [];
    for (const m of game.fast_moves()) {
      game.fast_make(m);
      // the last move of a mate has to be a check
      const wins = (n > 1 || game.in_check()) && cannotEscape(game, n);
      game.fast_undo();
      if (wins && found.push(m) >= limit) break;
    }
    return found;
  }

  // defender to move: is every reply still mated within n - 1 moves?
  function cannotEscape(game, n) {
    const replies = game.fast_moves();
    if (!replies.length) return game.in_check();
    if (n === 1) return false;
    for (const reply of replies) {
      game.fast_make(reply);
      const mated = winners(game, n - 1, 1).length > 0;
      game.fast_undo();
      if (!mated) return false;
    }
    return true;
  }

  // Levels, easiest first. white/black are the extra pieces next to the kings.
  const LEVELS = [
    { name: 'Beginner', upTo: 5, mate: 1, white: ['q', 'r'], extra: [0, 1], black: [1, 3] },
    { name: 'Easy', upTo: 12, mate: 1, white: ['q', 'r', 'b', 'n'], extra: [2, 3], black: [3, 6] },
    { name: 'Medium', upTo: 25, mate: 2, white: ['q', 'r'], extra: [1, 1], black: [0, 2] },
    { name: 'Hard', upTo: 40, mate: 2, white: ['r', 'b', 'n', 'p'], extra: [2, 3], black: [2, 4] },
    { name: 'Expert', upTo: 60, mate: 3, white: ['q', 'r'], extra: [1, 1], black: [0, 1] },
    { name: 'Master', upTo: Infinity, mate: 3, white: ['r', 'b', 'n', 'p'], extra: [2, 2], black: [2, 3] },
  ];
  const levelFor = (number) => LEVELS.find((level) => number <= level.upTo);

  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (list) => list[int(0, list.length - 1)];

  // One random position with the black king near the edge and White to move.
  function randomPosition(level) {
    const board = Array.from({ length: 8 }, () => Array(8).fill(''));
    const king = [int(0, 1), int(0, 7)];
    board[king[0]][king[1]] = 'k';
    const put = (piece, near) => {
      for (let tries = 0; tries < 40; tries++) {
        const r = near ? king[0] + int(-1, near) : int(0, 7);
        const f = near ? king[1] + int(-near, near) : int(0, 7);
        if (r < 0 || r > 7 || f < 0 || f > 7 || board[r][f]) continue;
        if (piece.toLowerCase() === 'p' && (r === 0 || r === 7)) continue;
        if (piece === 'K' && Math.abs(r - king[0]) < 2 && Math.abs(f - king[1]) < 2) continue;
        board[r][f] = piece;
        return;
      }
    };
    put('K', level.mate > 1 ? 3 : 0);
    // at least one queen or rook, so that mates exist
    put(pick(['Q', 'R']), 0);
    for (let i = int(...level.extra); i > 0; i--) put(pick(level.white).toUpperCase(), pick([0, 3]));
    for (let i = int(...level.black); i > 0; i--) put(pick(['p', 'p', 'p', 'r', 'b', 'n']), 2);
    return board;
  }

  const toFen = (board, turn) =>
    board
      .map((row) =>
        row
          .map((p) => p || '1')
          .join('')
          .replace(/1+/g, (ones) => ones.length),
      )
      .join('/') + ` ${turn} - - 0 1`;

  // Tries random positions until one has exactly one fastest winning first move.
  function create(number) {
    const level = levelFor(number);
    const game = new Chess();
    for (;;) {
      const board = randomPosition(level);
      if (board.flat().filter((p) => p === 'K').length !== 1) continue;
      // Black must not already be in check when it is White's turn
      if (!game.load(toFen(board, 'b')) || game.in_check()) continue;
      game.load(toFen(board, 'w'));
      if (game.in_check() || game.game_over()) continue;
      if (level.mate > 1 && winners(game, level.mate - 1, 1).length) continue;
      if (winners(game, level.mate, 2).length !== 1) continue;
      // half of the time, swap sides so that Black gets to solve it
      if (Math.random() < 0.5) return { fen: toFen(board, 'w'), mate: level.mate };
      const mirrored = board
        .slice()
        .reverse()
        .map((row) => row.map((p) => (p === p.toLowerCase() ? p.toUpperCase() : p.toLowerCase())));
      return { fen: toFen(mirrored, 'b'), mate: level.mate };
    }
  }

  return { winners, cannotEscape, create, levelFor, plain, LEVELS };
}

// ======================================================================
// 7. LEFT MENU, PUZZLES AND THEMES
// ======================================================================

// Left menu, puzzles, themes and the ☰ button.

(() => {
  // Builds one element from a line of HTML.
  const make = (html) => {
    const t = document.createElement('template');
    t.innerHTML = html;
    return t.content.firstElementChild;
  };
  const side = make(
    '<nav id="side"><button data-a="play" class="on">♟\uFE0E Play</button><button data-a="puzzle">🧩 Puzzles</button><button data-a="set">⚙\uFE0E Settings</button></nav>',
  );
  document.querySelector('main').prepend(side);
  const tabs = make(
    '<div id="tabs"><button data-t="game">Moves</button><button data-t="menu">New Game</button><button data-t="info">Info</button></div>',
  );
  const info = make('<section id="ginfo" hidden><h2>Game info</h2><p></p></section>');
  const puz = make(
    '<section id="puz" hidden><h2></h2><p aria-live="polite"></p><div class="row"><button class="b">💡 Hint</button><button class="b">➜ Show move</button></div><button class="b main">Next puzzle</button><button class="b">Exit puzzles</button><div id="pmenu"><h3>All puzzles</h3><div class="levels" role="group" aria-label="Level"></div><div class="nums" role="group" aria-label="Puzzle number"></div><div class="row"><button class="b">◀ Previous</button><button class="b">Next ▶</button></div></div></section>',
  );
  document.querySelector('aside').prepend(tabs, puz);
  document.querySelector('aside').append(info);
  let tab = 'game',
    checked = false;
  // --- Puzzles: made up on the spot, harder as you go ---
  const tools = puzzleTools(Chess);
  const SAVE = 'schess-puzzle';
  let number = 1, // which puzzle you are on
    puzzle = null, // { fen, mate }
    bank = {}, // every puzzle made so far, by number, so you can go back to it
    done = [], // numbers of the solved ones
    top = 1, // highest number opened
    page = null, // level shown in the puzzle menu
    busy = null, // number the worker is building
    waiting = false,
    solved = false,
    oldTime = 5;
  try {
    const stored = JSON.parse(localStorage.getItem(SAVE));
    if (stored) ({ number, puzzle, bank = {}, done = [], top = number } = stored);
  } catch (e) {}
  if (puzzle) bank[number] = puzzle;
  const remember = () => {
    try {
      localStorage.setItem(SAVE, JSON.stringify({ number, puzzle, bank, done, top }));
    } catch (e) {}
  };

  // New puzzles are built in a background worker so the page stays responsive.
  let worker = null;
  function request(n) {
    if (bank[n] || busy === n) return;
    // a puzzle you jumped to comes before one being prepared in advance
    if (busy !== null) {
      if (!waiting) return;
      worker.terminate();
      worker = null;
    }
    if (!worker) {
      const code = `var Chess=${Chess.toString()};
        var tools=(${puzzleTools.toString()})(Chess);
        onmessage=function(e){postMessage({number:e.data,puzzle:tools.create(e.data)});};`;
      worker = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
      worker.onmessage = (e) => {
        busy = null;
        bank[e.data.number] = e.data.puzzle;
        if (waiting && e.data.number === number) {
          puzzle = e.data.puzzle;
          waiting = false;
          if (window.puzzle) {
            show();
            request(number + 1);
          }
        }
        remember();
      };
    }
    busy = n;
    worker.postMessage(n);
  }

  const message = (text) => (puz.querySelector('p').textContent = text);
  const goal = () =>
    `${puzzle.mate > 1 ? 'Checkmate in ' + puzzle.mate + ' moves' : 'Checkmate in one move'}. ` +
    `${me === 'w' ? 'White' : 'Black'} to move.`;
  // moves you still have to find
  const left = () => puzzle.mate - Math.floor(game.history().length / 2);

  // Clears the board state used by normal games.
  function reset(fen) {
    leave();
    clearTimeout(timer);
    if (fen) game.load(fen);
    else game.clear();
    me = fen ? game.turn() : 'w';
    playing = !!fen;
    over = view = sel = last = null;
    flip = false;
    heard = 0;
    times = [];
    $('time').value = 0;
    arrows = [];
  }

  // Puts the current puzzle on the board.
  function show() {
    solved = false;
    waiting = false;
    reset(puzzle.fen);
    puz.querySelector('h2').textContent =
      `Puzzle ${number} · ${tools.levelFor(number).name}`;
    message(goal());
    draw();
  }

  function enter() {
    if (!window.puzzle) oldTime = $('time').value;
    window.puzzle = true;
    page = null; // open the menu on the current level
    puzzle = bank[number] || null;
    top = Math.max(top, number);
    remember();
    if (puzzle) {
      waiting = false;
      show();
      request(number + 1);
      return;
    }
    waiting = true;
    reset(null);
    puz.querySelector('h2').textContent = `Puzzle ${number} · ${tools.levelFor(number).name}`;
    message('Creating a puzzle…');
    draw();
    request(number);
  }

  // Opens any puzzle by its number.
  function go(n) {
    if (n < 1) return;
    number = n;
    enter();
  }
  const next = () => go(number + 1);

  // The puzzle menu: one page of numbers for each level.
  function list() {
    const levels = tools.LEVELS,
      now = levels.indexOf(tools.levelFor(number)),
      shown = page ?? now,
      first = shown ? levels[shown - 1].upTo + 1 : 1;
    // the last level never ends: it shows rows of five, past the highest one opened
    const last = Number.isFinite(levels[shown].upTo)
      ? levels[shown].upTo
      : first - 1 + 5 * Math.max(4, Math.floor((top - first + 1) / 5) + 1);
    const button = (text, on, action) => {
      const b = make('<button type="button"></button>');
      b.textContent = text;
      b.setAttribute('aria-pressed', on);
      b.onclick = action;
      return b;
    };
    puz.querySelector('.levels').replaceChildren(
      ...levels.map((level, i) =>
        button(level.name, i === shown, () => {
          page = i;
          list();
        }),
      ),
    );
    const numbers = [];
    for (let n = first; n <= last; n++) {
      const b = button(n, n === number, () => go(n));
      if (done.includes(n)) {
        b.className = 'ok';
        b.title = 'Solved';
      }
      numbers.push(b);
    }
    puz.querySelector('.nums').replaceChildren(...numbers);
    previousButton.disabled = number === 1;
  }

  // A winning move for the position on the board.
  const solution = () => {
    const move = tools.winners(game, left(), 1)[0];
    return move && tools.plain(move);
  };
  const canHelp = () => window.puzzle && puzzle && !waiting && !solved && game.turn() === me;

  // 💡 shows which piece to move; Show move draws the arrow.
  function hint() {
    if (!canHelp()) return;
    const move = solution();
    sel = null;
    draw();
    $('board').querySelector(`[data-s=${move.from}]`).classList.add('tip');
    message(goal() + ' Hint: move the highlighted piece.');
  }
  function reveal() {
    if (!canHelp()) return;
    const move = solution();
    sel = null;
    draw();
    arrows = [[move.from, move.to, '#2f80ed']];
    paint();
    message(goal() + ' Follow the arrow.');
  }

  // Called after each of your moves.
  function check() {
    clearTimeout(timer); // the normal bot must not answer
    if (game.in_checkmate()) {
      solved = true;
      if (!done.includes(number)) done.push(number);
      remember();
      list();
      message('✅ Solved! Press Next puzzle.');
      return;
    }
    const remaining = puzzle.mate - Math.ceil(game.history().length / 2);
    if (remaining < 1 || !tools.cannotEscape(game, remaining + 1)) {
      game.undo();
      heard = game.history().length;
      last = null;
      draw();
      message('❌ That does not force checkmate. Try again.');
      return;
    }
    // the defence: pick the reply that holds out longest
    const replies = game.fast_moves();
    let best = replies[0];
    for (const reply of replies) {
      game.fast_make(reply);
      const quick = remaining > 1 && tools.winners(game, remaining - 1, 1).length;
      game.fast_undo();
      if (!quick) {
        best = reply;
        break;
      }
    }
    const answer = tools.plain(best);
    setTimeout(() => {
      if (!window.puzzle || game.history().length % 2 !== 1) return;
      last = game.move(answer);
      arrows = [];
      draw();
      message(`✔ Good move. ${remaining} to go.`);
    }, 350);
  }

  function exit() {
    window.puzzle = false;
    waiting = false;
    $('time').value = oldTime;
    $('back').onclick();
  }
  const [hintButton, showButton, nextButton, exitButton, previousButton, forwardButton] =
    puz.querySelectorAll(':scope > button, .row > button');
  hintButton.onclick = hint;
  showButton.onclick = reveal;
  nextButton.onclick = next;
  exitButton.onclick = exit;
  previousButton.onclick = () => go(number - 1);
  forwardButton.onclick = next;
  side.onclick = (e) => {
    const a = e.target.dataset.a;
    if (a === 'puzzle') enter();
    if (a === 'play' && window.puzzle) exit();
    if (a === 'set') {
      e.stopPropagation();
      $('gear').click();
      scrollTo(0, 0);
    }
  };
  tabs.onclick = (e) => {
    if (e.target.dataset.t) {
      tab = e.target.dataset.t;
      draw();
    }
  };
  const st = start;
  start = function (c) {
    if (window.puzzle) {
      window.puzzle = false;
      $('time').value = oldTime;
    }
    tab = 'game';
    st(c);
  };
  const base = draw;
  draw = function () {
    base();
    const p = !!window.puzzle,
      on = playing && !p;
    document.body.classList.toggle('puz', p);
    puz.hidden = !p;
    if (p) list();
    tabs.hidden = !on;
    $('menu').style.display = !p && (!playing || tab === 'menu') ? 'grid' : 'none';
    $('game').hidden = !on || tab !== 'game';
    info.hidden = !on || tab !== 'info';
    [...tabs.children].forEach((b) => b.classList.toggle('on', b.dataset.t === tab));
    [...side.children].forEach((b) =>
      b.classList.toggle('on', b.dataset.a === (p ? 'puzzle' : 'play')),
    );
    info.querySelector('p').textContent =
      'Opening: ' +
      opening() +
      '\nOpponent: ' +
      (net ? 'Friend' : 'Bot') +
      '\nMoves: ' +
      game.history().length +
      '\n\n' +
      game.pgn();
    $('moves')
      .querySelectorAll('button')
      .forEach((b, i) => {
        if (times[i] !== undefined) {
          const t = document.createElement('i');
          t.textContent = times[i].toFixed(1) + 's';
          b.append(t);
        }
      });
    if (p && !waiting && game.history().length % 2 === 1 && !checked) {
      checked = true;
      setTimeout(() => {
        checked = false;
        if (window.puzzle && !window.drill && !solved && game.history().length % 2 === 1) check();
      }, 0);
    }
  };
  // --- Themes ---
  const NAMES = {
    charcoal: 'Wooden study',
    midnight: 'Starry night',
    forest: 'Pine forest',
    ocean: 'Deep sea',
    rose: 'Cherry blossom',
    desert: 'Desert sunset',
    obsidian: 'Obsidian',
    aurora: 'Northern lights',
    neon: 'Neon city',
    volcano: 'Volcano night',
    '': 'Classic',
  };
  const art = (k) => (k ? '<img alt="" src="themes/' + k + '.svg">' : '');
  const scene = make('<div id="scene"></div>');
  document.body.prepend(scene);
  const grid = make('<div id="skins" role="group" aria-label="Website theme"></div>');
  $('settings').prepend(grid);
  let chosen = ''; // Classic
  try {
    // a new key, so everyone starts on Classic once
    const v = localStorage.getItem('schess-skin3');
    if (v !== null && v in NAMES) chosen = v;
  } catch (e) {}
  function skin(k) {
    document.documentElement.dataset.skin = k;
    scene.innerHTML = art(k);
    [...grid.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.skinPick === k));
    try {
      localStorage.setItem('schess-skin3', k);
    } catch (e) {}
  }
  Object.entries(NAMES).forEach(([k, name]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.skinPick = k;
    b.innerHTML = art(k) + '<span>' + name + '</span>';
    b.onclick = () => skin(k);
    grid.append(b);
  });
  skin(chosen);
  draw();
  const menu = (open) => {
    document.body.classList.toggle('noside', !open);
    $('burger').setAttribute('aria-expanded', open);
    try {
      localStorage.setItem('schess-menu', open ? '1' : '0');
    } catch (e) {}
  };
  try {
    if (localStorage.getItem('schess-menu') === '0') menu(false);
  } catch (e) {}
  $('burger').onclick = () => {
    $('settings').hidden = true;
    menu(document.body.classList.contains('noside'));
  };
  $('home').onclick = () => {
    $('settings').hidden = true;
    $('back').onclick();
  };
})();
