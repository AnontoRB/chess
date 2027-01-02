// --- Playing with a friend (direct browser-to-browser link through PeerJS) ---
var net = false,
  peer = null,
  conn = null,
  offered = false;
function leave() {
  wanted++;
  clearTimeout(later);
  retry = null;
  forget();
  waiting();
  if (peer && location.hash.startsWith('#game-'))
    history.replaceState(null, '', location.pathname + location.search);
  net = false;
  offered = false;
  lost = ending = key = null;
  asked = theyAsked = friendGone = false;
  paintRematch();
  const p = peer;
  peer = conn = null;
  p?.destroy();
  $('link').value = '';
  ['undo', 'hint', 'rematch'].forEach((i) => ($(i).hidden = false));
  $('draw2').hidden = true;
  $('draw2').textContent = '½ Draw';
}
const KEY = 'schess-host';
let retry = null,
  later = 0;
function waiting(title) {
  $('dlg').classList.toggle('wait', !!title);
  $('dt').textContent = title || 'Play with a friend';
}
function saved() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY));
  } catch (e) {
    return null;
  }
}
function forget() {
  try {
    sessionStorage.removeItem(KEY);
  } catch (e) {}
}
function note(text) {
  $('info').textContent = text;
  if (!net && !$('dlg').open) {
    $('setup').hidden = true;
    $('dlg').showModal();
  }
  if (net && !over && !game.game_over()) finish(text);
}
// --- Keeping the link alive ---
// If the friend goes quiet we wait this long for them to come back.
const GRACE = 12000,
  QUIET = 6000; // silence that counts as a lost link
let lost = null, // set while reconnecting
  ending = null, // resign, flag or draw message, sent again after reconnecting
  key = null, // secret that lets only the same friend rejoin
  hostId = null, // set on the joining side, which does the calling
  alive = 0, // when we last heard from the friend
  beatAt = 0,
  pinged = 0;
