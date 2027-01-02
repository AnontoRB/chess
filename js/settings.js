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
const IDS = ['size', 'colors', 'hi', 'theme', 'hints', 'shape', 'sound'];
function apply() {
  const root = document.documentElement,
    set = (k, v) => root.style.setProperty(k, v);
  const [l, d] = $('colors').value.split(',');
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
  // older saves began with the removed piece colour
  if (v?.length === 8) v.shift();
  if (v)
    IDS.forEach(
      (i, n) => v[n] !== undefined && (i === 'hints' ? ($(i).checked = v[n]) : ($(i).value = v[n])),
    );
  if (!$('shape').value) $('shape').value = 'lichess';
  // a removed sound leaves nothing selected
  if ($('sound').selectedIndex < 0) $('sound').value = 'wood';
} catch (e) {}
try {
  if (!localStorage.getItem('schess-wood')) {
    $('sound').value = 'wood';
    localStorage.setItem('schess-wood', '1');
  }
} catch (e) {}
IDS.forEach((i) => ($(i).oninput = apply));
apply();
$('level').oninput();
$('rename').onclick = () => askName();
if (!myName()) askName();
$('hear').onclick = () => sound(false);
$('hearx').onclick = () => sound(true);
join();
window.onhashchange = join;
$('gear').onclick = () => {
  const s = $('settings');
  s.hidden = !s.hidden;
  $('gear').setAttribute('aria-expanded', !s.hidden);
};

// the game clock starts once every part above is ready
setInterval(tick, 200);
