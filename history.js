// Saves your games for Game Review and registers offline support.

(() => {
  const KEY = 'schess-games';
  // Saved games live in this browser.
  const read = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch (e) {
      return [];
    }
  };
  const side = $('side');
  side.querySelector('[data-a=set]').remove();
  const nav = document.createElement('button');
  nav.dataset.a = 'review';
  nav.textContent = '★ Game Review';
  side.append(nav);
  const hist = document.createElement('section');
  hist.id = 'hist';
  hist.hidden = true;
  document.querySelector('aside').append(hist);
  let saved = false,
    oldTime = null,
    gameId = Date.now();
  function close() {
    if (oldTime !== null) {
      $('time').value = oldTime;
      oldTime = null;
    }
    window.viewing = false;
    hist.hidden = true;
    document.body.classList.remove('list');
  }
  // Replays a saved game and reviews it.
  function open(g) {
    $('back').onclick();
    oldTime = $('time').value;
    $('time').value = 0;
    window.viewing = true;
    g.moves.forEach((m) => game.move(m));
    me = g.me;
    playing = true;
    over = g.result;
    times = g.times.slice();
    heard = g.moves.length;
    draw();
    $('rvgo').click();
  }
  // Shows the list of saved games.
  function list() {
    if (window.puzzle) $('puz').querySelectorAll('button')[1].click();
    $('back').onclick();
    hist.hidden = false;
    document.body.classList.add('list');
    const all = read();
    hist.innerHTML =
      '<h2>Your games</h2>' +
      (all.length ? '' : '<p>No games yet. Finish a game and it will show up here.</p>');
    all.forEach((g) => {
      const b = document.createElement('button');
      b.className = 'b';
      b.textContent =
        g.date +
        ' · vs ' +
        g.opp +
        ' (' +
        (g.me === 'w' ? 'White' : 'Black') +
        ') · ' +
        Math.ceil(g.moves.length / 2) +
        ' moves — ' +
        g.result;
      b.onclick = () => open(g);
      hist.append(b);
    });
  }
  function record(result) {
    saved = true;
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify(
          [
            {
              id: gameId,
              date: new Date().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }),
              opp: net ? 'Friend' : 'Bot',
              me,
              result,
              moves: game.history(),
              times,
            },
            ...read().filter((g) => g.id !== gameId),
          ].slice(0, 50),
        ),
      );
    } catch (e) {}
  }
  // a game left midway is kept as well
  function keep() {
    if (playing && !saved && !window.puzzle && !window.viewing && game.history().length > 1)
      record('Unfinished');
  }
  addEventListener('pagehide', () => {
    keep();
    if (!over && !game.game_over()) saved = false;
  });
  const lv = leave;
  leave = function () {
    keep();
    lv();
  };
  const back = $('back').onclick;
  $('back').onclick = () => {
    keep();
    close();
    back();
    mark();
  };
  $('rematch').addEventListener('click', keep, true);
  const st = start;
  start = function (c) {
    keep();
    close();
    saved = false;
    gameId = Date.now();
    st(c);
  };
  function mark() {
    if (window.viewing || !hist.hidden)
      [...side.children].forEach((b) => b.classList.toggle('on', b === nav));
  }
  side.addEventListener(
    'click',
    (e) => {
      const a = e.target.dataset.a;
      if (a === 'review') list();
      else if (a && (window.viewing || !hist.hidden)) {
        const p = a === 'puzzle';
        $('back').onclick();
        if (p) side.querySelector('[data-a=puzzle]').click();
      }
    },
    true,
  );
  const base = draw;
  draw = function () {
    base();
    mark();
    if (
      !playing ||
      window.puzzle ||
      window.viewing ||
      saved ||
      !(over || game.game_over()) ||
      !game.history().length
    )
      return;
    record(
      over ||
        (game.in_checkmate()
          ? game.turn() === me
            ? 'You lost by checkmate'
            : 'You won by checkmate'
          : 'Draw'),
    );
  };
})();

// keep a copy of the site for offline use
if ('serviceWorker' in navigator && location.protocol.startsWith('http'))
  navigator.serviceWorker.register('sw.js').catch(() => {});
