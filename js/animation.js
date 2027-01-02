// ======================================================================
// 5. PIECE ANIMATION
// ======================================================================

// Slides a piece to its new square.

// slide pieces on each new move (dragged moves are already in place)
(() => {
  let len = game.history().length,
    dragged = false;
  document.addEventListener(
    'pointerup',
    () => {
      dragged = !!ghost;
      setTimeout(() => (dragged = false));
    },
    true,
  );
  const base = draw;
  draw = function () {
    base();
    const n = view ?? game.history().length,
      step = n - len;
    len = n;
    if (Math.abs(step) !== 1 || dragged || matchMedia('(prefers-reduced-motion:reduce)').matches)
      return;
    const m = game.history({ verbose: true })[step > 0 ? n - 1 : n];
    if (!m) return;
    const [a, b] = step > 0 ? [m.from, m.to] : [m.to, m.from],
      q = (s) => $('board').querySelector('[data-s=' + s + ']');
    const p = q(b).firstElementChild,
      x = q(a).getBoundingClientRect(),
      y = q(b).getBoundingClientRect();
    p?.animate(
      [{ transform: `translate(${x.left - y.left}px,${x.top - y.top}px)` }, { transform: 'none' }],
      { duration: 180, easing: 'ease-out' },
    );
  };
})();
