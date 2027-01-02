// The bot and the Hint button both use Stockfish in a background worker.
let thinker = null,
  thinking = Promise.resolve();
// Asks for the best move in a position. Requests are answered one at a time.
function think(fen, skill, depth) {
  const ask = () =>
    new Promise((done) => {
      const fail = () => {
        thinker?.terminate();
        thinker = null;
        $('status').textContent = 'The engine did not load. Reload the page.';
        done(null);
      };
      try {
        thinker = thinker || new Worker('engine.js');
      } catch (e) {
        return fail();
      }
      thinker.onerror = fail;
      thinker.onmessage = (e) => {
        const text = String(e.data);
        if (!text.startsWith('bestmove')) return;
        const uci = text.split(' ')[1];
        done({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
      };
      thinker.postMessage('setoption name Skill Level value ' + skill);
      thinker.postMessage('position fen ' + fen);
      thinker.postMessage('go depth ' + depth);
    });
  return (thinking = thinking.then(ask));
}
let botAsk = 0;
// Picks and plays the bot move. Lower ratings search less and make more random moves.
function botTurn() {
  if (net || over || game.game_over()) return;
  const turn = ++botAsk;
  timer = setTimeout(async () => {
    const elo = +$('level').value,
      fen = game.fen(),
      moves = game.moves({ verbose: true });
    const best =
      Math.random() < (1200 - elo) / 1500
        ? moves[Math.floor(Math.random() * moves.length)]
        : await think(fen, Math.round(elo / 240), 1 + Math.floor(elo / 200));
    // the game may have been left or restarted while the bot was thinking
    if (!best || turn !== botAsk || !playing || net || over || window.puzzle || game.fen() !== fen) return;
    if (game.turn() === me) return;
    tick();
    if (over) return;
    last = game.move({ from: best.from, to: best.to, promotion: best.promotion });
    times[game.history().length - 1] = (Date.now() - moved) / 1000;
    moved = Date.now();
    clock[last.color] += inc * 1000;
    draw();
  }, 250);
}
