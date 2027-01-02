# Schess

A chess website that runs in the browser.

## Features

- Play against a bot, as white or black, with time controls
- Play with a friend by sending a link
- Game Review powered by Stockfish, rating each move from Brilliant to Blunder, prepared while you play
- Import a PGN file or pasted moves for review, with an evaluation bar
- Puzzles
- Practice: checkmates, endgames, openings and board coordinates
- Saved games
- Website themes, board and piece colours, light and dark mode
- Saves files for offline use

## Files

| Path | What it holds |
|---|---|
| `index.html` | Page layout |
| `style.css` | Styling and colours |
| `js/` | Game logic, one file per part: rules, board, bot, friend play, review, puzzles and so on |
| `book.js` | Opening positions and names |
| `practice.js` | Practice drills |
| `engine.js`, `engine.wasm` | Stockfish engine used by Game Review |
| `sw.js` | Offline support |
| `pieces/` | Piece pictures |
| `sounds/` | Move and capture sounds |
| `themes/` | Theme backgrounds |

## Run it

Upload all files, keeping the folders, to any static host such as GitHub Pages.

To try it on your computer:

```
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Opening `index.html` directly will not load everything.

Playing with a friend needs an internet connection.

When you change a file, raise the cache version in `sw.js` (for example `schess-v19` to `schess-v20`).

## Credits

- [chess.js](https://github.com/jhlywa/chess.js) 0.10.3 by Jeff Hlywa, BSD-2-Clause, with small additions
- [PeerJS](https://peerjs.com) 1.5.4, for playing with a friend
- [Stockfish.js](https://github.com/nmrugg/stockfish.js) 17.1 Lite, GPLv3
- Opening data from [lichess chess-openings](https://github.com/lichess-org/chess-openings), CC0
- cburnett pieces by Colin M.L. Burnett, GPLv2+, via [lichess](https://github.com/lichess-org/lila)
- Merida pieces by Armando Hernandez Marroquin, GPLv2+, via lichess
- `sounds/cc-*` are Chess.com's sounds and remain their property
- Sounds by Enigmahack, AGPLv3+, via lichess

## Tests

```
pip install playwright && playwright install chromium
python3 -m unittest discover tests
```