const running = () => net && !over && !game.game_over();
function lose() {
  if (lost || !running()) return;
  tick(); // count the time used before the link dropped
  lost = { until: Date.now() + GRACE, dialled: 0, checking: false };
  sel = null;
  draw();
}
// Sends every move so far, so nothing is missing on either side.
function sync(reply) {
  if (!conn?.open) return;
  const moves = game
    .history({ verbose: true })
    .map((m) => ({ from: m.from, to: m.to, promotion: m.promotion }));
  conn.send({ t: 'sync', moves, clock: { ...clock }, reply });
  if (ending) conn.send(ending);
}
function resume() {
  lost = null;
  stamp = alive = Date.now();
  draw();
  sync(true);
}
function catchUp(d) {
  const mine = game.history().length;
  if (d.moves.length > mine) {
    for (const x of d.moves.slice(mine)) {
      const m = game.move(x);
      if (!m) break;
      last = m;
      clock[m.color] = d.clock[m.color];
      times[game.history().length - 1] = (Date.now() - moved) / 1000;
      moved = Date.now();
    }
    view = null;
    draw();
  }
  if (d.reply) sync(false);
}
// The joining side calls the host again.
function redial() {
  if (!peer || peer.destroyed) return;
  if (peer.disconnected) return peer.reconnect();
  const old = conn,
    c = peer.connect(hostId, { reliable: true, metadata: { key } });
  if (!c) return;
  wire(c);
  old?.close();
  c.on('open', () => {
    if (conn === c && lost) resume();
  });
}
// Did we drop out, or did the friend?
function online() {
  if (!navigator.onLine) return Promise.resolve(false);
  return Promise.race([
    fetch(PEER_LIB + '?t=' + Date.now(), { mode: 'no-cors', cache: 'no-store' }).then(
      () => true,
      () => false,
    ),
    new Promise((r) => setTimeout(() => r(false), 3000)),
  ]);
}
const DROPPED = 'You lost connection. Friend wins.';
function beat() {
  const now = Date.now(),
    asleep = now - beatAt;
  beatAt = now;
  if (!running()) return void (lost = null);
  // this page was frozen (phone locked, app switched) for longer than the friend waits
  if (asleep > GRACE + QUIET) {
    lost = null;
    return finish(DROPPED);
  }
  if (asleep > QUIET) alive = now;
  if (conn?.open && now - pinged >= 2000) {
    pinged = now;
    conn.send({ t: 'ping' });
  }
  if (!lost) {
    if (now - alive > QUIET) lose();
    return;
  }
  const left = Math.ceil((lost.until - now) / 1000);
  $('status').textContent = left > 0 ? `Reconnecting… ${left}s` : 'Checking connection…';
  if (left > 0) {
    if (hostId && now - lost.dialled >= 3000) {
      lost.dialled = now;
      redial();
    }
  } else if (!lost.checking) {
    const this_ = lost;
    this_.checking = true;
    online().then((ok) => {
      if (lost !== this_ || !running()) return; // they came back in time
      lost = null;
      friendGone = true;
      finish(ok ? "Friend didn't reconnect. You win!" : DROPPED);
    });
  }
}
setInterval(beat, 500);
// Handles messages arriving from the friend.
function wire(c) {
  conn = c;
  c.on('data', (d) => {
    if (conn !== c) return;
    alive = Date.now();
    if (d.t === 'start') {
      key = d.key;
      friendRating = d.rating || 400;
      friendName = cleanName(d.name) || 'Friend';
      c.send({ t: 'rating', rating: myRating(), name: myName() });
      hostId = c.peer;
      clearTimeout(later);
      retry = null;
      waiting();
      $('dlg').close();
      $('time').value = d.time;
      inc = d.inc;
      begin(d.color);
    }
    if (!net) return;
    if (d.t === 'rating') {
      friendRating = d.rating;
      friendName = cleanName(d.name) || 'Friend';
      draw();
    }
    if (d.t === 'rematch' && !running()) {
      friendRating = d.rating || friendRating;
      theyAsked = true;
      return rematch();
    }
    if (d.t === 'bye' && !running()) {
      friendGone = true;
      return paintRematch();
    }
    if (d.t === 'gone' && running()) {
      lost = null;
      return finish(DROPPED);
    }
    if (lost) resume(); // the same link woke up again
    if (d.t === 'ping') return c.send({ t: 'pong' });
    if (d.t === 'sync' && !over) catchUp(d);
    if (d.t === 'move' && !over && game.turn() !== me) {
      tick();
      const m = game.move(d);
      if (!m) return;
      clock[m.color] = d.clock;
      last = m;
      view = null;
      times[game.history().length - 1] = (Date.now() - moved) / 1000;
      moved = Date.now();
      offered = false;
      $('draw2').textContent = '½ Draw';
      draw();
    }
    if (d.t === 'bye' && !over && !game.game_over()) finish('Friend left the game. You win!');
    if (d.t === 'flag' && !over) finish('Friend ran out of time. You win!');
    if (d.t === 'resign' && !over) finish('Friend resigned. You win!');
    if (d.t === 'offer') {
      offered = true;
      $('draw2').textContent = 'Accept draw';
      $('status').textContent = named('Friend offers a draw');
    }
    if (d.t === 'accept' && !over) finish('Draw agreed');
  });
  c.on('close', () => {
    if (conn !== c) return;
    if (net) {
      if (running()) return lose();
      friendGone = true;
      return paintRematch();
    }
    conn = null;
    retry?.();
  });
  c.on('error', () => {
    if (conn === c && !net) {
      conn = null;
      retry?.();
    }
  });
}
// say goodbye when the page is closed or reloaded, so the friend is not left waiting
addEventListener('pagehide', () => {
  if (net && conn?.open) conn.send({ t: 'bye' });
});
function begin(c) {
  net = true;
  lost = ending = null;
  asked = theyAsked = friendGone = offered = false;
  $('draw2').textContent = '½ Draw';
  timeUsed = $('time').value;
  alive = beatAt = Date.now();
  start(c);
  ['undo', 'hint'].forEach((i) => ($(i).hidden = true));
  $('draw2').hidden = false;
  paintRematch();
}
// --- Your rating, and your friend's ---
var friendRating = 400,
  helped = false; // a hint or takeback was used
function myRating() {
  try {
    return +localStorage.getItem('schess-rating') || 400;
  } catch (e) {
    return 400;
  }
}
['undo', 'hint'].forEach((i) => $(i).addEventListener('click', () => (helped = true)));
// --- Rematch with the same friend, or switch to the bot ---
let asked = false,
  theyAsked = false,
  friendGone = false,
  timeUsed = '0';
