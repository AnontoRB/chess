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
    '<section id="puz" hidden><h2></h2><p aria-live="polite"></p><button class="b main">Next puzzle</button><button class="b">Exit puzzles</button></section>',
  );
  document.querySelector('aside').prepend(tabs, puz);
  document.querySelector('aside').append(info);
  let tab = 'game';
  // --- Puzzles: each is a mate in one ---
  const FEN = [
    '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2',
    '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1',
    '7k/8/5K2/8/8/8/8/6Q1 w - - 0 1',
    'k7/8/1K6/8/8/8/8/7R w - - 0 1',
  ];
  window.PUZZLES = FEN;
  let n = 0,
    oldTime = 5;
  // Puts puzzle i on the board.
  function load(i) {
    if (!window.puzzle) oldTime = $('time').value;
    leave();
    clearTimeout(timer);
    window.puzzle = true;
    n = i % FEN.length;
    game.load(FEN[n]);
    me = game.turn();
    playing = true;
    over = view = sel = last = null;
    flip = false;
    heard = 0;
    times = [];
    $('time').value = 0;
    arrows = [];
    puz.querySelector('h2').textContent = 'Puzzle ' + (n + 1) + ' of ' + FEN.length;
    puz.querySelector('p').textContent =
      (me === 'w' ? 'White' : 'Black') + ' to move. Checkmate in one.';
    draw();
  }
  function exit() {
    window.puzzle = false;
    $('time').value = oldTime;
    $('back').onclick();
  }
  const [nx, ex] = puz.querySelectorAll('button');
  nx.onclick = () => load(n + 1);
  ex.onclick = exit;
  side.onclick = (e) => {
    const a = e.target.dataset.a;
    if (a === 'puzzle') load(n);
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
    if (p && game.history().length === 1)
      setTimeout(() => {
        if (!window.puzzle || game.history().length !== 1) return;
        clearTimeout(timer);
        const msg = puz.querySelector('p');
        if (game.in_checkmate()) msg.textContent = '✅ Solved!';
        else {
          game.undo();
          heard = 0;
          last = null;
          draw();
          msg.textContent = '❌ Not checkmate. Try again.';
        }
      }, 0);
  };
  // --- Themes ---
  // original vector scenes, one per theme
  const svg = (body, defs = '') =>
    '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
    defs +
    '</defs>' +
    body +
    '</svg>';
  const grad = (id, ...c) =>
    '<linearGradient id="' +
    id +
    '" x1="0" y1="0" x2="0" y2="1">' +
    c.map((x, i) => '<stop offset="' + i / (c.length - 1) + '" stop-color="' + x + '"/>').join('') +
    '</linearGradient>';
  let seed = 7;
  const rnd = (a, b) => a + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (b - a);
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const sky = (id) => '<rect width="1600" height="900" fill="url(#' + id + ')"/>';
  const hill = (d, c) => '<path d="' + d + 'V900H0Z" fill="' + c + '"/>';
  const pines = (y, h, c, n) =>
    many(n, (i) => {
      const x = (i * 1600) / n + rnd(-25, 25),
        s = h * rnd(0.6, 1.2),
        w = s * 0.22;
      return (
        '<path fill="' +
        c +
        '" d="M' +
        x +
        ' ' +
        (y - s) +
        'l' +
        w * 0.6 +
        ' ' +
        s * 0.35 +
        'h' +
        -w * 0.25 +
        'l' +
        w * 0.7 +
        ' ' +
        s * 0.35 +
        'h' +
        -w * 0.3 +
        'l' +
        w * 0.75 +
        ' ' +
        s * 0.3 +
        'h' +
        -w * 3 +
        'l' +
        w * 0.75 +
        ' ' +
        -s * 0.3 +
        'h' +
        -w * 0.3 +
        'l' +
        w * 0.7 +
        ' ' +
        -s * 0.35 +
        'h' +
        -w * 0.25 +
        'Z"/>'
      );
    }) +
    '<rect y="' +
    (y - 2) +
    '" width="1600" height="' +
    Math.max(0, 902 - y) +
    '" fill="' +
    c +
    '"/>';
  const SCENES = {
    charcoal: () =>
      svg(
        sky('wd') +
          many(12, (i) => {
            const x = i * 135;
            return (
              '<rect x="' +
              x +
              '" width="132" height="900" fill="' +
              ['#3b2515', '#452c19', '#33200f'][i % 3] +
              '"/>' +
              many(5, () => {
                const g = x + rnd(10, 120);
                return (
                  '<path d="M' +
                  g +
                  ' 0C' +
                  (g + rnd(-30, 30)) +
                  ' 300 ' +
                  (g + rnd(-30, 30)) +
                  ' 600 ' +
                  g +
                  ' 900" fill="none" stroke="#1d1108" stroke-width="' +
                  rnd(1, 4) +
                  '" opacity=".6"/>'
                );
              })
            );
          }) +
          '<rect width="1600" height="900" fill="url(#lamp)"/>',
        grad('wd', '#3b2515', '#24170e') +
          '<radialGradient id="lamp" cx=".5" cy=".25" r=".75"><stop offset="0" stop-color="#ffc56b" stop-opacity=".32"/><stop offset="1" stop-color="#000" stop-opacity=".65"/></radialGradient>',
      ),
    midnight: () =>
      svg(
        sky('mn') +
          many(
            170,
            () =>
              '<circle cx="' +
              rnd(0, 1600) +
              '" cy="' +
              rnd(0, 620) +
              '" r="' +
              rnd(0.5, 2.2) +
              '" fill="#fff" opacity="' +
              rnd(0.3, 1) +
              '"/>',
          ) +
          '<circle cx="1330" cy="170" r="150" fill="#cdd8ff" opacity=".1"/><circle cx="1330" cy="170" r="75" fill="#f4f1dc"/><circle cx="1305" cy="150" r="14" fill="#dcd8c0"/><circle cx="1355" cy="195" r="20" fill="#dcd8c0"/>' +
          hill('M0 640L230 420L390 590L620 360L900 650L1120 470L1330 640L1600 430', '#2a2667') +
          hill('M0 740L300 600L520 730L800 570L1080 760L1350 620L1600 740', '#17163f') +
          pines(880, 130, '#090a20', 34),
        grad('mn', '#070920', '#1c1856', '#5b2f73'),
      ),
    forest: () =>
      svg(
        sky('fr') +
          '<circle cx="300" cy="230" r="110" fill="#fff6c2" opacity=".8"/>' +
          pines(600, 240, '#5f9270', 22) +
          pines(720, 300, '#35684a', 18) +
          pines(830, 340, '#1b4330', 15) +
          pines(930, 300, '#0b241a', 13) +
          many(
            45,
            () =>
              '<circle cx="' +
              rnd(0, 1600) +
              '" cy="' +
              rnd(420, 880) +
              '" r="' +
              rnd(2, 4) +
              '" fill="#f4ff9a" opacity="' +
              rnd(0.4, 0.9) +
              '"/>',
          ),
        grad('fr', '#1d4a3d', '#8dbb86', '#d8e8a8'),
      ),
    ocean: () =>
      svg(
        sky('oc') +
          many(
            7,
            (i) =>
              '<path d="M' +
              i * 260 +
              ' 0h' +
              rnd(40, 110) +
              'L' +
              (i * 260 - rnd(100, 300)) +
              ' 900h-140Z" fill="#fff" opacity=".07"/>',
          ) +
          many(
            60,
            () =>
              '<circle cx="' +
              rnd(0, 1600) +
              '" cy="' +
              rnd(80, 850) +
              '" r="' +
              rnd(3, 13) +
              '" fill="none" stroke="#c8f6ff" stroke-width="2" opacity=".45"/>',
          ) +
          many(14, (i) => {
            const x = rnd(80, 1500),
              y = rnd(140, 700),
              k = rnd(0.6, 1.6),
              c = ['#ffb454', '#ff7f7f', '#ffe066', '#7ee8d6'][i % 4];
            return (
              '<path transform="translate(' +
              x +
              ' ' +
              y +
              ') scale(' +
              k +
              ')" d="M0 0q25-24 55 0q-30 24-55 0ZM52 0l22-16v32Z" fill="' +
              c +
              '" opacity=".85"/>'
            );
          }) +
          hill('M0 820Q200 760 420 830T850 820T1250 840T1600 790', '#062b3d') +
          many(26, () => {
            const x = rnd(0, 1600),
              h = rnd(90, 250);
            return (
              '<path d="M' +
              x +
              ' 900q-40 ' +
              -h * 0.35 +
              ' 0 ' +
              -h * 0.6 +
              't0 ' +
              -h * 0.5 +
              '" fill="none" stroke="' +
              (rnd(0, 1) < 0.7 ? '#1f8a70' : '#c9557a') +
              '" stroke-width="' +
              rnd(6, 14) +
              '" stroke-linecap="round"/>'
            );
          }),
        grad('oc', '#3cc3d6', '#0b6a93', '#052c49'),
      ),
    rose: () => {
      const petal = (x, y, k, o, c) =>
        '<path transform="translate(' +
        x +
        ' ' +
        y +
        ') rotate(' +
        rnd(0, 360) +
        ') scale(' +
        k +
        ')" d="M0 0C-14-8-16-28-5-34L0-27L5-34C16-28 14-8 0 0Z" fill="' +
        c +
        '" opacity="' +
        o +
        '"/>';
      const bloom = (x, y, k) =>
        many(
          5,
          (i) =>
            '<path transform="translate(' +
            x +
            ' ' +
            y +
            ') rotate(' +
            i * 72 +
            ') scale(' +
            k +
            ')" d="M0 0C-14-8-16-28-5-34L0-27L5-34C16-28 14-8 0 0Z" fill="#ff9dbd"/>',
        ) +
        '<circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="' +
        6 * k +
        '" fill="#ffe38a"/>';
      return svg(
        sky('rs') +
          hill('M0 730Q380 590 760 730T1600 690', '#f3bfd0') +
          hill('M0 820Q420 700 900 820T1600 790', '#dc8fab') +
          '<path d="M0 60Q220 130 470 90M170 105Q250 200 330 230M1600 110Q1380 130 1220 240M1400 140Q1320 70 1230 60" fill="none" stroke="#6b3a3f" stroke-width="16" stroke-linecap="round"/>' +
          [
            [60, 75],
            [180, 110],
            [300, 120],
            [460, 90],
            [250, 180],
            [330, 230],
            [1220, 240],
            [1310, 180],
            [1420, 135],
            [1540, 115],
            [1300, 90],
            [1230, 60],
          ]
            .map(
              ([x, y]) =>
                bloom(x, y, rnd(0.9, 1.6)) + bloom(x + rnd(-50, 50), y + rnd(-35, 45), rnd(0.6, 1)),
            )
            .join('') +
          many(70, () =>
            petal(rnd(0, 1600), rnd(150, 900), rnd(0.4, 1), rnd(0.5, 0.95), '#ff86ac'),
          ),
        grad('rs', '#ffd3e0', '#ffe9d8', '#e9dcff'),
      );
    },
    desert: () =>
      svg(
        sky('ds') +
          '<circle cx="1180" cy="400" r="170" fill="#fff3c4"/>' +
          hill('M0 600H150L190 470H330L370 600H640L690 520H760L800 600H1600', '#c9705a') +
          hill('M0 670Q400 540 850 690T1600 630', '#e39a55') +
          hill('M0 780Q500 660 1000 800T1600 740', '#c97a3d') +
          hill('M0 870Q420 780 880 870T1600 850', '#9c572e') +
          [
            [130, 800, 1.5],
            [1470, 760, 1.2],
            [1370, 790, 0.7],
          ]
            .map(
              ([x, y, k]) =>
                '<path transform="translate(' +
                x +
                ' ' +
                y +
                ') scale(' +
                k +
                ')" d="M0 0V-190M0-90H-45V-150M0-60H45V-125" fill="none" stroke="#3f5a34" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>',
            )
            .join(''),
        grad('ds', '#7c5a9c', '#f08a6c', '#ffd08a'),
      ),
  };
  const NAMES = {
    charcoal: 'Wooden study',
    midnight: 'Starry night',
    forest: 'Pine forest',
    ocean: 'Deep sea',
    rose: 'Cherry blossom',
    desert: 'Desert sunset',
    '': 'Classic',
  };
  const art = (k) => {
    seed = 7;
    return k ? SCENES[k]() : '';
  };
  const scene = make('<div id="scene"></div>');
  document.body.prepend(scene);
  const grid = make('<div id="skins" role="group" aria-label="Website theme"></div>');
  $('settings').prepend(grid);
  let chosen = 'midnight';
  try {
    const v = localStorage.getItem('schess-skin2') ?? localStorage.getItem('schess-skin');
    if (v !== null && v in NAMES && (v || localStorage.getItem('schess-skin2') !== null))
      chosen = v;
  } catch (e) {}
  function skin(k) {
    document.documentElement.dataset.skin = k;
    scene.innerHTML = art(k);
    [...grid.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.skinPick === k));
    try {
      localStorage.setItem('schess-skin2', k);
    } catch (e) {}
  }
  Object.entries(NAMES).forEach(([k, name]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.skinPick = k;
    // gradient ids must not collide with the full-page scene
    b.innerHTML = art(k).replace(/(id="|url\(#)/g, '$1p-') + '<span>' + name + '</span>';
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
