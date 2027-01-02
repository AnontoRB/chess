// ======================================================================
// 5. PIECE ANIMATION
// ======================================================================

// Slides a piece to its new square.

// Only transform and opacity are animated, which stays smooth on slow devices.
// slide pieces on each new move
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
  const square = (s) => $('board').querySelector('[data-s=' + s + ']');
  const TIME = 260,
    EASE = 'cubic-bezier(.25,.8,.35,1)';

  // A short-lived copy drawn above the page, removed when its animation ends.
  function spark(element, box, frames, timing) {
    Object.assign(element.style, {
      left: box.left + 'px',
      top: box.top + 'px',
      width: box.width + 'px',
      height: box.height + 'px',
    });
    element.classList.add('spark');
    document.body.append(element);
    const a = element.animate(frames, timing);
    a.onfinish = a.oncancel = () => element.remove();
  }

  // Moves the piece now on square b so that it appears to travel from square a.
  function slide(a, b) {
    const holder = square(b),
      piece = holder?.querySelector(':scope > img');
    if (!piece) return;
    const x = square(a).getBoundingClientRect(),
      y = holder.getBoundingClientRect(),
      box = piece.getBoundingClientRect(),
      dx = x.left - y.left,
      dy = x.top - y.top,
      at = (left) => `translate(${dx * left}px,${dy * left}px)`;
    // the trail: three fading copies, each a little behind the piece
    [0.35, 0.22, 0.12].forEach((opacity, i) => {
      const copy = document.createElement('img');
      copy.src = piece.src;
      copy.alt = '';
      spark(
        copy,
        box,
        [
          { transform: at(1), opacity },
          { transform: at(0), opacity: 0 },
        ],
        { duration: TIME, delay: 35 * (i + 1), easing: EASE, fill: 'backwards' },
      );
    });
    holder.style.zIndex = 5; // stays above the squares it passes over
    const run = piece.animate([{ transform: at(1) }, { transform: 'none' }], {
      duration: TIME,
      easing: EASE,
    });
    run.onfinish = run.oncancel = () => (holder.style.zIndex = '');
  }

  // A ring that spreads out where a piece was taken.
  function burst(s) {
    spark(
      document.createElement('div'),
      square(s).getBoundingClientRect(),
      [
        { transform: 'scale(.4)', opacity: 1 },
        { transform: 'scale(1.35)', opacity: 0 },
      ],
      { duration: 420, delay: TIME - 80, easing: 'ease-out', fill: 'backwards' },
    );
  }

  const base = draw;
  draw = function () {
    base();
    const n = view ?? game.history().length,
      step = n - len;
    len = n;
    if (Math.abs(step) !== 1 || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const m = game.history({ verbose: true })[step > 0 ? n - 1 : n];
    if (!m) return;
    const forward = step > 0;
    // a dragged piece is already in place
    if (!dragged) forward ? slide(m.from, m.to) : slide(m.to, m.from);
    // castling: the rook travels too, even when the king was dragged
    const side = m.flags.includes('k') ? ['h', 'f'] : m.flags.includes('q') ? ['a', 'd'] : null;
    if (side) {
      const [corner, beside] = side.map((file) => file + m.from[1]);
      forward ? slide(corner, beside) : slide(beside, corner);
    }
    if (forward && m.captured) burst(m.to);
  };
})();