// Both players have to ask. Colours are swapped for the new game.
function rematch() {
  if (asked && theyAsked) {
    $('time').value = timeUsed;
    return begin(me === 'w' ? 'b' : 'w');
  }
  paintRematch();
  const d = $('end1');
  if (theyAsked && !d.open && !window.viewing) d.showModal();
}
// Updates the rematch and bot buttons, beside the board and in the result box.
function paintRematch() {
  const ended = net && !running(),
    text = !net
      ? 'Rematch'
      : friendGone
        ? friendName + ' left'
        : asked
          ? 'Waiting for friend…'
          : theyAsked
            ? 'Accept rematch'
            : 'Rematch';
  [$('rematch'), $('end1').querySelector('[data-a=rematch]')].forEach((b) => {
    b.textContent = text;
    b.disabled = net && (friendGone || asked);
    b.hidden = net && !ended;
  });
  [$('vsbot'), $('end1').querySelector('[data-a=vsbot]')].forEach((b) => (b.hidden = !ended));
}
const PEER_LIB = 'https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js';
// A relay (TURN) server carries the game when two networks can't reach each other
// directly, for example mobile data to Wi-Fi. The username and password come from
// the expressturn.com dashboard (use its copy buttons if you refresh them).
const TURN_USER = '000000002114215852';
const TURN_PASS = '8kE6so6gPaNO6k5Dpq/VfGFppIY=';
const PEER_OPTIONS =
  TURN_USER && TURN_PASS
    ? {
        config: {
          iceServers: [
            { urls: ['stun:stun.l.google.com:19302', 'stun:free.expressturn.com:3478'] },
            {
              urls: [
                'turn:free.expressturn.com:3478',
                'turn:free.expressturn.com:3478?transport=tcp',
              ],
              username: TURN_USER,
              credential: TURN_PASS,
            },
          ],
          sdpSemantics: 'unified-plan',
        },
      }
    : {}; // empty: PeerJS uses its own public servers
let wanted = 0; // raised by leave(), so a cancelled game does not start after loading
function open_(onOpen, id, onConn) {
  if (!window.Peer) {
    const ticket = wanted;
    loadScript(PEER_LIB)
      .then(() => ticket === wanted && open_(onOpen, id, onConn))
      .catch(() => {
        $('info').textContent =
          "Couldn't load the connection library. Check your internet and try again.";
      });
    return;
  }
  const mine = (peer = new Peer(id, PEER_OPTIONS));
  mine.on('open', (i) => {
    if (peer === mine) onOpen(i);
  });
  if (onConn) mine.on('connection', onConn);
  mine.on('disconnected', () =>
    setTimeout(() => {
      if (peer === mine && !mine.destroyed && mine.disconnected) mine.reconnect();
    }, 1000),
  );
  mine.on('error', (e) => {
    if (peer !== mine || net) return;
    if (e.type === 'peer-unavailable' && retry) {
      conn = null;
      return retry("Your friend isn't online yet. Ask them to keep their page open.");
    }
    if (
      [
        'network',
        'server-error',
        'socket-error',
        'socket-closed',
        'unavailable-id',
        'disconnected',
      ].includes(e.type)
    ) {
      $('info').textContent = 'Reconnecting… (' + e.type + ')';
      setTimeout(() => {
        if (peer === mine && mine.destroyed) open_(onOpen, id, onConn);
      }, 3000);
    } else note("Couldn't connect. Try again. (code: " + e.type + ')');
  });
}
// Creates a game link and waits for the friend.
function host(game_) {
  const { id, pick, time } = game_,
    [m, i = 0] = time.split('+').map(Number);
  try {
    sessionStorage.setItem(KEY, JSON.stringify(game_));
  } catch (e) {}
  waiting('Waiting for your friend');
  $('setup').hidden = true;
  $('share').hidden = true;
  $('info').textContent = 'Creating link…';
  if (!$('dlg').open) $('dlg').showModal();
  open_(
    () => {
      $('link').value = location.href.split('#')[0] + '#game-' + id;
      $('share').hidden = false;
      $('copy').textContent = 'Copy link';
      $('info').textContent =
        'Send this link to your friend and keep this page open. The game starts when they join.';
    },
    id,
    (c) => {
      if (net && key && c.metadata?.key === key) {
        // the same friend coming back
        if (!running()) {
          c.on('open', () => c.send({ t: 'gone' }));
          c.on('data', () => {});
          return;
        }
        const old = conn;
        wire(c);
        old?.close();
        c.on('open', () => {
          if (conn === c) resume();
        });
        return;
      }
      if (net || conn?.open) return c.close();
      wire(c);
      c.on('open', () => {
        if (net || conn !== c) return c.close();
        const mine = pick === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : pick;
        $('time').value = m;
        inc = i;
        key = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
        hostId = null;
        c.send({ t: 'start', color: mine === 'w' ? 'b' : 'w', time: m, inc: i, key, rating: myRating(), name: myName() });
        forget();
        waiting();
        $('dlg').close();
        begin(mine);
      });
    },
  );
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && peer && !peer.destroyed && peer.disconnected) peer.reconnect();
});
let pick = 'r';
$('create').onclick = () => {
  leave();
  $('setup').hidden = false;
  $('share').hidden = true;
  $('info').textContent = '';
  $('dlg').showModal();
};
document.querySelectorAll('#colorpick button').forEach(
  (x) =>
    (x.onclick = () => {
      document.querySelector('#colorpick .on').classList.remove('on');
      x.classList.add('on');
      pick = x.dataset.c;
    }),
);
$('shut').onclick = () => {
  $('dlg').close();
  leave();
};
$('dlg').oncancel = (e) => {
  if ($('dlg').classList.contains('wait')) e.preventDefault();
  else leave();
};
$('copy').onclick = () => {
  $('link').select();
  (navigator.clipboard?.writeText($('link').value) || Promise.reject())
    .then(() => ($('copy').textContent = 'Copied'))
    .catch(() => ($('copy').textContent = 'Press Ctrl+C'));
};
$('done').onclick = () => {
  if (location.protocol === 'file:') {
    $('info').textContent = 'Open your github.io site to make a link.';
    return;
  }
  host({
    id: 'schess-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    pick,
    time: $('ftime').value,
  });
};
const toMenu = $('back').onclick;
$('back').onclick = () => {
  leave();
  toMenu();
};
['asW', 'asB'].forEach((i) => {
  const f = $(i).onclick;
  $(i).onclick = () => {
    leave();
    f();
  };
});
const botResign = $('resign').onclick;
$('resign').onclick = () => {
  if (!net) return botResign();
  if (!over && !game.game_over()) {
    conn.send((ending = { t: 'resign' }));
    finish('You resigned. Friend wins.');
  }
};
$('draw2').onclick = () => {
  if (over || game.game_over() || lost) return;
  if (offered) {
    conn.send((ending = { t: 'accept' }));
    finish('Draw agreed');
  } else {
    conn.send({ t: 'offer' });
    $('status').textContent = 'Draw offered';
  }
};
// --- Player names: kept in this browser, sent to the friend when playing ---
var friendName = 'Friend',
  typedName = ''; // used if the browser blocks storage
