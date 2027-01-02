// ======================================================================
// 2. PIECE PICTURES
// ======================================================================

// Piece pictures.
// cburnett pieces by Colin M.L. Burnett (GPLv2+), from lichess-org/lila
const SVG = {"wp":"pieces/lichess/wp.svg","wn":"pieces/lichess/wn.svg","wb":"pieces/lichess/wb.svg","wr":"pieces/lichess/wr.svg","wq":"pieces/lichess/wq.svg","wk":"pieces/lichess/wk.svg","bp":"pieces/lichess/bp.svg","bn":"pieces/lichess/bn.svg","bb":"pieces/lichess/bb.svg","br":"pieces/lichess/br.svg","bq":"pieces/lichess/bq.svg","bk":"pieces/lichess/bk.svg"};
// merida pieces by Armando Hernandez Marroquin (GPLv2+), from lichess-org/lila
const MERIDA = {"wp":"pieces/merida/wp.svg","wn":"pieces/merida/wn.svg","wb":"pieces/merida/wb.svg","wr":"pieces/merida/wr.svg","wq":"pieces/merida/wq.svg","wk":"pieces/merida/wk.svg","bp":"pieces/merida/bp.svg","bn":"pieces/merida/bn.svg","bb":"pieces/merida/bb.svg","br":"pieces/merida/br.svg","bq":"pieces/merida/bq.svg","bk":"pieces/merida/bk.svg"};

// ======================================================================
// 3. BOARD, BOT, CLOCKS AND FRIEND PLAY
// ======================================================================

// Board, moves, bot, clocks, friend play and settings.

// Shorthand: find an element by its id.
const $ = (id) => document.getElementById(id);
if (!window.Chess) {
  document.body.textContent = "Chess rules didn't load. Check your internet and reload.";
}
// The rules engine holds the current position.
const game = new Chess(),
  G = { p: 'p', n: 'n', b: 'b', r: 'r', q: 'q', k: 'k' };
