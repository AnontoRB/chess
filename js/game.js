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
  chesscom('game-start');
  if (c === 'b') botTurn();
}
// show the chosen bot strength
$('level').oninput = () => {
  $('elo').textContent = $('level').value + ' · ' + botName();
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
  chesscom('game-end');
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
  if (lost) return; // clocks are paused while reconnecting
  if (!playing || over || game.game_over() || !+$('time').value || !game.history().length) return;
  const c = game.turn();
  const had = clock[c];
  clock[c] = Math.max(0, clock[c] - gone);
  if (c === me && had > 10000 && clock[c] <= 10000) chesscom('tenseconds');
  if (net && !clock[c]) {
    if (c !== me) return showClock();
    conn.send((ending = { t: 'flag' }));
  }
  if (!clock[c]) finish(
      c === me
        ? `Time out. ${net ? 'Friend' : 'Bot'} wins.`
        : `${net ? 'Friend' : 'Bot'} ran out of time. You win!`,
    );
  else showClock();
}
// Jumps to move number n when looking back through a game.
function go(n) {
  const len = game.history().length;
  n = Math.max(0, Math.min(len, n));
  if (n && n !== (view ?? len)) moveSound(game.history()[n - 1], (n % 2 ? 'w' : 'b') === me);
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
$('rematch').onclick = () => {
  if (!net) return start(me === 'w' ? 'b' : 'w');
  if (running() || asked || friendGone || !conn?.open) return;
  asked = true;
  conn.send({ t: 'rematch', rating: myRating() });
  rematch();
};
$('vsbot').onclick = () => {
  if (conn?.open) conn.send({ t: 'bye' });
  const colour = me;
  // a short pause lets the goodbye reach the friend before the link closes
  setTimeout(() => $(colour === 'w' ? 'asW' : 'asB').onclick(), 150);
};
$('pgn').onclick = () => {
  navigator.clipboard
    ?.writeText(fullPgn())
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
  fx('illegal');
  setTimeout(() => bad.classList.remove('bad'), 600);
  $('status').textContent = game.turn() === me ? 'Illegal move' : 'Wait for your turn';
};
document.onpointercancel = drop;
// --- Time control buttons ---
[
  ['🚀 Bullet', ['1', '1+1', '2+1']],
  ['⚡ Blitz', ['3', '3+2', '5']],
  ['⏱ Rapid', ['10', '10+5', '15+10']],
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
    btn.textContent = !m ? 'No limit' : i ? m + ' + ' + i : m + ' min';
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
// the short code a position is filed under in book.js
function bookKey(fen) {
  let h = 2166136261;
  for (const c of fen.split(' ').slice(0, 3).join(' ')) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(36);
}
const bookName = (fen) => BOOK_NAMES[bookKey(fen)];
// The name of the latest position in this game that book.js knows.
function opening() {
  const h = game.history(),
    line = h.join(' ');
  if (line !== openingFor) {
    const replay = startPos();
    openingFor = line;
    openingName = 'Starting position';
    for (const m of h) {
      if (!replay.move(m)) break;
      openingName = bookName(replay.fen()) || openingName;
    }
  }
  return openingName;
}
$('hint').onclick = () => {
  if (!playing || over || view !== null || game.turn() !== me || game.game_over()) return;
  const fen = game.fen();
  think(fen, 20, 14).then((best) => {
    if (!best) return;
    if (!playing || over || view !== null || game.fen() !== fen) return;
    sel = null;
    draw();
    [best.from, best.to].forEach((q) =>
      $('board')
        .querySelector('[data-s=' + q + ']')
        .classList.add('tip'),
    );
  });
};
$('save').onclick = () => {
  const a = document.createElement('a');
  a.href = 'data:text/plain,' + encodeURIComponent(fullPgn());
  a.download = 'schess.pgn';
  a.click();
};
$('opts').onclick = () => {
  $('gear').onclick();
  scrollTo(0, 0);
};