const cleanName = (n) => String(n || '').replace(/\s+/g, ' ').trim().slice(0, 16);
function myName() {
  try {
    return cleanName(localStorage.getItem('schess-name')) || typedName;
  } catch (e) {
    return typedName;
  }
}
// One name for each bot strength: 0, 100, 200 … 1200.
function botName() {
  const names = [
    'Anonto', 'Rafi', 'Nabil', 'Tanvir', 'Sakib', 'Arif', 'Mahin',
    'Fahim', 'Rakib', 'Shuvo', 'Imran', 'Zayan', 'Sufian',
  ];
  return names[Math.round(+$('level').value / 100)] || 'Bot';
}
function rivalName() {
  return net ? friendName : botName();
}
// Shows the friend's real name in place of the word "Friend".
function named(text) {
  return text.replace(/\bFriend\b|\bBot\b/g, rivalName);
}
// Nothing starts until a name is given: the box has no cancel or skip.
function askName(then) {
  const d = $('namebox'),
    input = $('namein');
  input.value = myName();
  d.oncancel = (e) => e.preventDefault();
  d.onclose = () => !myName() && d.showModal();
  $('nameform').onsubmit = (e) => {
    e.preventDefault();
    const name = cleanName(input.value);
    if (!name) return input.focus();
    typedName = name;
    try {
      localStorage.setItem('schess-name', name);
    } catch (err) {}
    d.close();
    draw();
    then?.();
  };
  if (!d.open) d.showModal();
}
// Joins a game from a link, or restores your own waiting room.
function join() {
  if (!myName()) return askName(join);
  const id = location.hash.match(/^#game-(.+)$/)?.[1],
    own = saved();
  if (own && (!id || id === own.id)) {
    if (!peer) host(own);
    return;
  }
  if (!id) return;
  if (peer && peer.id === id) {
    $('info').textContent = 'This is your own link. Send it to your friend.';
    return;
  }
  leave();
  waiting('Joining your friend');
  $('setup').hidden = true;
  $('share').hidden = true;
  $('info').textContent = 'Connecting…';
  if (!$('dlg').open) $('dlg').showModal();
  const attempt = () => {
    if (net || conn || !peer || peer.destroyed || !peer.open) return;
    const c = peer.connect(id, { reliable: true });
    wire(c);
    later = setTimeout(() => {
      if (conn === c && !net) {
        conn = null;
        c.close();
        retry("Still can't reach your friend. If this goes on, try mobile data or another Wi-Fi.");
      }
    }, 15000);
  };
  retry = (text) => {
    clearTimeout(later);
    if (text) $('info').textContent = text;
    later = setTimeout(attempt, 3000);
  };
  open_(attempt);
}