// --- Sound ---
let ac;
const buffers = {};
// Adds a script file to the page once, and resolves when it has loaded.
const loading = {};
function loadScript(src) {
  return (
    loading[src] ||
    (loading[src] = new Promise((done, fail) => {
      const tag = document.createElement('script');
      tag.src = src;
      tag.onload = done;
      tag.onerror = () => {
        delete loading[src];
        tag.remove();
        fail(new Error('Could not load ' + src));
      };
      document.head.append(tag);
    }))
  );
}
// fetch the sounds after the page has appeared
const SOUNDS = {"wood":["sounds/wood-move.wav","sounds/wood-capture.wav"],"sfx":["sounds/sfx-move.mp3","sounds/sfx-capture.mp3"]};
function sound(capture) {
  // Chess.com has its own file for each kind of event
  if ($('sound').value === 'cc') return play(cc(capture ? 'capture' : 'move-self'));
  const set = SOUNDS[$('sound').value];
  if (set) return play(set[capture ? 1 : 0]);
}
const cc = (name) => `sounds/cc-${name}.mp3`;
// Plays one of the Chess.com sounds, if that set is chosen.
function chesscom(name) {
  if ($('sound').value !== 'cc') return false;
  play(cc(name));
  return true;
}
async function play(src) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    await ac.resume();
    buffers[src] =
      buffers[src] ||
      (await ac.decodeAudioData(
        await (await fetch(src)).arrayBuffer(),
      ));
    const n = ac.createBufferSource();
    n.buffer = buffers[src];
    n.connect(ac.destination);
    n.start();
  } catch (e) {
    console.warn(e);
  }
}
// Check, checkmate and wrong-square sounds, made in the browser (no files needed).
function fx(kind) {
  if (!$('sound').value) return;
  if (kind === 'illegal' && chesscom('illegal')) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
    // [pitch, start, length] of each note
    const [wave, notes] = {
      check: ['square', [[880, 0.05, 0.14], [1320, 0.22, 0.3]]],
      mate: ['triangle', [[523, 0, 0.18], [659, 0.16, 0.18], [784, 0.32, 0.18], [1047, 0.48, 0.5]]],
      illegal: ['square', [[160, 0, 0.09], [120, 0.11, 0.16]]],
    }[kind];
    for (const [pitch, at, length] of notes) {
      const o = ac.createOscillator(),
        g = ac.createGain(),
        t = ac.currentTime + at;
      o.type = wave;
      o.frequency.value = pitch;
      g.gain.setValueAtTime(kind === 'mate' ? 0.3 : 0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + length);
      o.connect(g).connect(ac.destination);
      o.start(t);
      o.stop(t + length);
    }
  } catch (e) {
    console.warn(e);
  }
}
function moveSound(san, mine = true) {
  if (
    chesscom(
      san.includes('#') ? 'game-end'
        : san.includes('+') ? 'move-check'
          : san.includes('=') ? 'promote'
            : san.startsWith('O-O') ? 'castle'
              : san.includes('x') ? 'capture'
                : mine ? 'move-self' : 'move-opponent',
    )
  )
    return;
  if (san.includes('#')) fx('mate');
  else if (san.includes('+')) {
    sound(san.includes('x'));
    fx('check');
  }
  else sound(san.includes('x'));
}
// Text symbols and point values for each piece type.
const ICON = { p: '♟\uFE0E', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
// --- Game state ---
let me = 'w',
  playing = false,
  sel = null,
  last = null,
  timer,
  view = null,
  flip = false,
  over = null,
  clock = { w: 0, b: 0 },
  stamp = Date.now(),
  heard = 0,
  audio,
  inc = 0,
  from = null,
  times = [],
  moved = Date.now(),
  replay;

// The position this game started from (normal, or a set-up FEN).
const startPos = () => (game.header().FEN ? new Chess(game.header().FEN) : new Chess());
let openingFor = null,
  openingName = '';
// Redraws the board, move list and status line.
function draw() {
  const b = $('board');
  b.querySelector(':scope > svg')?.remove();
  let pos = game,
    lm = last;
  if (view !== null) {
    pos = startPos();
    const h = game.history({ verbose: true });
    h.slice(0, view).forEach((m) => pos.move(m));
    lm = h[view - 1];
  }
  const can = sel ? legal(sel).map((m) => m.to) : [];
  for (let i = 0; i < 64; i++) {
    const j = (me === 'w') !== flip ? i : 63 - i,
      r = Math.floor(j / 8),
      f = j % 8,
      s = 'abcdefgh'[f] + (8 - r),
      p = pos.get(s);
    let e = b.children[i];
    if (!e) b.appendChild((e = document.createElement('button')));
    e.className =
      'sq' +
      ((r + f) % 2 ? ' d' : '') +
      (p && p.color === 'w' ? ' w' : '') +
      (s === sel ? ' sel' : '') +
      (lm && (s === lm.from || s === lm.to) ? ' last' : '') +
      ($('hints').checked && can.includes(s) ? ' can' : '');
    const sh = $('shape').value;
    // only touch the picture when the piece on this square has changed
    let img = e.querySelector(':scope > img');
    for (const child of [...e.children]) if (child !== img) child.remove();
    if (p) {
      const src = (sh === 'merida' ? MERIDA : SVG)[p.color + p.type];
      if (!img) {
        img = document.createElement('img');
        img.alt = '';
        img.draggable = false;
        e.append(img);
      }
      if (img.getAttribute('src') !== src) img.src = src;
      e.classList.add(sh);
    } else img?.remove();
    delete e.dataset.rank;
    delete e.dataset.file;
    e.setAttribute('aria-label', s + (p ? ' ' + p.color + ' ' + p.type : ''));
    e.dataset.s = s;
    if (i % 8 === 0) e.dataset.rank = 8 - r;
    if (i > 55) e.dataset.file = 'abcdefgh'[f];
    e.onclick = () => click(s);
  }
  $('status').textContent = over
    ? over
    : game.in_checkmate()
      ? game.turn() === me
        ? 'Checkmate. Bot wins.'
        : 'Checkmate. You win!'
      : game.game_over()
        ? 'Draw'
        : game.turn() === me
          ? game.in_check()
            ? 'Check! Your move'
            : 'Your move'
          : 'Bot is thinking…';
  const h = game.history();
  const list = $('moves'),
    cur = view ?? h.length;
  list.innerHTML = '';
  const first = (game.header().FEN || 'w w - - 0 1').split(' '),
    offset = first[1] === 'b' ? 1 : 0;
  h.forEach((m, i) => {
    if (i === 0 || (i + offset) % 2 === 0) {
      const n = document.createElement('span');
      n.textContent = Number(first[5]) + Math.floor((i + offset) / 2) + (i === 0 && offset ? '...' : '.');
      list.appendChild(n);
      if (i === 0 && offset) list.appendChild(document.createElement('span'));
    }
    const x = document.createElement('button'),
      icon = { N: '♞', B: '♝', R: '♜', Q: '♛', K: '♚' }[m[0]];
    x.textContent = icon ? icon + ' ' + m.slice(1) : m;
    if (i === cur - 1) x.className = 'cur';
    x.onclick = () => go(i + 1);
    list.appendChild(x);
  });
  if (view === null) list.scrollTop = list.scrollHeight;
  $('opening').textContent = opening();
  const left = { w: { p: 8, n: 2, b: 2, r: 2, q: 1 }, b: { p: 8, n: 2, b: 2, r: 2, q: 1 } };
  pos
    .board()
    .flat()
    .forEach((x) => {
      if (x && x.type !== 'k') left[x.color][x.type]--;
    });
  const lost = (c) =>
    Object.entries(left[c])
      .map(([t, n]) => ICON[t].repeat(Math.max(0, n)))
      .join('');
  $('taken').textContent =
    (myName() || 'You') + ' took: ' + lost(me === 'w' ? 'b' : 'w') +
    '\n' + rivalName() + ' took: ' + lost(me);
  if (h.length > heard) moveSound(h[h.length - 1], game.turn() !== me);
  heard = h.length;
  if (typeof arrows !== 'undefined') paint();
  showClock();
  $('status').textContent = named($('status').textContent);
}
// A square was tapped: select a piece or make a move.
function click(s) {
  if (!playing && game.get(s)?.color === 'w') start('w');
  if (!playing || over || view !== null || game.game_over()) return;
  if (lost) return; // waiting for the friend to reconnect
  tick();
  if (over) return;
  const p = game.get(s);
  // your own pieces can be selected on either turn, to see where they can go
  if (p && p.color === me) {
    sel = s;
    return draw();
  }
  if (!sel) return;
  if (game.turn() !== me) {
    sel = null;
    fx('illegal');
    return draw();
  }
  const m = game.move({ from: sel, to: s, promotion: $('promo').value });
  sel = null;
  if (m && net) {
    conn.send({
      t: 'move',
      from: m.from,
      to: m.to,
      promotion: m.promotion,
      clock: clock[me] + inc * 1000,
    });
  }
  if (m) {
    times[game.history().length - 1] = (Date.now() - moved) / 1000;
    moved = Date.now();
    last = m;
    clock[me] += inc * 1000;
    draw();
    botTurn();
  } else {
    fx('illegal');
    draw();
  }
}
// Where the piece on a square could move, even when it is the other side's turn.
function legal(square) {
  const p = game.get(square);
  if (!p) return [];
  if (p.color === game.turn()) return game.moves({ square, verbose: true });
  const f = game.fen().split(' ');
  f[1] = p.color;
  f[3] = '-';
  return new Chess(f.join(' ')).moves({ square, verbose: true });
}
// --- Bot ---
// Rates the position for the side to move: material plus a bonus for the centre.
function score() {
  let t = 0;
  game.board().forEach((row, r) =>
    row.forEach((p, f) => {
      if (!p) return;
      const centre =
        p.type === 'n' || p.type === 'p' || p.type === 'b'
          ? (7 - Math.abs(3.5 - r) - Math.abs(3.5 - f)) * 5
          : 0;
      t += (VAL[p.type] + centre) * (p.color === game.turn() ? 1 : -1);
    }),
  );
  return t;
}
