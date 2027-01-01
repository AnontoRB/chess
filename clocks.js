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
      [mine, me, 'You'],
      [theirs, me === 'w' ? 'b' : 'w', net ? 'Friend' : 'Bot'],
    ].forEach(([bar, c, name]) => {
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
    const a = e.target.dataset.a;
    if (!a) return;
    d.close();
    if (a !== 'x') $(a).click();
  };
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
    if (done && !shown) {
      const text =
        over ||
        (game.in_checkmate()
          ? game.turn() === me
            ? 'Checkmate. You lost.'
            : 'Checkmate. You won!'
          : 'Draw');
      d.querySelector('h2').textContent = /You win|You won|Friend resigned/.test(text)
        ? '🏆 You won!'
        : /Draw/i.test(text)
          ? 'Draw'
          : 'Game over';
      d.querySelector('p').textContent = text;
      d.querySelector('[data-a=rematch]').hidden = net;
      d.showModal();
    }
    if (!done && d.open) d.close();
    shown = done;
  };
  addEventListener('resize', () => draw());
  draw();
})();
