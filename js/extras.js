// --- Premove, forced think and the red square for check ---
(() => {
  const opt = (id, fallback) => {
    const el = $(id);
    try {
      el.value = localStorage.getItem('schess-' + id) ?? fallback;
    } catch (e) {}
    el.onchange = () => {
      try {
        localStorage.setItem('schess-' + id, el.value);
      } catch (e) {}
      queue = [];
      until = 0;
      draw();
    };
    return el;
  };
  let queue = [],
    until = 0,
    seen = 0,
    ticker = null;
  const premove = opt('premove', '1'),
    think = opt('think', '0');
  const live = () => playing && !over && !game.game_over() && !window.puzzle && !window.viewing;
  const waiting = () => Date.now() < until;
  // what stands on a square once the queued premoves have been played
  const after = (s) => {
    const moved = {};
    for (const { from, to } of queue) {
      moved[to] = from in moved ? moved[from] : game.get(from);
      moved[from] = null;
    }
    return s in moved ? moved[s] : game.get(s);
  };
  // Could this piece ever move there? Used to premove onto your own piece (a recapture).
  const reaches = (p, from, to) => {
    const x = to.charCodeAt(0) - from.charCodeAt(0),
      y = (+to[1] - +from[1]) * (p.color === 'w' ? 1 : -1),
      dx = Math.abs(x),
      dy = Math.abs(y);
    return {
      p: dx === 1 && y === 1,
      n: dx * dy === 2,
      b: dx === dy,
      r: !dx || !dy,
      q: !dx || !dy || dx === dy,
      k: dx <= 1 && dy <= 1,
    }[p.type];
  };
  const normalClick = click;
  click = function (s) {
    if (!live() || view !== null || lost || (game.turn() === me && !waiting()))
      return normalClick(s);
    if (premove.value === '0') return waiting() ? undefined : normalClick(s);
    if (s === sel) sel = null;
    else if (after(s)?.color === me && !(sel && reaches(after(sel), sel, s))) sel = s;
    else if (sel) {
      const m = { from: sel, to: s };
      queue = premove.value === '1' ? [m] : [...queue, m];
      sel = null;
    } else queue = [];
    draw();
  };
  function play() {
    if (!queue.length || !live() || view !== null || game.turn() !== me || waiting()) return;
    const m = queue.shift();
    if (!game.moves({ square: m.from, verbose: true }).some((x) => x.to === m.to)) {
      queue = [];
      return draw();
    }
    sel = m.from;
    normalClick(m.to);
  }
  const normalDraw = draw;
  draw = function () {
    const n = game.history().length;
    if (!live()) {
      queue = [];
      until = 0;
    } else if (n < seen) {
      queue = [];
      until = 0;
    } else if (n > seen && game.turn() === me && think.value !== '0') {
      // no forced wait when your clock is nearly out
      const short = +$('time').value && clock[me] < 30000;
      until = short ? 0 : Date.now() + 15000;
    }
    seen = n;
    normalDraw();
    const square = (s) => $('board').querySelector(`[data-s="${s}"]`);
    for (const m of queue) for (const s of [m.from, m.to]) square(s)?.classList.add('pre');
    if (view === null && game.in_check())
      for (const s of game.SQUARES) {
        const p = game.get(s);
        if (p?.type === 'k' && p.color === game.turn()) square(s)?.classList.add('chk');
      }
    if (waiting()) {
      $('status').textContent = 'Think: ' + Math.ceil((until - Date.now()) / 1000) + 's';
      ticker ??= setTimeout(() => {
        ticker = null;
        draw();
      }, 500);
    } else if (queue.length) setTimeout(play, 60);
  };
  draw();
})();

// Game moves with the header tags that other chess sites ask for when importing.
function fullPgn() {
  const other = me === 'w' ? 'b' : 'w',
    text = String(over || '');
  const winner = game.in_checkmate()
    ? game.turn() === 'w' ? 'b' : 'w'
    : /you (win|won)|left/i.test(text) ? me
    : /wins|you (lose|lost|resigned|ran out)/i.test(text) ? other
    : null;
  const result = winner
    ? winner === 'w' ? '1-0' : '0-1'
    : game.in_draw() || game.in_stalemate() || /draw/i.test(text) ? '1/2-1/2' : '*';
  const mine = myName() || 'You',
    theirs = rivalName(),
    clean = (s) => s.replace(/["\\\]\[]/g, '');
  const tags = {
    Event: net ? 'Friendly game' : 'Game against bot',
    Site: 'Schess',
    Date: ((d) =>
      [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('.'))(new Date()),
    Round: '-',
    White: clean(me === 'w' ? mine : theirs),
    Black: clean(me === 'w' ? theirs : mine),
    Result: result,
  };
  // keep the extra tags a game may already have, such as its starting position
  const moves = game.pgn().replace(/^(\[.*\]\s*)+/, '').replace(/\s*(1-0|0-1|1\/2-1\/2|\*)\s*$/, '');
  const setup = (game.pgn().match(/^\[(SetUp|FEN) .*\]$/gm) || []).join('\n');
  return (
    Object.entries(tags).map(([k, v]) => `[${k} "${v}"]`).join('\n') +
    (setup ? '\n' + setup : '') +
    '\n\n' + moves + ' ' + result + '\n'
  );
}

// --- Flag fall without mating material is a draw, and Resign asks first ---
// True if this colour cannot be expected to mate: a lone king, one bishop or
// knight, or two knights against a lone king.
function cannotMate(colour) {
  const all = game.board().flat().filter(Boolean),
    mine = all.filter((p) => p.color === colour && p.type !== 'k').map((p) => p.type).join(''),
    theirsBare = all.filter((p) => p.color !== colour).length === 1;
  return mine === '' || mine === 'b' || mine === 'n' || (mine === 'nn' && theirsBare);
}
const plainFinish = finish;
finish = function (text) {
  const iFlagged = text.startsWith('Time out'),
    rivalFlagged = /ran out of time/.test(text);
  const winner = iFlagged ? (me === 'w' ? 'b' : 'w') : me;
  if ((iFlagged || rivalFlagged) && cannotMate(winner))
    text = 'Draw: time ran out, but there are not enough pieces to mate.';
  plainFinish(text);
};
const resignNow = $('resign').onclick;
$('resign').onclick = () => {
  if (over || game.game_over()) return;
  if (confirm('Are you sure you want to resign?')) resignNow();
};
