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
addEventListener('load', () => loadScript('sounds.js').catch(() => {}));
async function sound(capture) {
  if (!window.SOUNDS) await loadScript('sounds.js').catch(() => {});
  const set = window.SOUNDS?.[$('sound').value];
  if (!set) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    await ac.resume();
    const src = set[capture ? 1 : 0];
    buffers[src] =
      buffers[src] ||
      (await ac.decodeAudioData(
        Uint8Array.from(atob(src.split(',')[1]), (c) => c.charCodeAt(0)).buffer,
      ));
    const n = ac.createBufferSource();
    n.buffer = buffers[src];
    n.connect(ac.destination);
    n.start();
  } catch (e) {
    console.warn(e);
  }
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

// Redraws the board, move list and status line.
function draw() {
  const b = $('board');
  b.innerHTML = '';
  let pos = game,
    lm = last;
  if (view !== null) {
    pos = new Chess();
    const h = game.history({ verbose: true });
    h.slice(0, view).forEach((m) => pos.move(m));
    lm = h[view - 1];
  }
  const can = sel ? game.moves({ square: sel, verbose: true }).map((m) => m.to) : [];
  for (let i = 0; i < 64; i++) {
    const j = (me === 'w') !== flip ? i : 63 - i,
      r = Math.floor(j / 8),
      f = j % 8,
      s = 'abcdefgh'[f] + (8 - r),
      p = pos.get(s);
    const e = document.createElement('button');
    e.className =
      'sq' +
      ((r + f) % 2 ? ' d' : '') +
      (p && p.color === 'w' ? ' w' : '') +
      (s === sel ? ' sel' : '') +
      (lm && (s === lm.from || s === lm.to) ? ' last' : '') +
      ($('hints').checked && can.includes(s) ? ' can' : '');
    const sh = $('shape').value;
    if (p) {
      const t =
        sh === 'letters'
          ? p.type.toUpperCase()
          : sh === 'outline'
            ? { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕', k: '♔' }[p.type] + '\uFE0E'
            : ICON[p.type];
      e.innerHTML = sh === 'coins' ? '<span><i>' + t + '</i></span>' : '<span>' + t + '</span>';
      if (sh === 'lichess' || sh === 'merida')
        e.innerHTML =
          '<img alt="" draggable="false" src="' +
          (sh === 'merida' ? MERIDA : SVG)[p.color + p.type] +
          '">';
      e.classList.add(sh);
    }
    e.setAttribute('aria-label', s + (p ? ' ' + p.color + ' ' + p.type : ''));
    e.dataset.s = s;
    if (i % 8 === 0) e.dataset.rank = 8 - r;
    if (i > 55) e.dataset.file = 'abcdefgh'[f];
    e.onclick = () => click(s);
    b.appendChild(e);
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
  h.forEach((m, i) => {
    if (i % 2 === 0) {
      const n = document.createElement('span');
      n.textContent = i / 2 + 1 + '.';
      list.appendChild(n);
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
  $('taken').textContent = 'You took: ' + lost(me === 'w' ? 'b' : 'w') + '\nBot took: ' + lost(me);
  if (h.length > heard) sound(h[h.length - 1].includes('x'));
  heard = h.length;
  if (typeof arrows !== 'undefined') paint();
  showClock();
  if (net) $('status').textContent = $('status').textContent.replace('Bot', 'Friend');
}
// A square was tapped: select a piece or make a move.
function click(s) {
  if (!playing && game.get(s)?.color === 'w') start('w');
  if (!playing || over || view !== null || game.turn() !== me || game.game_over()) return;
  tick();
  if (over) return;
  const p = game.get(s);
  if (p && p.color === me) {
    sel = s;
    return draw();
  }
  if (!sel) return;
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
  } else draw();
}
// score from the side to move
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
// Captures are searched first, which lets the search skip more branches.
const gain = (m) => (m.captured ? 10 * VAL[m.captured] - VAL[m.piece] + 10000 : 0);
// Looks d moves ahead (alpha-beta search).
function search(d, a, b) {
  if (!d) return game.in_check() && game.in_checkmate() ? -100000 : score();
  const ms = game.fast_moves();
  if (!ms.length) return game.in_check() ? -100000 - d : 0;
  ms.sort((x, y) => gain(y) - gain(x));
  for (const m of ms) {
    game.fast_make(m);
    const v = -search(d - 1, -b, -a);
    game.fast_undo();
    if (v >= b) return b;
    if (v > a) a = v;
  }
  return a;
}
// Picks and plays the bot move. Lower ratings add more randomness.
function botTurn() {
  if (net || over || game.game_over()) return;
  timer = setTimeout(() => {
    const elo = +$('level').value,
      depth = elo < 400 ? 1 : elo < 900 ? 2 : 3;
    const randomMove = Math.random() < (600 - elo) / 600;
    let best,
      top = -Infinity;
    for (const m of game.moves()) {
      game.move(m);
      const v = randomMove
        ? Math.random()
        : -search(depth - 1, -Infinity, Infinity) + Math.random() * (10 + (1200 - elo) / 6);
      game.undo();
      if (v > top) {
        top = v;
        best = m;
      }
    }
    tick();
    if (over) return;
    last = game.move(best);
    times[game.history().length - 1] = (Date.now() - moved) / 1000;
    moved = Date.now();
    clock[last.color] += inc * 1000;
    draw();
  }, 250);
}
// --- Starting, undoing and clocks ---
function start(c) {
  clearTimeout(timer);
  game.reset();
  over = view = null;
  flip = false;
  heard = 0;
  stamp = moved = Date.now();
  times = [];
  clearInterval(replay);
  clock.w = clock.b = $('time').value * 60000;
  me = c;
  playing = true;
  sel = last = null;
  $('menu').style.display = 'none';
  $('game').hidden = false;
  draw();
  if (c === 'b') botTurn();
}
// show the chosen bot strength
$('level').oninput = () => {
  $('elo').textContent = $('level').value;
};
$('asW').onclick = () => start('w');
$('asB').onclick = () => start('b');
$('undo').onclick = () => {
  if (over || game.turn() !== me || game.history().length < 2) return;
  game.undo();
  game.undo();
  sel = last = view = null;
  heard = game.history().length;
  draw();
};
$('back').onclick = () => {
  clearTimeout(timer);
  playing = false;
  over = view = null;
  flip = false;
  heard = 0;
  game.reset();
  me = 'w';
  sel = last = null;
  $('menu').style.display = 'grid';
  $('game').hidden = true;
  draw();
};
draw();
// Writes the remaining time as text.
function showClock() {
  const two = (n) => String(n).padStart(2, '0');
  const f = (t) => {
    const x = Math.floor(t / 1000),
      h = Math.floor(x / 3600),
      m = Math.floor(x / 60) % 60;
    return (h ? h + ':' + two(m) : m) + ':' + two(x % 60);
  };
  $('clock').textContent = +$('time').value
    ? 'You ' + f(clock[me]) + (net ? ' | Friend ' : ' | Bot ') + f(clock[me === 'w' ? 'b' : 'w'])
    : '';
}
function finish(text) {
  over = text;
  sel = null;
  clearTimeout(timer);
  draw();
}
// Counts the clock down and ends the game on time out.
function tick() {
  const now = Date.now(),
    gone = now - stamp;
  stamp = now;
  if (!playing || over || game.game_over() || !+$('time').value || !game.history().length) return;
  const c = game.turn();
  clock[c] = Math.max(0, clock[c] - gone);
  if (net && !clock[c]) {
    if (c !== me) return showClock();
    conn.send({ t: 'flag' });
  }
  if (!clock[c]) finish(c === me ? 'Time out. Bot wins.' : 'Bot ran out of time. You win!');
  else showClock();
}
setInterval(tick, 200);
// Jumps to move number n when looking back through a game.
function go(n) {
  const len = game.history().length;
  n = Math.max(0, Math.min(len, n));
  view = n === len ? null : n;
  sel = null;
  draw();
}
$('first').onclick = () => go(0);
$('prev').onclick = () => go((view ?? game.history().length) - 1);
$('next').onclick = () => go((view ?? game.history().length) + 1);
$('end').onclick = () => go(game.history().length);
document.onkeydown = (e) => {
  if (!playing || e.target.matches('input,select')) return;
  const k = { ArrowLeft: 'prev', ArrowRight: 'next', ArrowUp: 'first', ArrowDown: 'end' }[e.key];
  if (k) {
    e.preventDefault();
    $(k).onclick();
  }
};
$('flip').onclick = () => {
  flip = !flip;
  draw();
};
$('resign').onclick = () => {
  if (!over && !game.game_over()) finish('You resigned. Bot wins.');
};
$('offer').onclick = () => {
  if (over || game.game_over() || game.turn() !== me) return;
  if (game.history().length >= 20 && -score() <= 50) finish('Draw agreed');
  else $('status').textContent = 'Bot declined the draw. Your move.';
};
$('rematch').onclick = () => start(me === 'w' ? 'b' : 'w');
$('pgn').onclick = () => {
  navigator.clipboard
    ?.writeText(game.pgn())
    .then(() => ($('pgn').textContent = 'Copied'))
    .catch(() => {});
  setTimeout(() => ($('pgn').textContent = 'Share'), 1500);
};
// --- Dragging pieces ---
let ghost = null,
  sx = 0,
  sy = 0;
const squareAt = (e) => document.elementFromPoint(e.clientX, e.clientY)?.closest('.sq')?.dataset.s;
function drop() {
  ghost?.remove();
  ghost = null;
  document.querySelector('.lift')?.classList.remove('lift');
  from = null;
}
$('board').onpointerdown = (e) => {
  if (e.button) return;
  if (arrows.length) {
    arrows = [];
    paint();
  }
  const q = e.target.closest('.sq')?.dataset.s,
    p = q && game.get(q);
  if (!p || over || view !== null || p.color !== (playing ? me : 'w')) return;
  from = q;
  sx = e.clientX;
  sy = e.clientY;
};
document.onpointermove = (e) => {
  if (!from) return;
  if (!ghost) {
    if (Math.hypot(e.clientX - sx, e.clientY - sy) < 5) return;
    sel = null;
    click(from);
    const el = $('board').querySelector('[data-s=' + from + ']'),
      box = el.getBoundingClientRect();
    ghost = el.cloneNode(true);
    ghost.classList.remove('sel', 'last');
    ghost.classList.add('ghost');
    ghost.style.width = ghost.style.height = box.width + 'px';
    ghost.style.fontSize = getComputedStyle(el).fontSize;
    document.body.appendChild(ghost);
    el.classList.add('lift');
  }
  ghost.style.left = e.clientX + 'px';
  ghost.style.top = e.clientY + 'px';
};
document.onpointerup = (e) => {
  if (!ghost) {
    from = null;
    return;
  }
  const f = from,
    to = squareAt(e);
  drop();
  if (!to || to === f) return;
  if (game.turn() === me && game.moves({ square: f, verbose: true }).some((m) => m.to === to))
    return click(to);
  const bad = $('board').querySelector('[data-s=' + to + ']');
  bad.classList.add('bad');
  setTimeout(() => bad.classList.remove('bad'), 600);
  $('status').textContent = game.turn() === me ? 'Illegal move' : 'Wait for your turn';
};
document.onpointercancel = drop;
// --- Time control buttons ---
[
  ['🚀 Bullet', ['1', '1+1', '2+1']],
  ['⚡ Blitz', ['3', '3+2', '5']],
  ['⏱ Rapid', ['10', '10+5', '15+10']],
  ['☀ Daily', ['1440', '4320', '10080']],
  ['∞ Casual', ['0']],
].forEach(([name, list]) => {
  const h = document.createElement('p'),
    row = document.createElement('div');
  h.textContent = name;
  row.className = 'row';
  list.forEach((v) => {
    const [m, i = 0] = v.split('+').map(Number),
      btn = document.createElement('button');
    btn.className = 'b' + (v === '5' ? ' on' : '');
    btn.textContent = !m
      ? 'No limit'
      : m >= 1440
        ? m / 1440 + (m > 1440 ? ' days' : ' day')
        : i
          ? m + ' + ' + i
          : m + ' min';
    btn.onclick = () => {
      $('time').value = m;
      inc = i;
      document.querySelector('#times .on')?.classList.remove('on');
      btn.classList.add('on');
      $('tc').textContent =
        name.split(' ')[0] + ' ' + btn.textContent + ' (' + name.split(' ')[1] + ') ▾';
      $('times').hidden = true;
      $('tc').setAttribute('aria-expanded', 'false');
    };
    row.appendChild(btn);
  });
  $('times').append(h, row);
});
$('tc').onclick = () => {
  const t = $('times');
  t.hidden = !t.hidden;
  $('tc').setAttribute('aria-expanded', !t.hidden);
};
$('play').onclick = () => {
  clearInterval(replay);
  go(0);
  replay = setInterval(() => {
    if (view === null || !playing) return clearInterval(replay);
    go(view + 1);
  }, 600);
};
// --- Opening names ---
const OPENINGS = {
  e4: "King's Pawn",
  d4: "Queen's Pawn",
  'e4 e5': 'Open Game',
  'e4 c5': 'Sicilian Defense',
  'e4 e6': 'French Defense',
  'e4 c6': 'Caro-Kann Defense',
  'd4 d5 c4': "Queen's Gambit",
  'e4 e5 Nf3 Nc6 Bb5': 'Ruy Lopez',
  'e4 e5 Nf3 Nc6 Bc4': 'Italian Game',
  'e4 e5 Nf3 Nc6 Nc3': 'Three Knights Opening',
  'e4 e5 Nc3 Nc6 Nf3': 'Three Knights Opening',
  'e4 e5 Nf3 Nc6 Nc3 Nf6': 'Four Knights Game',
};
function opening() {
  const h = game.history();
  for (let n = h.length; n > 0; n--) {
    const o = OPENINGS[h.slice(0, n).join(' ')];
    if (o) return o;
  }
  return 'Starting position';
}
$('hint').onclick = () => {
  if (!playing || over || view !== null || game.turn() !== me || game.game_over()) return;
  let best,
    top = -Infinity;
  for (const m of game.moves({ verbose: true })) {
    game.move(m);
    const v = -search(2, -Infinity, Infinity);
    game.undo();
    if (v > top) {
      top = v;
      best = m;
    }
  }
  sel = null;
  draw();
  [best.from, best.to].forEach((q) =>
    $('board')
      .querySelector('[data-s=' + q + ']')
      .classList.add('tip'),
  );
};
$('save').onclick = () => {
  const a = document.createElement('a');
  a.href = 'data:text/plain,' + encodeURIComponent(game.pgn());
  a.download = 'schess.pgn';
  a.click();
};
$('opts').onclick = () => {
  $('gear').onclick();
  scrollTo(0, 0);
};
// --- Playing with a friend (direct browser-to-browser link through PeerJS) ---
var net = false,
  peer = null,
  conn = null,
  offered = false;
function leave() {
  clearTimeout(later);
  retry = null;
  forget();
  waiting();
  if (peer && location.hash.startsWith('#game-'))
    history.replaceState(null, '', location.pathname + location.search);
  net = false;
  offered = false;
  const p = peer;
  peer = conn = null;
  p?.destroy();
  $('link').value = '';
  ['undo', 'hint', 'rematch'].forEach((i) => ($(i).hidden = false));
  $('draw2').hidden = true;
  $('draw2').textContent = '½ Draw';
}
const KEY = 'schess-host';
let retry = null,
  later = 0;
function waiting(title) {
  $('dlg').classList.toggle('wait', !!title);
  $('dt').textContent = title || 'Play with a friend';
}
function saved() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY));
  } catch (e) {
    return null;
  }
}
function forget() {
  try {
    sessionStorage.removeItem(KEY);
  } catch (e) {}
}
function note(text) {
  $('info').textContent = text;
  if (!net && !$('dlg').open) {
    $('setup').hidden = true;
    $('dlg').showModal();
  }
  if (net && !over && !game.game_over()) finish(text);
}
// Handles messages arriving from the friend.
function wire(c) {
  conn = c;
  c.on('data', (d) => {
    if (d.t === 'start') {
      clearTimeout(later);
      retry = null;
      waiting();
      $('dlg').close();
      $('time').value = d.time;
      inc = d.inc;
      begin(d.color);
    }
    if (!net) return;
    if (d.t === 'move' && !over && game.turn() !== me) {
      tick();
      const m = game.move(d);
      if (!m) return;
      clock[m.color] = d.clock;
      last = m;
      view = null;
      times[game.history().length - 1] = (Date.now() - moved) / 1000;
      moved = Date.now();
      offered = false;
      $('draw2').textContent = '½ Draw';
      draw();
    }
    if (d.t === 'flag' && !over) finish('Friend ran out of time. You win!');
    if (d.t === 'resign' && !over) finish('Friend resigned. You win!');
    if (d.t === 'offer') {
      offered = true;
      $('draw2').textContent = 'Accept draw';
      $('status').textContent = 'Friend offers a draw';
    }
    if (d.t === 'accept' && !over) finish('Draw agreed');
  });
  c.on('close', () => {
    if (conn !== c) return;
    if (net) return note('Friend disconnected');
    conn = null;
    retry?.();
  });
  c.on('error', () => {
    if (conn === c && !net) {
      conn = null;
      retry?.();
    }
  });
}
function begin(c) {
  net = true;
  start(c);
  ['undo', 'hint', 'rematch'].forEach((i) => ($(i).hidden = true));
  $('draw2').hidden = false;
}
function open_(onOpen, id, onConn) {
  if (!window.Peer) {
    $('info').textContent = "Couldn't load the connection library. Check your internet and reload.";
    return;
  }
  const mine = (peer = id ? new Peer(id) : new Peer());
  mine.on('open', (i) => {
    if (peer === mine) onOpen(i);
  });
  if (onConn) mine.on('connection', onConn);
  mine.on('disconnected', () =>
    setTimeout(() => {
      if (peer === mine && !mine.destroyed && mine.disconnected) mine.reconnect();
    }, 1000),
  );
  mine.on('error', (e) => {
    if (peer !== mine || net) return;
    if (e.type === 'peer-unavailable' && retry) {
      conn = null;
      return retry("Your friend isn't online yet. Ask them to keep their page open.");
    }
    if (
      [
        'network',
        'server-error',
        'socket-error',
        'socket-closed',
        'unavailable-id',
        'disconnected',
      ].includes(e.type)
    ) {
      $('info').textContent = 'Reconnecting… (' + e.type + ')';
      setTimeout(() => {
        if (peer === mine && mine.destroyed) open_(onOpen, id, onConn);
      }, 3000);
    } else note("Couldn't connect. Try again. (code: " + e.type + ')');
  });
}
// Creates a game link and waits for the friend.
function host(game_) {
  const { id, pick, time } = game_,
    [m, i = 0] = time.split('+').map(Number);
  try {
    sessionStorage.setItem(KEY, JSON.stringify(game_));
  } catch (e) {}
  waiting('Waiting for your friend');
  $('setup').hidden = true;
  $('share').hidden = true;
  $('info').textContent = 'Creating link…';
  if (!$('dlg').open) $('dlg').showModal();
  open_(
    () => {
      $('link').value = location.href.split('#')[0] + '#game-' + id;
      $('share').hidden = false;
      $('copy').textContent = 'Copy link';
      $('info').textContent =
        'Send this link to your friend and keep this page open. The game starts when they join.';
    },
    id,
    (c) => {
      if (net || conn?.open) return c.close();
      wire(c);
      c.on('open', () => {
        if (net || conn !== c) return c.close();
        const mine = pick === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : pick;
        $('time').value = m;
        inc = i;
        c.send({ t: 'start', color: mine === 'w' ? 'b' : 'w', time: m, inc: i });
        forget();
        waiting();
        $('dlg').close();
        begin(mine);
      });
    },
  );
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && peer && !peer.destroyed && peer.disconnected) peer.reconnect();
});
let pick = 'r';
$('create').onclick = () => {
  leave();
  $('setup').hidden = false;
  $('share').hidden = true;
  $('info').textContent = '';
  $('dlg').showModal();
};
document.querySelectorAll('#colorpick button').forEach(
  (x) =>
    (x.onclick = () => {
      document.querySelector('#colorpick .on').classList.remove('on');
      x.classList.add('on');
      pick = x.dataset.c;
    }),
);
$('shut').onclick = () => {
  $('dlg').close();
  leave();
};
$('dlg').oncancel = (e) => {
  if ($('dlg').classList.contains('wait')) e.preventDefault();
  else leave();
};
$('copy').onclick = () => {
  $('link').select();
  (navigator.clipboard?.writeText($('link').value) || Promise.reject())
    .then(() => ($('copy').textContent = 'Copied'))
    .catch(() => ($('copy').textContent = 'Press Ctrl+C'));
};
$('done').onclick = () => {
  if (location.protocol === 'file:') {
    $('info').textContent = 'Open your github.io site to make a link.';
    return;
  }
  host({
    id: 'schess-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    pick,
    time: $('ftime').value,
  });
};
const toMenu = $('back').onclick;
$('back').onclick = () => {
  leave();
  toMenu();
};
['asW', 'asB'].forEach((i) => {
  const f = $(i).onclick;
  $(i).onclick = () => {
    leave();
    f();
  };
});
const botResign = $('resign').onclick;
$('resign').onclick = () => {
  if (!net) return botResign();
  if (!over && !game.game_over()) {
    conn.send({ t: 'resign' });
    finish('You resigned. Friend wins.');
  }
};
$('draw2').onclick = () => {
  if (over || game.game_over()) return;
  if (offered) {
    conn.send({ t: 'accept' });
    finish('Draw agreed');
  } else {
    conn.send({ t: 'offer' });
    $('status').textContent = 'Draw offered';
  }
};
// Joins a game from a link, or restores your own waiting room.
function join() {
  const id = location.hash.match(/^#game-(.+)$/)?.[1],
    own = saved();
  if (own && (!id || id === own.id)) {
    if (!peer) host(own);
    return;
  }
  if (!id) return;
  if (peer && peer.id === id) {
    $('info').textContent = 'This is your own link. Send it to your friend.';
    return;
  }
  leave();
  waiting('Joining your friend');
  $('setup').hidden = true;
  $('share').hidden = true;
  $('info').textContent = 'Connecting…';
  if (!$('dlg').open) $('dlg').showModal();
  const attempt = () => {
    if (net || conn || !peer || peer.destroyed || !peer.open) return;
    const c = peer.connect(id, { reliable: true });
    wire(c);
    later = setTimeout(() => {
      if (conn === c && !net) {
        conn = null;
        c.close();
        retry("Still can't reach your friend. If this goes on, try mobile data or another Wi-Fi.");
      }
    }, 15000);
  };
  retry = (text) => {
    clearTimeout(later);
    if (text) $('info').textContent = text;
    later = setTimeout(attempt, 3000);
  };
  open_(attempt);
}
// --- Right-click arrows and marks ---
var arrows = [],
  aFrom = null;
function paint() {
  const b = $('board');
  b.querySelector('svg')?.remove();
  b.querySelectorAll('.mark').forEach((x) => x.classList.remove('mark'));
  const white = (me === 'w') !== flip,
    at = (q) => {
      const f = q.charCodeAt(0) - 97,
        k = 8 - q[1];
      return white ? [f + 0.5, k + 0.5] : [7.5 - f, 7.5 - k];
    };
  let out = '';
  for (const [f, t, c] of arrows) {
    const [x, y] = at(f),
      [u, v] = at(t);
    if (f === t) {
      b.querySelector('[data-s=' + f + ']').classList.add('mark');
      continue;
    }
    const dx = Math.abs(u - x),
      dy = Math.abs(v - y),
      knight = dx * dy === 2;
    const bend = knight ? (dx === 2 ? [u, y] : [x, v]) : [x, y];
    const len = Math.hypot(u - bend[0], v - bend[1]),
      ux = (u - bend[0]) / len,
      uy = (v - bend[1]) / len,
      hx = u - ux * 0.45,
      hy = v - uy * 0.45;
    out += `<g opacity=".65"><polyline points="${x},${y} ${knight ? bend : ''} ${hx},${hy}" fill="none" stroke="${c}" stroke-width=".18"/><polygon points="${u},${v} ${hx - uy * 0.27},${hy + ux * 0.27} ${hx + uy * 0.27},${hy - ux * 0.27}" fill="${c}"/></g>`;
  }
  b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 8 8" aria-hidden="true">' + out + '</svg>');
}
$('board').addEventListener('contextmenu', (e) => e.preventDefault());
$('board').addEventListener('pointerdown', (e) => {
  if (e.button === 2) aFrom = e.target.closest('.sq')?.dataset.s;
});
document.addEventListener('pointerup', (e) => {
  if (e.button !== 2 || !aFrom) return;
  const to = squareAt(e),
    f = aFrom;
  aFrom = null;
  if (!to) return;
  const c = e.shiftKey ? '#d63b3b' : e.altKey ? '#2f80ed' : '#ffaa00';
  const n = arrows.findIndex((a) => a[0] === f && a[1] === to);
  if (n < 0) arrows.push([f, to, c]);
  else arrows.splice(n, 1);
  paint();
});
// --- Settings, saved in this browser ---
const IDS = ['pieces', 'size', 'colors', 'hi', 'theme', 'hints', 'shape', 'sound'];
function apply() {
  const root = document.documentElement,
    set = (k, v) => root.style.setProperty(k, v);
  const [w, b] = $('pieces').value.split(','),
    [l, d] = $('colors').value.split(',');
  set('--pw', w);
  set('--pb', b);
  set('--light', l);
  set('--dark', d);
  set('--hi', $('hi').value);
  set('--ps', $('size').value);
  if ($('theme').value) root.dataset.theme = $('theme').value;
  else delete root.dataset.theme;
  try {
    localStorage.setItem(
      'schess2',
      JSON.stringify(IDS.map((i) => (i === 'hints' ? $(i).checked : $(i).value))),
    );
  } catch (e) {}
  draw();
}
try {
  const v = JSON.parse(localStorage.getItem('schess2'));
  if (v)
    IDS.forEach(
      (i, n) => v[n] !== undefined && (i === 'hints' ? ($(i).checked = v[n]) : ($(i).value = v[n])),
    );
  if (!$('shape').value) $('shape').value = 'lichess';
} catch (e) {}
try {
  if (!localStorage.getItem('schess-wood')) {
    $('sound').value = 'wood';
    localStorage.setItem('schess-wood', '1');
  }
} catch (e) {}
IDS.forEach((i) => ($(i).oninput = apply));
apply();
$('hear').onclick = () => sound(false);
$('hearx').onclick = () => sound(true);
join();
window.onhashchange = join;
$('gear').onclick = () => {
  const s = $('settings');
  s.hidden = !s.hidden;
  $('gear').setAttribute('aria-expanded', !s.hidden);
};
