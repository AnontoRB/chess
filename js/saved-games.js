// ======================================================================
// 8. SAVED GAMES AND OFFLINE SUPPORT
// ======================================================================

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
    window.names = g.names || null;
    if (g.fen) game.load(g.fen);
    g.moves.forEach((m) => game.move(m));
    me = g.me;
    playing = true;
    over = g.result;
    times = g.times.slice();
    heard = g.moves.length;
    draw();
    $('rvgo').click();
  }
  // Import a game: a PGN file, or moves pasted as text.
  const imp = document.createElement('div');
  imp.id = 'import';
  imp.innerHTML =
    '<div class="drop"><textarea rows="5" aria-label="Moves or PGN" placeholder="Drop a PGN file here, or paste the moves, for example: 1. e4 e5 2. Nf3 Nc6"></textarea></div>' +
    '<input type="file" accept=".pgn,.txt,text/plain" hidden><button type="button" class="b">Choose file</button>' +
    '<button type="button" class="b main">Analyse</button><p role="alert"></p>';
  const drop = imp.querySelector('.drop'),
    text = imp.querySelector('textarea'),
    picker = imp.querySelector('input'),
    [choose, go_] = imp.querySelectorAll('button'),
    problem = imp.querySelector('p');
  // Reads the first game in the text. Returns its moves, or an error message.
  function readGame(source) {
    const tags = {};
    let body = source
      .replace(/^\uFEFF/, '')
      .replace(/^\s*\[(\w+)\s+"(.*)"\]\s*$/gm, (all, name, value) => {
        if (!(name in tags)) tags[name] = value;
        return ' ';
      })
      .replace(/\{[^}]*\}|;[^\n]*/g, ' ');
    // drop side lines, which can sit inside one another
    for (let last = null; last !== body; ) {
      last = body;
      body = body.replace(/\([^()]*\)/g, ' ');
    }
    const chess = new Chess();
    if (tags.FEN) {
      const kings = tags.FEN.split(' ')[0];
      if (!/K/.test(kings) || !/k/.test(kings) || !chess.load(tags.FEN))
        return { error: 'The set-up position (FEN) in this file is not valid.' };
    }
    for (let word of body.replace(/\$\d+/g, ' ').replace(/\d+\s*\.+/g, ' ').split(/\s+/)) {
      if (/^(1-0|0-1|1\/2-1\/2|\*)$/.test(word)) break;
      word = word.replace(/[!?]+$/, '').replace(/^0-0-0/, 'O-O-O').replace(/^0-0/, 'O-O');
      if (!word) continue;
      if (!chess.move(word, { sloppy: true }))
        return { error: `Could not read move ${Math.floor(chess.history().length / 2) + 1}: "${word.slice(0, 20)}"` };
    }
    if (!chess.history().length) return { error: 'No moves found.' };
    const result = { '1-0': 'White won', '0-1': 'Black won', '1/2-1/2': 'Draw' }[tags.Result];
    const names = { w: (tags.White || 'White').slice(0, 30), b: (tags.Black || 'Black').slice(0, 30) };
    return { moves: chess.history(), fen: tags.FEN, result: result || 'Imported game', names };
  }
  function analyseText() {
    const g = readGame(text.value);
    problem.textContent = g.error || '';
    if (g.error) return;
    open({ ...g, me: 'w', times: [] });
  }
  async function load(file) {
    if (!file) return;
    if (file.size > 1e6) return (problem.textContent = 'That file is too big (1 MB at most).');
    try {
      text.value = await file.text();
    } catch (e) {
      return (problem.textContent = 'Could not open that file.');
    }
    analyseText();
  }
  go_.onclick = analyseText;
  choose.onclick = () => picker.click();
  picker.onchange = () => {
    load(picker.files[0]);
    picker.value = '';
  };
  drop.ondragover = (e) => {
    e.preventDefault();
    drop.classList.add('over');
  };
  drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = (e) => {
    e.preventDefault();
    drop.classList.remove('over');
    if (e.dataTransfer.files.length) load(e.dataTransfer.files[0]);
    else text.value = e.dataTransfer.getData('text');
  };
  // Shows the list of saved games.
  function list() {
    if (window.puzzle) $('puz').querySelectorAll('button')[3].click();
    $('back').onclick();
    hist.hidden = false;
    document.body.classList.add('list');
    const all = read();
    hist.innerHTML =
      '<h2>Your games</h2>' +
      (all.length ? '' : '<p>No games yet. Finish a game and it will show up here.</p>');
    hist.querySelector('h2').before(imp);
    problem.textContent = '';
    all.forEach((g) => {
      const b = document.createElement('button');
      b.className = 'b';
      const [word, kind] = /You win|You won|Friend resigned/.test(g.result)
        ? ['Win', 'win']
        : /Draw/i.test(g.result)
          ? ['Draw', '']
          : /You (lost|resigned)|wins/.test(g.result)
            ? ['Lose', 'lose']
            : ['Unfinished', ''];
      // games saved before this change have no ratings
      b.innerHTML =
        `<span><em></em> <b class="${kind}">${word}</b></span>` +
        `<small></small>`;
      // a friend's own name is shown, if they gave one
      b.querySelector('em').textContent =
        g.opp !== 'Friend' ? '(Bot)' : g.oppName && g.oppName !== 'Friend' ? g.oppName + ' (Friend)' : '(Friend)';
      b.querySelector('small').textContent =
        `${g.myName || myName() || 'You'} ${+g.myElo || '—'} · ` +
        `${g.oppName || g.opp} ${+g.oppElo || '—'}`;
      b.onclick = () => open(g);
      hist.append(b);
    });
    mark(); // highlight Game Review in the side menu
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
              myName: myName(),
              oppName: rivalName(),
              me,
              result,
              myElo: window.startElo?.me,
              oppElo: net ? friendRating : window.startElo?.bot,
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
