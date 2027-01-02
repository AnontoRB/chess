// The whole game. Search for "=====" to jump between sections.

// ======================================================================
// 1. CHESS RULES
// ======================================================================

// chess.js 0.10.3 (BSD-2-Clause) by Jeff Hlywa, with three extra functions for Schess
/*
 * Copyright (c) 2020, Jeff Hlywa (jhlywa@gmail.com)
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 *
 * 1. Redistributions of source code must retain the above copyright notice,
 *    this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 *    this list of conditions and the following disclaimer in the documentation
 *    and/or other materials provided with the distribution.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
 * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
 * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
 * POSSIBILITY OF SUCH DAMAGE.
 *
 *----------------------------------------------------------------------------*/

/* minified license below  */

/* @license
 * Copyright (c) 2018, Jeff Hlywa (jhlywa@gmail.com)
 * Released under the BSD license
 * https://github.com/jhlywa/chess.js/blob/master/LICENSE
 */

var Chess = function(fen) {
  var BLACK = 'b'
  var WHITE = 'w'

  var EMPTY = -1

  var PAWN = 'p'
  var KNIGHT = 'n'
  var BISHOP = 'b'
  var ROOK = 'r'
  var QUEEN = 'q'
  var KING = 'k'

  var SYMBOLS = 'pnbrqkPNBRQK'

  var DEFAULT_POSITION =
    'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

  var POSSIBLE_RESULTS = ['1-0', '0-1', '1/2-1/2', '*']

  var PAWN_OFFSETS = {
    b: [16, 32, 17, 15],
    w: [-16, -32, -17, -15]
  }

  var PIECE_OFFSETS = {
    n: [-18, -33, -31, -14, 18, 33, 31, 14],
    b: [-17, -15, 17, 15],
    r: [-16, 1, 16, -1],
    q: [-17, -16, -15, 1, 17, 16, 15, -1],
    k: [-17, -16, -15, 1, 17, 16, 15, -1]
  }

  // prettier-ignore
  var ATTACKS = [
    20, 0, 0, 0, 0, 0, 0, 24,  0, 0, 0, 0, 0, 0,20, 0,
     0,20, 0, 0, 0, 0, 0, 24,  0, 0, 0, 0, 0,20, 0, 0,
     0, 0,20, 0, 0, 0, 0, 24,  0, 0, 0, 0,20, 0, 0, 0,
     0, 0, 0,20, 0, 0, 0, 24,  0, 0, 0,20, 0, 0, 0, 0,
     0, 0, 0, 0,20, 0, 0, 24,  0, 0,20, 0, 0, 0, 0, 0,
     0, 0, 0, 0, 0,20, 2, 24,  2,20, 0, 0, 0, 0, 0, 0,
     0, 0, 0, 0, 0, 2,53, 56, 53, 2, 0, 0, 0, 0, 0, 0,
    24,24,24,24,24,24,56,  0, 56,24,24,24,24,24,24, 0,
     0, 0, 0, 0, 0, 2,53, 56, 53, 2, 0, 0, 0, 0, 0, 0,
     0, 0, 0, 0, 0,20, 2, 24,  2,20, 0, 0, 0, 0, 0, 0,
     0, 0, 0, 0,20, 0, 0, 24,  0, 0,20, 0, 0, 0, 0, 0,
     0, 0, 0,20, 0, 0, 0, 24,  0, 0, 0,20, 0, 0, 0, 0,
     0, 0,20, 0, 0, 0, 0, 24,  0, 0, 0, 0,20, 0, 0, 0,
     0,20, 0, 0, 0, 0, 0, 24,  0, 0, 0, 0, 0,20, 0, 0,
    20, 0, 0, 0, 0, 0, 0, 24,  0, 0, 0, 0, 0, 0,20
  ];

  // prettier-ignore
  var RAYS = [
     17,  0,  0,  0,  0,  0,  0, 16,  0,  0,  0,  0,  0,  0, 15, 0,
      0, 17,  0,  0,  0,  0,  0, 16,  0,  0,  0,  0,  0, 15,  0, 0,
      0,  0, 17,  0,  0,  0,  0, 16,  0,  0,  0,  0, 15,  0,  0, 0,
      0,  0,  0, 17,  0,  0,  0, 16,  0,  0,  0, 15,  0,  0,  0, 0,
      0,  0,  0,  0, 17,  0,  0, 16,  0,  0, 15,  0,  0,  0,  0, 0,
      0,  0,  0,  0,  0, 17,  0, 16,  0, 15,  0,  0,  0,  0,  0, 0,
      0,  0,  0,  0,  0,  0, 17, 16, 15,  0,  0,  0,  0,  0,  0, 0,
      1,  1,  1,  1,  1,  1,  1,  0, -1, -1,  -1,-1, -1, -1, -1, 0,
      0,  0,  0,  0,  0,  0,-15,-16,-17,  0,  0,  0,  0,  0,  0, 0,
      0,  0,  0,  0,  0,-15,  0,-16,  0,-17,  0,  0,  0,  0,  0, 0,
      0,  0,  0,  0,-15,  0,  0,-16,  0,  0,-17,  0,  0,  0,  0, 0,
      0,  0,  0,-15,  0,  0,  0,-16,  0,  0,  0,-17,  0,  0,  0, 0,
      0,  0,-15,  0,  0,  0,  0,-16,  0,  0,  0,  0,-17,  0,  0, 0,
      0,-15,  0,  0,  0,  0,  0,-16,  0,  0,  0,  0,  0,-17,  0, 0,
    -15,  0,  0,  0,  0,  0,  0,-16,  0,  0,  0,  0,  0,  0,-17
  ];

  var SHIFTS = { p: 0, n: 1, b: 2, r: 3, q: 4, k: 5 }

  var FLAGS = {
    NORMAL: 'n',
    CAPTURE: 'c',
    BIG_PAWN: 'b',
    EP_CAPTURE: 'e',
    PROMOTION: 'p',
    KSIDE_CASTLE: 'k',
    QSIDE_CASTLE: 'q'
  }

  var BITS = {
    NORMAL: 1,
    CAPTURE: 2,
    BIG_PAWN: 4,
    EP_CAPTURE: 8,
    PROMOTION: 16,
    KSIDE_CASTLE: 32,
    QSIDE_CASTLE: 64
  }

  var RANK_1 = 7
  var RANK_2 = 6
  var RANK_3 = 5
  var RANK_4 = 4
  var RANK_5 = 3
  var RANK_6 = 2
  var RANK_7 = 1
  var RANK_8 = 0

  // prettier-ignore
  var SQUARES = {
    a8:   0, b8:   1, c8:   2, d8:   3, e8:   4, f8:   5, g8:   6, h8:   7,
    a7:  16, b7:  17, c7:  18, d7:  19, e7:  20, f7:  21, g7:  22, h7:  23,
    a6:  32, b6:  33, c6:  34, d6:  35, e6:  36, f6:  37, g6:  38, h6:  39,
    a5:  48, b5:  49, c5:  50, d5:  51, e5:  52, f5:  53, g5:  54, h5:  55,
    a4:  64, b4:  65, c4:  66, d4:  67, e4:  68, f4:  69, g4:  70, h4:  71,
    a3:  80, b3:  81, c3:  82, d3:  83, e3:  84, f3:  85, g3:  86, h3:  87,
    a2:  96, b2:  97, c2:  98, d2:  99, e2: 100, f2: 101, g2: 102, h2: 103,
    a1: 112, b1: 113, c1: 114, d1: 115, e1: 116, f1: 117, g1: 118, h1: 119
  };

  var ROOKS = {
    w: [
      { square: SQUARES.a1, flag: BITS.QSIDE_CASTLE },
      { square: SQUARES.h1, flag: BITS.KSIDE_CASTLE }
    ],
    b: [
      { square: SQUARES.a8, flag: BITS.QSIDE_CASTLE },
      { square: SQUARES.h8, flag: BITS.KSIDE_CASTLE }
    ]
  }

  var board = new Array(128)
  var kings = { w: EMPTY, b: EMPTY }
  var turn = WHITE
  var castling = { w: 0, b: 0 }
  var ep_square = EMPTY
  var half_moves = 0
  var move_number = 1
  var history = []
  var header = {}

  /* if the user passes in a fen string, load it, else default to
   * starting position
   */
  if (typeof fen === 'undefined') {
    load(DEFAULT_POSITION)
  } else {
    load(fen)
  }

  function clear(keep_headers) {
    if (typeof keep_headers === 'undefined') {
      keep_headers = false
    }

    board = new Array(128)
    kings = { w: EMPTY, b: EMPTY }
    turn = WHITE
    castling = { w: 0, b: 0 }
    ep_square = EMPTY
    half_moves = 0
    move_number = 1
    history = []
    if (!keep_headers) header = {}
    update_setup(generate_fen())
  }

  function reset() {
    load(DEFAULT_POSITION)
  }

  function load(fen, keep_headers) {
    if (typeof keep_headers === 'undefined') {
      keep_headers = false
    }

    var tokens = fen.split(/\s+/)
    var position = tokens[0]
    var square = 0

    if (!validate_fen(fen).valid) {
      return false
    }

    clear(keep_headers)

    for (var i = 0; i < position.length; i++) {
      var piece = position.charAt(i)

      if (piece === '/') {
        square += 8
      } else if (is_digit(piece)) {
        square += parseInt(piece, 10)
      } else {
        var color = piece < 'a' ? WHITE : BLACK
        put({ type: piece.toLowerCase(), color: color }, algebraic(square))
        square++
      }
    }

    turn = tokens[1]

    if (tokens[2].indexOf('K') > -1) {
      castling.w |= BITS.KSIDE_CASTLE
    }
    if (tokens[2].indexOf('Q') > -1) {
      castling.w |= BITS.QSIDE_CASTLE
    }
    if (tokens[2].indexOf('k') > -1) {
      castling.b |= BITS.KSIDE_CASTLE
    }
    if (tokens[2].indexOf('q') > -1) {
      castling.b |= BITS.QSIDE_CASTLE
    }

    ep_square = tokens[3] === '-' ? EMPTY : SQUARES[tokens[3]]
    half_moves = parseInt(tokens[4], 10)
    move_number = parseInt(tokens[5], 10)

    update_setup(generate_fen())

    return true
  }

  /* TODO: this function is pretty much crap - it validates structure but
   * completely ignores content (e.g. doesn't verify that each side has a king)
   * ... we should rewrite this, and ditch the silly error_number field while
   * we're at it
   */
  function validate_fen(fen) {
    var errors = {
      0: 'No errors.',
      1: 'FEN string must contain six space-delimited fields.',
      2: '6th field (move number) must be a positive integer.',
      3: '5th field (half move counter) must be a non-negative integer.',
      4: '4th field (en-passant square) is invalid.',
      5: '3rd field (castling availability) is invalid.',
      6: '2nd field (side to move) is invalid.',
      7: "1st field (piece positions) does not contain 8 '/'-delimited rows.",
      8: '1st field (piece positions) is invalid [consecutive numbers].',
      9: '1st field (piece positions) is invalid [invalid piece].',
      10: '1st field (piece positions) is invalid [row too large].',
      11: 'Illegal en-passant square'
    }

    /* 1st criterion: 6 space-seperated fields? */
    var tokens = fen.split(/\s+/)
    if (tokens.length !== 6) {
      return { valid: false, error_number: 1, error: errors[1] }
    }

    /* 2nd criterion: move number field is a integer value > 0? */
    if (isNaN(tokens[5]) || parseInt(tokens[5], 10) <= 0) {
      return { valid: false, error_number: 2, error: errors[2] }
    }

    /* 3rd criterion: half move counter is an integer >= 0? */
    if (isNaN(tokens[4]) || parseInt(tokens[4], 10) < 0) {
      return { valid: false, error_number: 3, error: errors[3] }
    }

    /* 4th criterion: 4th field is a valid e.p.-string? */
    if (!/^(-|[abcdefgh][36])$/.test(tokens[3])) {
      return { valid: false, error_number: 4, error: errors[4] }
    }

    /* 5th criterion: 3th field is a valid castle-string? */
    if (!/^(KQ?k?q?|Qk?q?|kq?|q|-)$/.test(tokens[2])) {
      return { valid: false, error_number: 5, error: errors[5] }
    }

    /* 6th criterion: 2nd field is "w" (white) or "b" (black)? */
    if (!/^(w|b)$/.test(tokens[1])) {
      return { valid: false, error_number: 6, error: errors[6] }
    }

    /* 7th criterion: 1st field contains 8 rows? */
    var rows = tokens[0].split('/')
    if (rows.length !== 8) {
      return { valid: false, error_number: 7, error: errors[7] }
    }

    /* 8th criterion: every row is valid? */
    for (var i = 0; i < rows.length; i++) {
      /* check for right sum of fields AND not two numbers in succession */
      var sum_fields = 0
      var previous_was_number = false

      for (var k = 0; k < rows[i].length; k++) {
        if (!isNaN(rows[i][k])) {
          if (previous_was_number) {
            return { valid: false, error_number: 8, error: errors[8] }
          }
          sum_fields += parseInt(rows[i][k], 10)
          previous_was_number = true
        } else {
          if (!/^[prnbqkPRNBQK]$/.test(rows[i][k])) {
            return { valid: false, error_number: 9, error: errors[9] }
          }
          sum_fields += 1
          previous_was_number = false
        }
      }
      if (sum_fields !== 8) {
        return { valid: false, error_number: 10, error: errors[10] }
      }
    }

    if (
      (tokens[3][1] == '3' && tokens[1] == 'w') ||
      (tokens[3][1] == '6' && tokens[1] == 'b')
    ) {
      return { valid: false, error_number: 11, error: errors[11] }
    }

    /* everything's okay! */
    return { valid: true, error_number: 0, error: errors[0] }
  }

  function generate_fen() {
    var empty = 0
    var fen = ''

    for (var i = SQUARES.a8; i <= SQUARES.h1; i++) {
      if (board[i] == null) {
        empty++
      } else {
        if (empty > 0) {
          fen += empty
          empty = 0
        }
        var color = board[i].color
        var piece = board[i].type

        fen += color === WHITE ? piece.toUpperCase() : piece.toLowerCase()
      }

      if ((i + 1) & 0x88) {
        if (empty > 0) {
          fen += empty
        }

        if (i !== SQUARES.h1) {
          fen += '/'
        }

        empty = 0
        i += 8
      }
    }

    var cflags = ''
    if (castling[WHITE] & BITS.KSIDE_CASTLE) {
      cflags += 'K'
    }
    if (castling[WHITE] & BITS.QSIDE_CASTLE) {
      cflags += 'Q'
    }
    if (castling[BLACK] & BITS.KSIDE_CASTLE) {
      cflags += 'k'
    }
    if (castling[BLACK] & BITS.QSIDE_CASTLE) {
      cflags += 'q'
    }

    /* do we have an empty castling flag? */
    cflags = cflags || '-'
    var epflags = ep_square === EMPTY ? '-' : algebraic(ep_square)

    return [fen, turn, cflags, epflags, half_moves, move_number].join(' ')
  }

  function set_header(args) {
    for (var i = 0; i < args.length; i += 2) {
      if (typeof args[i] === 'string' && typeof args[i + 1] === 'string') {
        header[args[i]] = args[i + 1]
      }
    }
    return header
  }

  /* called when the initial board setup is changed with put() or remove().
   * modifies the SetUp and FEN properties of the header object.  if the FEN is
   * equal to the default position, the SetUp and FEN are deleted
   * the setup is only updated if history.length is zero, ie moves haven't been
   * made.
   */
  function update_setup(fen) {
    if (history.length > 0) return

    if (fen !== DEFAULT_POSITION) {
      header['SetUp'] = '1'
      header['FEN'] = fen
    } else {
      delete header['SetUp']
      delete header['FEN']
    }
  }

  function get(square) {
    var piece = board[SQUARES[square]]
    return piece ? { type: piece.type, color: piece.color } : null
  }

  function put(piece, square) {
    /* check for valid piece object */
    if (!('type' in piece && 'color' in piece)) {
      return false
    }

    /* check for piece */
    if (SYMBOLS.indexOf(piece.type.toLowerCase()) === -1) {
      return false
    }

    /* check for valid square */
    if (!(square in SQUARES)) {
      return false
    }

    var sq = SQUARES[square]

    /* don't let the user place more than one king */
    if (
      piece.type == KING &&
      !(kings[piece.color] == EMPTY || kings[piece.color] == sq)
    ) {
      return false
    }

    board[sq] = { type: piece.type, color: piece.color }
    if (piece.type === KING) {
      kings[piece.color] = sq
    }

    update_setup(generate_fen())

    return true
  }

  function remove(square) {
    var piece = get(square)
    board[SQUARES[square]] = null
    if (piece && piece.type === KING) {
      kings[piece.color] = EMPTY
    }

    update_setup(generate_fen())

    return piece
  }

  function build_move(board, from, to, flags, promotion) {
    var move = {
      color: turn,
      from: from,
      to: to,
      flags: flags,
      piece: board[from].type
    }

    if (promotion) {
      move.flags |= BITS.PROMOTION
      move.promotion = promotion
    }

    if (board[to]) {
      move.captured = board[to].type
    } else if (flags & BITS.EP_CAPTURE) {
      move.captured = PAWN
    }
    return move
  }

  function generate_moves(options) {
    function add_move(board, moves, from, to, flags) {
      /* if pawn promotion */
      if (
        board[from].type === PAWN &&
        (rank(to) === RANK_8 || rank(to) === RANK_1)
      ) {
        var pieces = [QUEEN, ROOK, BISHOP, KNIGHT]
        for (var i = 0, len = pieces.length; i < len; i++) {
          moves.push(build_move(board, from, to, flags, pieces[i]))
        }
      } else {
        moves.push(build_move(board, from, to, flags))
      }
    }

    var moves = []
    var us = turn
    var them = swap_color(us)
    var second_rank = { b: RANK_7, w: RANK_2 }

    var first_sq = SQUARES.a8
    var last_sq = SQUARES.h1
    var single_square = false

    /* do we want legal moves? */
    var legal =
      typeof options !== 'undefined' && 'legal' in options
        ? options.legal
        : true

    /* are we generating moves for a single square? */
    if (typeof options !== 'undefined' && 'square' in options) {
      if (options.square in SQUARES) {
        first_sq = last_sq = SQUARES[options.square]
        single_square = true
      } else {
        /* invalid square */
        return []
      }
    }

    for (var i = first_sq; i <= last_sq; i++) {
      /* did we run off the end of the board */
      if (i & 0x88) {
        i += 7
        continue
      }

      var piece = board[i]
      if (piece == null || piece.color !== us) {
        continue
      }

      if (piece.type === PAWN) {
        /* single square, non-capturing */
        var square = i + PAWN_OFFSETS[us][0]
        if (board[square] == null) {
          add_move(board, moves, i, square, BITS.NORMAL)

          /* double square */
          var square = i + PAWN_OFFSETS[us][1]
          if (second_rank[us] === rank(i) && board[square] == null) {
            add_move(board, moves, i, square, BITS.BIG_PAWN)
          }
        }

        /* pawn captures */
        for (j = 2; j < 4; j++) {
          var square = i + PAWN_OFFSETS[us][j]
          if (square & 0x88) continue

          if (board[square] != null && board[square].color === them) {
            add_move(board, moves, i, square, BITS.CAPTURE)
          } else if (square === ep_square) {
            add_move(board, moves, i, ep_square, BITS.EP_CAPTURE)
          }
        }
      } else {
        for (var j = 0, len = PIECE_OFFSETS[piece.type].length; j < len; j++) {
          var offset = PIECE_OFFSETS[piece.type][j]
          var square = i

          while (true) {
            square += offset
            if (square & 0x88) break

            if (board[square] == null) {
              add_move(board, moves, i, square, BITS.NORMAL)
            } else {
              if (board[square].color === us) break
              add_move(board, moves, i, square, BITS.CAPTURE)
              break
            }

            /* break, if knight or king */
            if (piece.type === 'n' || piece.type === 'k') break
          }
        }
      }
    }

    /* check for castling if: a) we're generating all moves, or b) we're doing
     * single square move generation on the king's square
     */
    if (!single_square || last_sq === kings[us]) {
      /* king-side castling */
      if (castling[us] & BITS.KSIDE_CASTLE) {
        var castling_from = kings[us]
        var castling_to = castling_from + 2

        if (
          board[castling_from + 1] == null &&
          board[castling_to] == null &&
          !attacked(them, kings[us]) &&
          !attacked(them, castling_from + 1) &&
          !attacked(them, castling_to)
        ) {
          add_move(board, moves, kings[us], castling_to, BITS.KSIDE_CASTLE)
        }
      }

      /* queen-side castling */
      if (castling[us] & BITS.QSIDE_CASTLE) {
        var castling_from = kings[us]
        var castling_to = castling_from - 2

        if (
          board[castling_from - 1] == null &&
          board[castling_from - 2] == null &&
          board[castling_from - 3] == null &&
          !attacked(them, kings[us]) &&
          !attacked(them, castling_from - 1) &&
          !attacked(them, castling_to)
        ) {
          add_move(board, moves, kings[us], castling_to, BITS.QSIDE_CASTLE)
        }
      }
    }

    /* return all pseudo-legal moves (this includes moves that allow the king
     * to be captured)
     */
    if (!legal) {
      return moves
    }

    /* filter out illegal moves */
    var legal_moves = []
    for (var i = 0, len = moves.length; i < len; i++) {
      make_move(moves[i])
      if (!king_attacked(us)) {
        legal_moves.push(moves[i])
      }
      undo_move()
    }

    return legal_moves
  }

  /* convert a move from 0x88 coordinates to Standard Algebraic Notation
   * (SAN)
   *
   * @param {boolean} sloppy Use the sloppy SAN generator to work around over
   * disambiguation bugs in Fritz and Chessbase.  See below:
   *
   * r1bqkbnr/ppp2ppp/2n5/1B1pP3/4P3/8/PPPP2PP/RNBQK1NR b KQkq - 2 4
   * 4. ... Nge7 is overly disambiguated because the knight on c6 is pinned
   * 4. ... Ne7 is technically the valid SAN
   */
  function move_to_san(move, sloppy) {
    var output = ''

    if (move.flags & BITS.KSIDE_CASTLE) {
      output = 'O-O'
    } else if (move.flags & BITS.QSIDE_CASTLE) {
      output = 'O-O-O'
    } else {
      var disambiguator = get_disambiguator(move, sloppy)

      if (move.piece !== PAWN) {
        output += move.piece.toUpperCase() + disambiguator
      }

      if (move.flags & (BITS.CAPTURE | BITS.EP_CAPTURE)) {
        if (move.piece === PAWN) {
          output += algebraic(move.from)[0]
        }
        output += 'x'
      }

      output += algebraic(move.to)

      if (move.flags & BITS.PROMOTION) {
        output += '=' + move.promotion.toUpperCase()
      }
    }

    make_move(move)
    if (in_check()) {
      if (in_checkmate()) {
        output += '#'
      } else {
        output += '+'
      }
    }
    undo_move()

    return output
  }

  // parses all of the decorators out of a SAN string
  function stripped_san(move) {
    return move.replace(/=/, '').replace(/[+#]?[?!]*$/, '')
  }

  function attacked(color, square) {
    for (var i = SQUARES.a8; i <= SQUARES.h1; i++) {
      /* did we run off the end of the board */
      if (i & 0x88) {
        i += 7
        continue
      }

      /* if empty square or wrong color */
      if (board[i] == null || board[i].color !== color) continue

      var piece = board[i]
      var difference = i - square
      var index = difference + 119

      if (ATTACKS[index] & (1 << SHIFTS[piece.type])) {
        if (piece.type === PAWN) {
          if (difference > 0) {
            if (piece.color === WHITE) return true
          } else {
            if (piece.color === BLACK) return true
          }
          continue
        }

        /* if the piece is a knight or a king */
        if (piece.type === 'n' || piece.type === 'k') return true

        var offset = RAYS[index]
        var j = i + offset

        var blocked = false
        while (j !== square) {
          if (board[j] != null) {
            blocked = true
            break
          }
          j += offset
        }

        if (!blocked) return true
      }
    }

    return false
  }

  function king_attacked(color) {
    return attacked(swap_color(color), kings[color])
  }

  function in_check() {
    return king_attacked(turn)
  }

  function in_checkmate() {
    return in_check() && generate_moves().length === 0
  }

  function in_stalemate() {
    return !in_check() && generate_moves().length === 0
  }

  function insufficient_material() {
    var pieces = {}
    var bishops = []
    var num_pieces = 0
    var sq_color = 0

    for (var i = SQUARES.a8; i <= SQUARES.h1; i++) {
      sq_color = (sq_color + 1) % 2
      if (i & 0x88) {
        i += 7
        continue
      }

      var piece = board[i]
      if (piece) {
        pieces[piece.type] = piece.type in pieces ? pieces[piece.type] + 1 : 1
        if (piece.type === BISHOP) {
          bishops.push(sq_color)
        }
        num_pieces++
      }
    }

    /* k vs. k */
    if (num_pieces === 2) {
      return true
    } else if (
      /* k vs. kn .... or .... k vs. kb */
      num_pieces === 3 &&
      (pieces[BISHOP] === 1 || pieces[KNIGHT] === 1)
    ) {
      return true
    } else if (num_pieces === pieces[BISHOP] + 2) {
      /* kb vs. kb where any number of bishops are all on the same color */
      var sum = 0
      var len = bishops.length
      for (var i = 0; i < len; i++) {
        sum += bishops[i]
      }
      if (sum === 0 || sum === len) {
        return true
      }
    }

    return false
  }

  function in_threefold_repetition() {
    /* TODO: while this function is fine for casual use, a better
     * implementation would use a Zobrist key (instead of FEN). the
     * Zobrist key would be maintained in the make_move/undo_move functions,
     * avoiding the costly that we do below.
     */
    var moves = []
    var positions = {}
    var repetition = false

    while (true) {
      var move = undo_move()
      if (!move) break
      moves.push(move)
    }

    while (true) {
      /* remove the last two fields in the FEN string, they're not needed
       * when checking for draw by rep */
      var fen = generate_fen()
        .split(' ')
        .slice(0, 4)
        .join(' ')

      /* has the position occurred three or move times */
      positions[fen] = fen in positions ? positions[fen] + 1 : 1
      if (positions[fen] >= 3) {
        repetition = true
      }

      if (!moves.length) {
        break
      }
      make_move(moves.pop())
    }

    return repetition
  }

  function push(move) {
    history.push({
      move: move,
      kings: { b: kings.b, w: kings.w },
      turn: turn,
      castling: { b: castling.b, w: castling.w },
      ep_square: ep_square,
      half_moves: half_moves,
      move_number: move_number
    })
  }

  function make_move(move) {
    var us = turn
    var them = swap_color(us)
    push(move)

    board[move.to] = board[move.from]
    board[move.from] = null

    /* if ep capture, remove the captured pawn */
    if (move.flags & BITS.EP_CAPTURE) {
      if (turn === BLACK) {
        board[move.to - 16] = null
      } else {
        board[move.to + 16] = null
      }
    }

    /* if pawn promotion, replace with new piece */
    if (move.flags & BITS.PROMOTION) {
      board[move.to] = { type: move.promotion, color: us }
    }

    /* if we moved the king */
    if (board[move.to].type === KING) {
      kings[board[move.to].color] = move.to

      /* if we castled, move the rook next to the king */
      if (move.flags & BITS.KSIDE_CASTLE) {
        var castling_to = move.to - 1
        var castling_from = move.to + 1
        board[castling_to] = board[castling_from]
        board[castling_from] = null
      } else if (move.flags & BITS.QSIDE_CASTLE) {
        var castling_to = move.to + 1
        var castling_from = move.to - 2
        board[castling_to] = board[castling_from]
        board[castling_from] = null
      }

      /* turn off castling */
      castling[us] = ''
    }

    /* turn off castling if we move a rook */
    if (castling[us]) {
      for (var i = 0, len = ROOKS[us].length; i < len; i++) {
        if (
          move.from === ROOKS[us][i].square &&
          castling[us] & ROOKS[us][i].flag
        ) {
          castling[us] ^= ROOKS[us][i].flag
          break
        }
      }
    }

    /* turn off castling if we capture a rook */
    if (castling[them]) {
      for (var i = 0, len = ROOKS[them].length; i < len; i++) {
        if (
          move.to === ROOKS[them][i].square &&
          castling[them] & ROOKS[them][i].flag
        ) {
          castling[them] ^= ROOKS[them][i].flag
          break
        }
      }
    }

    /* if big pawn move, update the en passant square */
    if (move.flags & BITS.BIG_PAWN) {
      if (turn === 'b') {
        ep_square = move.to - 16
      } else {
        ep_square = move.to + 16
      }
    } else {
      ep_square = EMPTY
    }

    /* reset the 50 move counter if a pawn is moved or a piece is captured */
    if (move.piece === PAWN) {
      half_moves = 0
    } else if (move.flags & (BITS.CAPTURE | BITS.EP_CAPTURE)) {
      half_moves = 0
    } else {
      half_moves++
    }

    if (turn === BLACK) {
      move_number++
    }
    turn = swap_color(turn)
  }

  function undo_move() {
    var old = history.pop()
    if (old == null) {
      return null
    }

    var move = old.move
    kings = old.kings
    turn = old.turn
    castling = old.castling
    ep_square = old.ep_square
    half_moves = old.half_moves
    move_number = old.move_number

    var us = turn
    var them = swap_color(turn)

    board[move.from] = board[move.to]
    board[move.from].type = move.piece // to undo any promotions
    board[move.to] = null

    if (move.flags & BITS.CAPTURE) {
      board[move.to] = { type: move.captured, color: them }
    } else if (move.flags & BITS.EP_CAPTURE) {
      var index
      if (us === BLACK) {
        index = move.to - 16
      } else {
        index = move.to + 16
      }
      board[index] = { type: PAWN, color: them }
    }

    if (move.flags & (BITS.KSIDE_CASTLE | BITS.QSIDE_CASTLE)) {
      var castling_to, castling_from
      if (move.flags & BITS.KSIDE_CASTLE) {
        castling_to = move.to + 1
        castling_from = move.to - 1
      } else if (move.flags & BITS.QSIDE_CASTLE) {
        castling_to = move.to - 2
        castling_from = move.to + 1
      }

      board[castling_to] = board[castling_from]
      board[castling_from] = null
    }

    return move
  }

  /* this function is used to uniquely identify ambiguous moves */
  function get_disambiguator(move, sloppy) {
    var moves = generate_moves({ legal: !sloppy })

    var from = move.from
    var to = move.to
    var piece = move.piece

    var ambiguities = 0
    var same_rank = 0
    var same_file = 0

    for (var i = 0, len = moves.length; i < len; i++) {
      var ambig_from = moves[i].from
      var ambig_to = moves[i].to
      var ambig_piece = moves[i].piece

      /* if a move of the same piece type ends on the same to square, we'll
       * need to add a disambiguator to the algebraic notation
       */
      if (piece === ambig_piece && from !== ambig_from && to === ambig_to) {
        ambiguities++

        if (rank(from) === rank(ambig_from)) {
          same_rank++
        }

        if (file(from) === file(ambig_from)) {
          same_file++
        }
      }
    }

    if (ambiguities > 0) {
      /* if there exists a similar moving piece on the same rank and file as
       * the move in question, use the square as the disambiguator
       */
      if (same_rank > 0 && same_file > 0) {
        return algebraic(from)
      } else if (same_file > 0) {
        /* if the moving piece rests on the same file, use the rank symbol as the
         * disambiguator
         */
        return algebraic(from).charAt(1)
      } else {
        /* else use the file symbol */
        return algebraic(from).charAt(0)
      }
    }

    return ''
  }

  function ascii() {
    var s = '   +------------------------+\n'
    for (var i = SQUARES.a8; i <= SQUARES.h1; i++) {
      /* display the rank */
      if (file(i) === 0) {
        s += ' ' + '87654321'[rank(i)] + ' |'
      }

      /* empty piece */
      if (board[i] == null) {
        s += ' . '
      } else {
        var piece = board[i].type
        var color = board[i].color
        var symbol = color === WHITE ? piece.toUpperCase() : piece.toLowerCase()
        s += ' ' + symbol + ' '
      }

      if ((i + 1) & 0x88) {
        s += '|\n'
        i += 8
      }
    }
    s += '   +------------------------+\n'
    s += '     a  b  c  d  e  f  g  h\n'

    return s
  }

  // convert a move from Standard Algebraic Notation (SAN) to 0x88 coordinates
  function move_from_san(move, sloppy) {
    // strip off any move decorations: e.g Nf3+?!
    var clean_move = stripped_san(move)

    // if we're using the sloppy parser run a regex to grab piece, to, and from
    // this should parse invalid SAN like: Pe2-e4, Rc1c4, Qf3xf7
    if (sloppy) {
      var matches = clean_move.match(
        /([pnbrqkPNBRQK])?([a-h][1-8])x?-?([a-h][1-8])([qrbnQRBN])?/
      )
      if (matches) {
        var piece = matches[1]
        var from = matches[2]
        var to = matches[3]
        var promotion = matches[4]
      }
    }

    var moves = generate_moves()
    for (var i = 0, len = moves.length; i < len; i++) {
      // try the strict parser first, then the sloppy parser if requested
      // by the user
      if (
        clean_move === stripped_san(move_to_san(moves[i])) ||
        (sloppy && clean_move === stripped_san(move_to_san(moves[i], true)))
      ) {
        return moves[i]
      } else {
        if (
          matches &&
          (!piece || piece.toLowerCase() == moves[i].piece) &&
          SQUARES[from] == moves[i].from &&
          SQUARES[to] == moves[i].to &&
          (!promotion || promotion.toLowerCase() == moves[i].promotion)
        ) {
          return moves[i]
        }
      }
    }

    return null
  }

  /*****************************************************************************
   * UTILITY FUNCTIONS
   ****************************************************************************/
  function rank(i) {
    return i >> 4
  }

  function file(i) {
    return i & 15
  }

  function algebraic(i) {
    var f = file(i),
      r = rank(i)
    return 'abcdefgh'.substring(f, f + 1) + '87654321'.substring(r, r + 1)
  }

  function swap_color(c) {
    return c === WHITE ? BLACK : WHITE
  }

  function is_digit(c) {
    return '0123456789'.indexOf(c) !== -1
  }

  /* pretty = external move object */
  function make_pretty(ugly_move) {
    var move = clone(ugly_move)
    move.san = move_to_san(move, false)
    move.to = algebraic(move.to)
    move.from = algebraic(move.from)

    var flags = ''

    for (var flag in BITS) {
      if (BITS[flag] & move.flags) {
        flags += FLAGS[flag]
      }
    }
    move.flags = flags

    return move
  }

  function clone(obj) {
    var dupe = obj instanceof Array ? [] : {}

    for (var property in obj) {
      if (typeof property === 'object') {
        dupe[property] = clone(obj[property])
      } else {
        dupe[property] = obj[property]
      }
    }

    return dupe
  }

  function trim(str) {
    return str.replace(/^\s+|\s+$/g, '')
  }

  /*****************************************************************************
   * DEBUGGING UTILITIES
   ****************************************************************************/
  function perft(depth) {
    var moves = generate_moves({ legal: false })
    var nodes = 0
    var color = turn

    for (var i = 0, len = moves.length; i < len; i++) {
      make_move(moves[i])
      if (!king_attacked(color)) {
        if (depth - 1 > 0) {
          var child_nodes = perft(depth - 1)
          nodes += child_nodes
        } else {
          nodes++
        }
      }
      undo_move()
    }

    return nodes
  }

  return {
    // added for Schess: fast move generation for the bot
    fast_moves: generate_moves,
    fast_make: make_move,
    fast_undo: undo_move,

    /***************************************************************************
     * PUBLIC CONSTANTS (is there a better way to do this?)
     **************************************************************************/
    WHITE: WHITE,
    BLACK: BLACK,
    PAWN: PAWN,
    KNIGHT: KNIGHT,
    BISHOP: BISHOP,
    ROOK: ROOK,
    QUEEN: QUEEN,
    KING: KING,
    SQUARES: (function() {
      /* from the ECMA-262 spec (section 12.6.4):
       * "The mechanics of enumerating the properties ... is
       * implementation dependent"
       * so: for (var sq in SQUARES) { keys.push(sq); } might not be
       * ordered correctly
       */
      var keys = []
      for (var i = SQUARES.a8; i <= SQUARES.h1; i++) {
        if (i & 0x88) {
          i += 7
          continue
        }
        keys.push(algebraic(i))
      }
      return keys
    })(),
    FLAGS: FLAGS,

    /***************************************************************************
     * PUBLIC API
     **************************************************************************/
    load: function(fen) {
      return load(fen)
    },

    reset: function() {
      return reset()
    },

    moves: function(options) {
      /* The internal representation of a chess move is in 0x88 format, and
       * not meant to be human-readable.  The code below converts the 0x88
       * square coordinates to algebraic coordinates.  It also prunes an
       * unnecessary move keys resulting from a verbose call.
       */

      var ugly_moves = generate_moves(options)
      var moves = []

      for (var i = 0, len = ugly_moves.length; i < len; i++) {
        /* does the user want a full move object (most likely not), or just
         * SAN
         */
        if (
          typeof options !== 'undefined' &&
          'verbose' in options &&
          options.verbose
        ) {
          moves.push(make_pretty(ugly_moves[i]))
        } else {
          moves.push(move_to_san(ugly_moves[i], false))
        }
      }

      return moves
    },

    in_check: function() {
      return in_check()
    },

    in_checkmate: function() {
      return in_checkmate()
    },

    in_stalemate: function() {
      return in_stalemate()
    },

    in_draw: function() {
      return (
        half_moves >= 100 ||
        in_stalemate() ||
        insufficient_material() ||
        in_threefold_repetition()
      )
    },

    insufficient_material: function() {
      return insufficient_material()
    },

    in_threefold_repetition: function() {
      return in_threefold_repetition()
    },

    game_over: function() {
      return (
        half_moves >= 100 ||
        in_checkmate() ||
        in_stalemate() ||
        insufficient_material() ||
        in_threefold_repetition()
      )
    },

    validate_fen: function(fen) {
      return validate_fen(fen)
    },

    fen: function() {
      return generate_fen()
    },

    board: function() {
      var output = [],
        row = []

      for (var i = SQUARES.a8; i <= SQUARES.h1; i++) {
        if (board[i] == null) {
          row.push(null)
        } else {
          row.push({ type: board[i].type, color: board[i].color })
        }
        if ((i + 1) & 0x88) {
          output.push(row)
          row = []
          i += 8
        }
      }

      return output
    },

    pgn: function(options) {
      /* using the specification from http://www.chessclub.com/help/PGN-spec
       * example for html usage: .pgn({ max_width: 72, newline_char: "<br />" })
       */
      var newline =
        typeof options === 'object' && typeof options.newline_char === 'string'
          ? options.newline_char
          : '\n'
      var max_width =
        typeof options === 'object' && typeof options.max_width === 'number'
          ? options.max_width
          : 0
      var result = []
      var header_exists = false

      /* add the PGN header headerrmation */
      for (var i in header) {
        /* TODO: order of enumerated properties in header object is not
         * guaranteed, see ECMA-262 spec (section 12.6.4)
         */
        result.push('[' + i + ' "' + header[i] + '"]' + newline)
        header_exists = true
      }

      if (header_exists && history.length) {
        result.push(newline)
      }

      /* pop all of history onto reversed_history */
      var reversed_history = []
      while (history.length > 0) {
        reversed_history.push(undo_move())
      }

      var moves = []
      var move_string = ''

      /* build the list of moves.  a move_string looks like: "3. e3 e6" */
      while (reversed_history.length > 0) {
        var move = reversed_history.pop()

        /* if the position started with black to move, start PGN with 1. ... */
        if (!history.length && move.color === 'b') {
          move_string = move_number + '. ...'
        } else if (move.color === 'w') {
          /* store the previous generated move_string if we have one */
          if (move_string.length) {
            moves.push(move_string)
          }
          move_string = move_number + '.'
        }

        move_string = move_string + ' ' + move_to_san(move, false)
        make_move(move)
      }

      /* are there any other leftover moves? */
      if (move_string.length) {
        moves.push(move_string)
      }

      /* is there a result? */
      if (typeof header.Result !== 'undefined') {
        moves.push(header.Result)
      }

      /* history should be back to what is was before we started generating PGN,
       * so join together moves
       */
      if (max_width === 0) {
        return result.join('') + moves.join(' ')
      }

      /* wrap the PGN output at max_width */
      var current_width = 0
      for (var i = 0; i < moves.length; i++) {
        /* if the current move will push past max_width */
        if (current_width + moves[i].length > max_width && i !== 0) {
          /* don't end the line with whitespace */
          if (result[result.length - 1] === ' ') {
            result.pop()
          }

          result.push(newline)
          current_width = 0
        } else if (i !== 0) {
          result.push(' ')
          current_width++
        }
        result.push(moves[i])
        current_width += moves[i].length
      }

      return result.join('')
    },

    load_pgn: function(pgn, options) {
      // allow the user to specify the sloppy move parser to work around over
      // disambiguation bugs in Fritz and Chessbase
      var sloppy =
        typeof options !== 'undefined' && 'sloppy' in options
          ? options.sloppy
          : false

      function mask(str) {
        return str.replace(/\\/g, '\\')
      }

      function has_keys(object) {
        for (var key in object) {
          return true
        }
        return false
      }

      function parse_pgn_header(header, options) {
        var newline_char =
          typeof options === 'object' &&
          typeof options.newline_char === 'string'
            ? options.newline_char
            : '\r?\n'
        var header_obj = {}
        var headers = header.split(new RegExp(mask(newline_char)))
        var key = ''
        var value = ''

        for (var i = 0; i < headers.length; i++) {
          key = headers[i].replace(/^\[([A-Z][A-Za-z]*)\s.*\]$/, '$1')
          value = headers[i].replace(/^\[[A-Za-z]+\s"(.*)"\]$/, '$1')
          if (trim(key).length > 0) {
            header_obj[key] = value
          }
        }

        return header_obj
      }

      var newline_char =
        typeof options === 'object' && typeof options.newline_char === 'string'
          ? options.newline_char
          : '\r?\n'

      // RegExp to split header. Takes advantage of the fact that header and movetext
      // will always have a blank line between them (ie, two newline_char's).
      // With default newline_char, will equal: /^(\[((?:\r?\n)|.)*\])(?:\r?\n){2}/
      var header_regex = new RegExp(
        '^(\\[((?:' +
          mask(newline_char) +
          ')|.)*\\])' +
          '(?:' +
          mask(newline_char) +
          '){2}'
      )

      // If no header given, begin with moves.
      var header_string = header_regex.test(pgn)
        ? header_regex.exec(pgn)[1]
        : ''

      // Put the board in the starting position
      reset()

      /* parse PGN header */
      var headers = parse_pgn_header(header_string, options)
      for (var key in headers) {
        set_header([key, headers[key]])
      }

      /* load the starting position indicated by [Setup '1'] and
       * [FEN position] */
      if (headers['SetUp'] === '1') {
        if (!('FEN' in headers && load(headers['FEN'], true))) {
          // second argument to load: don't clear the headers
          return false
        }
      }

      /* delete header to get the moves */
      var ms = pgn
        .replace(header_string, '')
        .replace(new RegExp(mask(newline_char), 'g'), ' ')

      /* delete comments */
      ms = ms.replace(/(\{[^}]+\})+?/g, '')

      /* delete recursive annotation variations */
      var rav_regex = /(\([^\(\)]+\))+?/g
      while (rav_regex.test(ms)) {
        ms = ms.replace(rav_regex, '')
      }

      /* delete move numbers */
      ms = ms.replace(/\d+\.(\.\.)?/g, '')

      /* delete ... indicating black to move */
      ms = ms.replace(/\.\.\./g, '')

      /* delete numeric annotation glyphs */
      ms = ms.replace(/\$\d+/g, '')

      /* trim and get array of moves */
      var moves = trim(ms).split(new RegExp(/\s+/))

      /* delete empty entries */
      moves = moves
        .join(',')
        .replace(/,,+/g, ',')
        .split(',')
      var move = ''

      for (var half_move = 0; half_move < moves.length - 1; half_move++) {
        move = move_from_san(moves[half_move], sloppy)

        /* move not possible! (don't clear the board to examine to show the
         * latest valid position)
         */
        if (move == null) {
          return false
        } else {
          make_move(move)
        }
      }

      /* examine last move */
      move = moves[moves.length - 1]
      if (POSSIBLE_RESULTS.indexOf(move) > -1) {
        if (has_keys(header) && typeof header.Result === 'undefined') {
          set_header(['Result', move])
        }
      } else {
        move = move_from_san(move, sloppy)
        if (move == null) {
          return false
        } else {
          make_move(move)
        }
      }
      return true
    },

    header: function() {
      return set_header(arguments)
    },

    ascii: function() {
      return ascii()
    },

    turn: function() {
      return turn
    },

    move: function(move, options) {
      /* The move function can be called with in the following parameters:
       *
       * .move('Nxb7')      <- where 'move' is a case-sensitive SAN string
       *
       * .move({ from: 'h7', <- where the 'move' is a move object (additional
       *         to :'h8',      fields are ignored)
       *         promotion: 'q',
       *      })
       */

      // allow the user to specify the sloppy move parser to work around over
      // disambiguation bugs in Fritz and Chessbase
      var sloppy =
        typeof options !== 'undefined' && 'sloppy' in options
          ? options.sloppy
          : false

      var move_obj = null

      if (typeof move === 'string') {
        move_obj = move_from_san(move, sloppy)
      } else if (typeof move === 'object') {
        var moves = generate_moves()

        /* convert the pretty move object to an ugly move object */
        for (var i = 0, len = moves.length; i < len; i++) {
          if (
            move.from === algebraic(moves[i].from) &&
            move.to === algebraic(moves[i].to) &&
            (!('promotion' in moves[i]) ||
              move.promotion === moves[i].promotion)
          ) {
            move_obj = moves[i]
            break
          }
        }
      }

      /* failed to find move */
      if (!move_obj) {
        return null
      }

      /* need to make a copy of move because we can't generate SAN after the
       * move is made
       */
      var pretty_move = make_pretty(move_obj)

      make_move(move_obj)

      return pretty_move
    },

    undo: function() {
      var move = undo_move()
      return move ? make_pretty(move) : null
    },

    clear: function() {
      return clear()
    },

    put: function(piece, square) {
      return put(piece, square)
    },

    get: function(square) {
      return get(square)
    },

    remove: function(square) {
      return remove(square)
    },

    perft: function(depth) {
      return perft(depth)
    },

    square_color: function(square) {
      if (square in SQUARES) {
        var sq_0x88 = SQUARES[square]
        return (rank(sq_0x88) + file(sq_0x88)) % 2 === 0 ? 'light' : 'dark'
      }

      return null
    },

    history: function(options) {
      var reversed_history = []
      var move_history = []
      var verbose =
        typeof options !== 'undefined' &&
        'verbose' in options &&
        options.verbose

      while (history.length > 0) {
        reversed_history.push(undo_move())
      }

      while (reversed_history.length > 0) {
        var move = reversed_history.pop()
        if (verbose) {
          move_history.push(make_pretty(move))
        } else {
          move_history.push(move_to_san(move))
        }
        make_move(move)
      }

      return move_history
    }
  }
}

/* export Chess object if using node or any other CommonJS compatible
 * environment */
if (typeof exports !== 'undefined') exports.Chess = Chess
/* export Chess object for any RequireJS compatible environment */
if (typeof define !== 'undefined')
  define(function() {
    return Chess
  })

// ======================================================================
// 2. PIECE PICTURES
// ======================================================================

// Piece pictures.
// cburnett pieces by Colin M.L. Burnett (GPLv2+), from lichess-org/lila
const SVG = {"wp":"pieces/lichess/wp.svg","wn":"pieces/lichess/wn.svg","wb":"pieces/lichess/wb.svg","wr":"pieces/lichess/wr.svg","wq":"pieces/lichess/wq.svg","wk":"pieces/lichess/wk.svg","bp":"pieces/lichess/bp.svg","bn":"pieces/lichess/bn.svg","bb":"pieces/lichess/bb.svg","br":"pieces/lichess/br.svg","bq":"pieces/lichess/bq.svg","bk":"pieces/lichess/bk.svg"};
// merida pieces by Armando Hernandez Marroquin (GPLv2+), from lichess-org/lila
const MERIDA = {"wp":"pieces/merida/wp.svg","wn":"pieces/merida/wn.svg","wb":"pieces/merida/wb.svg","wr":"pieces/merida/wr.svg","wq":"pieces/merida/wq.svg","wk":"pieces/merida/wk.svg","bp":"pieces/merida/bp.svg","bn":"pieces/merida/bn.svg","bb":"pieces/merida/bb.svg","br":"pieces/merida/br.svg","bq":"pieces/merida/bq.svg","bk":"pieces/merida/bk.svg"};

// ======================================================================
// 3. BOARD, BOT, CLOCKS AND FRIEND PLAY
// ======================================================================

// Board, moves, bot, clocks, friend play and settings.

// Shorthand: find an element by its id.
const $ = (id) => document.getElementById(id);
if (!window.Chess) {
  document.body.textContent = "Chess rules didn't load. Check your internet and reload.";
}
// The rules engine holds the current position.
const game = new Chess(),
  G = { p: 'p', n: 'n', b: 'b', r: 'r', q: 'q', k: 'k' };
// --- Sound ---
let ac;
const buffers = {};
// Adds a script file to the page once, and resolves when it has loaded.
const loading = {};
function loadScript(src) {
  return (
    loading[src] ||
    (loading[src] = new Promise((done, fail) => {
      const tag = document.createElement('script');
      tag.src = src;
      tag.onload = done;
      tag.onerror = () => {
        delete loading[src];
        tag.remove();
        fail(new Error('Could not load ' + src));
      };
      document.head.append(tag);
    }))
  );
}
// fetch the sounds after the page has appeared
const SOUNDS = {"wood":["sounds/wood-move.wav","sounds/wood-capture.wav"],"sfx":["sounds/sfx-move.mp3","sounds/sfx-capture.mp3"]};
function sound(capture) {
  // Chess.com has its own file for each kind of event
  if ($('sound').value === 'cc') return play(cc(capture ? 'capture' : 'move-self'));
  const set = SOUNDS[$('sound').value];
  if (set) return play(set[capture ? 1 : 0]);
}
const cc = (name) => `sounds/cc-${name}.mp3`;
// Plays one of the Chess.com sounds, if that set is chosen.
function chesscom(name) {
  if ($('sound').value !== 'cc') return false;
  play(cc(name));
  return true;
}
async function play(src) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    await ac.resume();
    buffers[src] =
      buffers[src] ||
      (await ac.decodeAudioData(
        await (await fetch(src)).arrayBuffer(),
      ));
    const n = ac.createBufferSource();
    n.buffer = buffers[src];
    n.connect(ac.destination);
    n.start();
  } catch (e) {
    console.warn(e);
  }
}
// Check, checkmate and wrong-square sounds, made in the browser (no files needed).
function fx(kind) {
  if (!$('sound').value) return;
  if (kind === 'illegal' && chesscom('illegal')) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
    // [pitch, start, length] of each note
    const [wave, notes] = {
      check: ['square', [[880, 0.05, 0.14], [1320, 0.22, 0.3]]],
      mate: ['triangle', [[523, 0, 0.18], [659, 0.16, 0.18], [784, 0.32, 0.18], [1047, 0.48, 0.5]]],
      illegal: ['square', [[160, 0, 0.09], [120, 0.11, 0.16]]],
    }[kind];
    for (const [pitch, at, length] of notes) {
      const o = ac.createOscillator(),
        g = ac.createGain(),
        t = ac.currentTime + at;
      o.type = wave;
      o.frequency.value = pitch;
      g.gain.setValueAtTime(kind === 'mate' ? 0.3 : 0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + length);
      o.connect(g).connect(ac.destination);
      o.start(t);
      o.stop(t + length);
    }
  } catch (e) {
    console.warn(e);
  }
}
function moveSound(san, mine = true) {
  if (
    chesscom(
      san.includes('#') ? 'game-end'
        : san.includes('+') ? 'move-check'
          : san.includes('=') ? 'promote'
            : san.startsWith('O-O') ? 'castle'
              : san.includes('x') ? 'capture'
                : mine ? 'move-self' : 'move-opponent',
    )
  )
    return;
  if (san.includes('#')) fx('mate');
  else if (san.includes('+')) {
    sound(san.includes('x'));
    fx('check');
  }
  else sound(san.includes('x'));
}
// Text symbols and point values for each piece type.
const ICON = { p: '♟\uFE0E', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
// --- Game state ---
let me = 'w',
  playing = false,
  sel = null,
  last = null,
  timer,
  view = null,
  flip = false,
  over = null,
  clock = { w: 0, b: 0 },
  stamp = Date.now(),
  heard = 0,
  audio,
  inc = 0,
  from = null,
  times = [],
  moved = Date.now(),
  replay;

// Redraws the board, move list and status line.
function draw() {
  const b = $('board');
  b.innerHTML = '';
  let pos = game,
    lm = last;
  if (view !== null) {
    pos = new Chess();
    const h = game.history({ verbose: true });
    h.slice(0, view).forEach((m) => pos.move(m));
    lm = h[view - 1];
  }
  const can = sel ? legal(sel).map((m) => m.to) : [];
  for (let i = 0; i < 64; i++) {
    const j = (me === 'w') !== flip ? i : 63 - i,
      r = Math.floor(j / 8),
      f = j % 8,
      s = 'abcdefgh'[f] + (8 - r),
      p = pos.get(s);
    const e = document.createElement('button');
    e.className =
      'sq' +
      ((r + f) % 2 ? ' d' : '') +
      (p && p.color === 'w' ? ' w' : '') +
      (s === sel ? ' sel' : '') +
      (lm && (s === lm.from || s === lm.to) ? ' last' : '') +
      ($('hints').checked && can.includes(s) ? ' can' : '');
    const sh = $('shape').value;
    if (p) {
      e.innerHTML =
        '<img alt="" draggable="false" src="' + (sh === 'merida' ? MERIDA : SVG)[p.color + p.type] + '">';
      e.classList.add(sh);
    }
    e.setAttribute('aria-label', s + (p ? ' ' + p.color + ' ' + p.type : ''));
    e.dataset.s = s;
    if (i % 8 === 0) e.dataset.rank = 8 - r;
    if (i > 55) e.dataset.file = 'abcdefgh'[f];
    e.onclick = () => click(s);
    b.appendChild(e);
  }
  $('status').textContent = over
    ? over
    : game.in_checkmate()
      ? game.turn() === me
        ? 'Checkmate. Bot wins.'
        : 'Checkmate. You win!'
      : game.game_over()
        ? 'Draw'
        : game.turn() === me
          ? game.in_check()
            ? 'Check! Your move'
            : 'Your move'
          : 'Bot is thinking…';
  const h = game.history();
  const list = $('moves'),
    cur = view ?? h.length;
  list.innerHTML = '';
  h.forEach((m, i) => {
    if (i % 2 === 0) {
      const n = document.createElement('span');
      n.textContent = i / 2 + 1 + '.';
      list.appendChild(n);
    }
    const x = document.createElement('button'),
      icon = { N: '♞', B: '♝', R: '♜', Q: '♛', K: '♚' }[m[0]];
    x.textContent = icon ? icon + ' ' + m.slice(1) : m;
    if (i === cur - 1) x.className = 'cur';
    x.onclick = () => go(i + 1);
    list.appendChild(x);
  });
  if (view === null) list.scrollTop = list.scrollHeight;
  $('opening').textContent = opening();
  const left = { w: { p: 8, n: 2, b: 2, r: 2, q: 1 }, b: { p: 8, n: 2, b: 2, r: 2, q: 1 } };
  pos
    .board()
    .flat()
    .forEach((x) => {
      if (x && x.type !== 'k') left[x.color][x.type]--;
    });
  const lost = (c) =>
    Object.entries(left[c])
      .map(([t, n]) => ICON[t].repeat(Math.max(0, n)))
      .join('');
  $('taken').textContent =
    (myName() || 'You') + ' took: ' + lost(me === 'w' ? 'b' : 'w') +
    '\n' + rivalName() + ' took: ' + lost(me);
  if (h.length > heard) moveSound(h[h.length - 1], game.turn() !== me);
  heard = h.length;
  if (typeof arrows !== 'undefined') paint();
  showClock();
  $('status').textContent = named($('status').textContent);
}
// A square was tapped: select a piece or make a move.
function click(s) {
  if (!playing && game.get(s)?.color === 'w') start('w');
  if (!playing || over || view !== null || game.game_over()) return;
  if (lost) return; // waiting for the friend to reconnect
  tick();
  if (over) return;
  const p = game.get(s);
  // your own pieces can be selected on either turn, to see where they can go
  if (p && p.color === me) {
    sel = s;
    return draw();
  }
  if (!sel) return;
  if (game.turn() !== me) {
    sel = null;
    fx('illegal');
    return draw();
  }
  const m = game.move({ from: sel, to: s, promotion: $('promo').value });
  sel = null;
  if (m && net) {
    conn.send({
      t: 'move',
      from: m.from,
      to: m.to,
      promotion: m.promotion,
      clock: clock[me] + inc * 1000,
    });
  }
  if (m) {
    times[game.history().length - 1] = (Date.now() - moved) / 1000;
    moved = Date.now();
    last = m;
    clock[me] += inc * 1000;
    draw();
    botTurn();
  } else {
    fx('illegal');
    draw();
  }
}
// Where the piece on a square could move, even when it is the other side's turn.
function legal(square) {
  const p = game.get(square);
  if (!p) return [];
  if (p.color === game.turn()) return game.moves({ square, verbose: true });
  const f = game.fen().split(' ');
  f[1] = p.color;
  f[3] = '-';
  return new Chess(f.join(' ')).moves({ square, verbose: true });
}
// score from the side to move
// --- Bot ---
// Rates the position for the side to move: material plus a bonus for the centre.
function score() {
  let t = 0;
  game.board().forEach((row, r) =>
    row.forEach((p, f) => {
      if (!p) return;
      const centre =
        p.type === 'n' || p.type === 'p' || p.type === 'b'
          ? (7 - Math.abs(3.5 - r) - Math.abs(3.5 - f)) * 5
          : 0;
      t += (VAL[p.type] + centre) * (p.color === game.turn() ? 1 : -1);
    }),
  );
  return t;
}
// Captures are searched first, which lets the search skip more branches.
const gain = (m) => (m.captured ? 10 * VAL[m.captured] - VAL[m.piece] + 10000 : 0);
// Looks d moves ahead (alpha-beta search).
function search(d, a, b) {
  if (!d) return game.in_check() && game.in_checkmate() ? -100000 : score();
  const ms = game.fast_moves();
  if (!ms.length) return game.in_check() ? -100000 - d : 0;
  ms.sort((x, y) => gain(y) - gain(x));
  for (const m of ms) {
    game.fast_make(m);
    const v = -search(d - 1, -b, -a);
    game.fast_undo();
    if (v >= b) return b;
    if (v > a) a = v;
  }
  return a;
}
// Picks and plays the bot move. Lower ratings add more randomness.
function botTurn() {
  if (net || over || game.game_over()) return;
  timer = setTimeout(() => {
    const elo = +$('level').value,
      depth = elo < 400 ? 1 : elo < 900 ? 2 : 3;
    const randomMove = Math.random() < (600 - elo) / 600;
    let best,
      top = -Infinity;
    for (const m of game.moves()) {
      game.move(m);
      const v = randomMove
        ? Math.random()
        : -search(depth - 1, -Infinity, Infinity) + Math.random() * (10 + (1200 - elo) / 6);
      game.undo();
      if (v > top) {
        top = v;
        best = m;
      }
    }
    tick();
    if (over) return;
    last = game.move(best);
    times[game.history().length - 1] = (Date.now() - moved) / 1000;
    moved = Date.now();
    clock[last.color] += inc * 1000;
    draw();
  }, 80);
}
// --- Starting, undoing and clocks ---
function start(c) {
  clearTimeout(timer);
  game.reset();
  over = view = null;
  flip = false;
  heard = 0;
  stamp = moved = Date.now();
  times = [];
  clearInterval(replay);
  clock.w = clock.b = $('time').value * 60000;
  me = c;
  playing = true;
  sel = last = null;
  $('menu').style.display = 'none';
  $('game').hidden = false;
  draw();
  chesscom('game-start');
  if (c === 'b') botTurn();
}
// show the chosen bot strength
$('level').oninput = () => {
  $('elo').textContent = $('level').value + ' · ' + botName();
};
$('asW').onclick = () => start('w');
$('asB').onclick = () => start('b');
$('undo').onclick = () => {
  if (over || game.turn() !== me || game.history().length < 2) return;
  game.undo();
  game.undo();
  sel = last = view = null;
  heard = game.history().length;
  draw();
};
$('back').onclick = () => {
  clearTimeout(timer);
  playing = false;
  over = view = null;
  flip = false;
  heard = 0;
  game.reset();
  me = 'w';
  sel = last = null;
  $('menu').style.display = 'grid';
  $('game').hidden = true;
  draw();
};
draw();
// Writes the remaining time as text.
function showClock() {
  const two = (n) => String(n).padStart(2, '0');
  const f = (t) => {
    const x = Math.floor(t / 1000),
      h = Math.floor(x / 3600),
      m = Math.floor(x / 60) % 60;
    return (h ? h + ':' + two(m) : m) + ':' + two(x % 60);
  };
  $('clock').textContent = +$('time').value
    ? 'You ' + f(clock[me]) + (net ? ' | Friend ' : ' | Bot ') + f(clock[me === 'w' ? 'b' : 'w'])
    : '';
}
function finish(text) {
  chesscom('game-end');
  over = text;
  sel = null;
  clearTimeout(timer);
  draw();
}
// Counts the clock down and ends the game on time out.
function tick() {
  const now = Date.now(),
    gone = now - stamp;
  stamp = now;
  if (lost) return; // clocks are paused while reconnecting
  if (!playing || over || game.game_over() || !+$('time').value || !game.history().length) return;
  const c = game.turn();
  const had = clock[c];
  clock[c] = Math.max(0, clock[c] - gone);
  if (c === me && had > 10000 && clock[c] <= 10000) chesscom('tenseconds');
  if (net && !clock[c]) {
    if (c !== me) return showClock();
    conn.send((ending = { t: 'flag' }));
  }
  if (!clock[c]) finish(
      c === me
        ? `Time out. ${net ? 'Friend' : 'Bot'} wins.`
        : `${net ? 'Friend' : 'Bot'} ran out of time. You win!`,
    );
  else showClock();
}
setInterval(tick, 200);
// Jumps to move number n when looking back through a game.
function go(n) {
  const len = game.history().length;
  n = Math.max(0, Math.min(len, n));
  if (n && n !== (view ?? len)) moveSound(game.history()[n - 1], (n % 2 ? 'w' : 'b') === me);
  view = n === len ? null : n;
  sel = null;
  draw();
}
$('first').onclick = () => go(0);
$('prev').onclick = () => go((view ?? game.history().length) - 1);
$('next').onclick = () => go((view ?? game.history().length) + 1);
$('end').onclick = () => go(game.history().length);
document.onkeydown = (e) => {
  if (!playing || e.target.matches('input,select')) return;
  const k = { ArrowLeft: 'prev', ArrowRight: 'next', ArrowUp: 'first', ArrowDown: 'end' }[e.key];
  if (k) {
    e.preventDefault();
    $(k).onclick();
  }
};
$('flip').onclick = () => {
  flip = !flip;
  draw();
};
$('resign').onclick = () => {
  if (!over && !game.game_over()) finish('You resigned. Bot wins.');
};
$('offer').onclick = () => {
  if (over || game.game_over() || game.turn() !== me) return;
  if (game.history().length >= 20 && -score() <= 50) finish('Draw agreed');
  else $('status').textContent = 'Bot declined the draw. Your move.';
};
$('rematch').onclick = () => {
  if (!net) return start(me === 'w' ? 'b' : 'w');
  if (running() || asked || friendGone || !conn?.open) return;
  asked = true;
  conn.send({ t: 'rematch', rating: myRating() });
  rematch();
};
$('vsbot').onclick = () => {
  if (conn?.open) conn.send({ t: 'bye' });
  const colour = me;
  // a short pause lets the goodbye reach the friend before the link closes
  setTimeout(() => $(colour === 'w' ? 'asW' : 'asB').onclick(), 150);
};
$('pgn').onclick = () => {
  navigator.clipboard
    ?.writeText(fullPgn())
    .then(() => ($('pgn').textContent = 'Copied'))
    .catch(() => {});
  setTimeout(() => ($('pgn').textContent = 'Share'), 1500);
};
// --- Dragging pieces ---
let ghost = null,
  sx = 0,
  sy = 0;
const squareAt = (e) => document.elementFromPoint(e.clientX, e.clientY)?.closest('.sq')?.dataset.s;
function drop() {
  ghost?.remove();
  ghost = null;
  document.querySelector('.lift')?.classList.remove('lift');
  from = null;
}
$('board').onpointerdown = (e) => {
  if (e.button) return;
  if (arrows.length) {
    arrows = [];
    paint();
  }
  const q = e.target.closest('.sq')?.dataset.s,
    p = q && game.get(q);
  if (!p || over || view !== null || p.color !== (playing ? me : 'w')) return;
  from = q;
  sx = e.clientX;
  sy = e.clientY;
};
document.onpointermove = (e) => {
  if (!from) return;
  if (!ghost) {
    if (Math.hypot(e.clientX - sx, e.clientY - sy) < 5) return;
    sel = null;
    click(from);
    const el = $('board').querySelector('[data-s=' + from + ']'),
      box = el.getBoundingClientRect();
    ghost = el.cloneNode(true);
    ghost.classList.remove('sel', 'last');
    ghost.classList.add('ghost');
    ghost.style.width = ghost.style.height = box.width + 'px';
    ghost.style.fontSize = getComputedStyle(el).fontSize;
    document.body.appendChild(ghost);
    el.classList.add('lift');
  }
  ghost.style.left = e.clientX + 'px';
  ghost.style.top = e.clientY + 'px';
};
document.onpointerup = (e) => {
  if (!ghost) {
    from = null;
    return;
  }
  const f = from,
    to = squareAt(e);
  drop();
  if (!to || to === f) return;
  if (game.turn() === me && game.moves({ square: f, verbose: true }).some((m) => m.to === to))
    return click(to);
  const bad = $('board').querySelector('[data-s=' + to + ']');
  bad.classList.add('bad');
  fx('illegal');
  setTimeout(() => bad.classList.remove('bad'), 600);
  $('status').textContent = game.turn() === me ? 'Illegal move' : 'Wait for your turn';
};
document.onpointercancel = drop;
// --- Time control buttons ---
[
  ['🚀 Bullet', ['1', '1+1', '2+1']],
  ['⚡ Blitz', ['3', '3+2', '5']],
  ['⏱ Rapid', ['10', '10+5', '15+10']],
  ['☀ Daily', ['1440', '4320', '10080']],
  ['∞ Casual', ['0']],
].forEach(([name, list]) => {
  const h = document.createElement('p'),
    row = document.createElement('div');
  h.textContent = name;
  row.className = 'row';
  list.forEach((v) => {
    const [m, i = 0] = v.split('+').map(Number),
      btn = document.createElement('button');
    btn.className = 'b' + (v === '5' ? ' on' : '');
    btn.textContent = !m
      ? 'No limit'
      : m >= 1440
        ? m / 1440 + (m > 1440 ? ' days' : ' day')
        : i
          ? m + ' + ' + i
          : m + ' min';
    btn.onclick = () => {
      $('time').value = m;
      inc = i;
      document.querySelector('#times .on')?.classList.remove('on');
      btn.classList.add('on');
      $('tc').textContent =
        name.split(' ')[0] + ' ' + btn.textContent + ' (' + name.split(' ')[1] + ') ▾';
      $('times').hidden = true;
      $('tc').setAttribute('aria-expanded', 'false');
    };
    row.appendChild(btn);
  });
  $('times').append(h, row);
});
$('tc').onclick = () => {
  const t = $('times');
  t.hidden = !t.hidden;
  $('tc').setAttribute('aria-expanded', !t.hidden);
};
$('play').onclick = () => {
  clearInterval(replay);
  go(0);
  replay = setInterval(() => {
    if (view === null || !playing) return clearInterval(replay);
    go(view + 1);
  }, 600);
};
// --- Opening names ---
// the short code a position is filed under in book.js
function bookKey(fen) {
  let h = 2166136261;
  for (const c of fen.split(' ').slice(0, 3).join(' ')) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(36);
}
const bookName = (fen) => BOOK_NAMES[bookKey(fen)];
const OPENINGS = {
  e4: "King's Pawn",
  d4: "Queen's Pawn",
  'e4 e5': 'Open Game',
  'e4 c5': 'Sicilian Defense',
  'e4 e6': 'French Defense',
  'e4 c6': 'Caro-Kann Defense',
  'd4 d5 c4': "Queen's Gambit",
  'e4 e5 Nf3 Nc6 Bb5': 'Ruy Lopez',
  'e4 e5 Nf3 Nc6 Bc4': 'Italian Game',
  'e4 e5 Nf3 Nc6 Nc3': 'Three Knights Opening',
  'e4 e5 Nc3 Nc6 Nf3': 'Three Knights Opening',
  'e4 e5 Nf3 Nc6 Nc3 Nf6': 'Four Knights Game',
};
function opening() {
  const h = game.history();
  for (let n = h.length; n > 0; n--) {
    const o = OPENINGS[h.slice(0, n).join(' ')];
    if (o) return o;
  }
  return 'Starting position';
}
$('hint').onclick = () => {
  if (!playing || over || view !== null || game.turn() !== me || game.game_over()) return;
  let best,
    top = -Infinity;
  for (const m of game.moves({ verbose: true })) {
    game.move(m);
    const v = -search(2, -Infinity, Infinity);
    game.undo();
    if (v > top) {
      top = v;
      best = m;
    }
  }
  sel = null;
  draw();
  [best.from, best.to].forEach((q) =>
    $('board')
      .querySelector('[data-s=' + q + ']')
      .classList.add('tip'),
  );
};
$('save').onclick = () => {
  const a = document.createElement('a');
  a.href = 'data:text/plain,' + encodeURIComponent(fullPgn());
  a.download = 'schess.pgn';
  a.click();
};
$('opts').onclick = () => {
  $('gear').onclick();
  scrollTo(0, 0);
};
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

// ======================================================================
// 4. GAME REVIEW
// ======================================================================

// Game Review, powered by Stockfish.

// Game review, using Stockfish.js (GPLv3)
(() => {
  // Symbol, colour and name for each move rating.
  const TAG = {
    brilliant: ['!!', '#1fae96', 'Brilliant'],
    great: ['!', '#5b8bb5', 'Great'],
    tricky: ['!?', '#7b61ff', 'Tricky'],
    book: ['📖', '#b98b68', 'Book'],
    best: ['★', '#6a9f3a', 'Best'],
    excellent: ['✓', '#6a9f3a', 'Excellent'],
    good: ['✓', '#7d8f86', 'Good'],
    inaccuracy: ['?!', '#d9a520', 'Inaccuracy'],
    mistake: ['?', '#e8862e', 'Mistake'],
    miss: ['✕', '#f06a60', 'Miss'],
    blunder: ['??', '#d63b3b', 'Blunder'],
  };
  // Is this position known opening theory? BOOK_POSITIONS comes from book.js.
  const inBook = (fen) => BOOK_POSITIONS.has(bookKey(fen));
  const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  // Does this move give up material? True if a knight or better can be won on its square.
  function sacrifices(fen, m) {
    if (m.piece === 'p' || m.piece === 'k' || m.promotion) return false;
    const c = new Chess(fen);
    c.move(m);
    const takes = c.moves({ verbose: true }).filter((x) => x.to === m.to);
    if (!takes.length) return false;
    const gained = m.captured ? VALUE[m.captured] : 0;
    return takes.some((x) => {
      const after = new Chess(c.fen());
      after.move(x);
      const defended = after.moves({ verbose: true }).some((y) => y.to === m.to);
      return VALUE[m.piece] - (defended ? VALUE[x.piece] || VALUE[m.piece] : 0) - gained >= 2;
    });
  }
  const box = document.createElement('div');
  box.style.cssText = 'display:grid;gap:8px';
  box.innerHTML =
    '<button class="b main" id="rvgo">★ Game Review</button><div id="rvout" aria-live="polite"></div><div class="nav" id="rvnav" hidden><button aria-label="Previous move">◀&#xFE0E;</button><button aria-label="Next move">▶&#xFE0E;</button></div><svg id="rvgraph" viewBox="0 0 100 40" preserveAspectRatio="none" style="width:100%;height:60px;background:#555;cursor:pointer" hidden></svg>';
  $('status').after(box);
  let R = null,
    worker = null,
    run = 0;
  const key = () => game.history().join(' ');
  // Cancels a running review.
  function stop() {
    run++;
    worker?.terminate();
    worker = null;
    R = null;
  }
  // Asks the engine to rate one position.
  function ask(fen, worker) {
    return new Promise((res, rej) => {
      let cp = 0,
        second = null;
      const t = setTimeout(() => rej(Error('timeout')), 300000);
      worker.onerror = (e) => {
        clearTimeout(t);
        rej(e);
      };
      worker.onmessage = (e) => {
        const s = String(e.data),
          m = s.match(/score (cp|mate) (-?\d+)/);
        if (m && !/(lower|upper)bound/.test(s)) {
          const v = m[1] === 'cp' ? +m[2] : (+m[2] > 0 ? 1 : -1) * (10000 - Math.abs(m[2]));
          if (/ multipv 2 /.test(s)) second = v;
          else cp = v;
        }
        if (s.startsWith('bestmove')) {
          clearTimeout(t);
          const side = fen.split(' ')[1] === 'w' ? 1 : -1;
          res({
            cp: cp * side,
            second: second === null ? null : second * side,
            best: s.split(' ')[1],
          });
        }
      };
      worker.postMessage('position fen ' + fen);
      worker.postMessage('go depth 17');
    });
  }
  // Positions are analysed in blocks of 8, last one first, so the engine can reuse what it has
  // just worked out. It forgets everything between blocks, so a block always gives the same
  // results, whether it was analysed during the game or afterwards.
  const ready = new Map(); // finished blocks
  const blockKey = (block) => block.map((job) => job[1]).join('|');
  async function analyse(block, engine, step) {
    engine.postMessage('ucinewgame');
    const out = [];
    for (const [, fen] of block) {
      out.push(await ask(fen, engine));
      step?.();
    }
    ready.set(blockKey(block), out);
    if (ready.size > 80) ready.delete(ready.keys().next().value);
    return out;
  }
  // While a game is being played, one engine analyses each block of 8 as soon as it is complete,
  // so the review has little left to do at the end. Nothing is shown during the game.
  let helper = null,
    current = null; // the block the helper is working on
  function background() {
    if (current || R?.busy) return;
    const live = playing && !window.viewing && !window.puzzle && !over && !game.game_over();
    if (!live) {
      helper?.terminate();
      helper = null;
      return;
    }
    if (navigator.hardwareConcurrency < 2) return; // it would slow the game down
    const moves = game.history({ verbose: true });
    if (moves.length < 7) return;
    const p = new Chess(),
      fens = [p.fen()];
    for (const m of moves) {
      p.move(m);
      fens.push(p.fen());
    }
    for (let a = 0; a + 8 <= fens.length; a += 8) {
      const block = fens.slice(a, a + 8).map((fen, i) => [a + i, fen]).reverse(),
        k = blockKey(block);
      if (ready.has(k)) continue;
      if (!helper) {
        helper = new Worker('engine.js');
        helper.postMessage('setoption name MultiPV value 2');
      }
      const job = analyse(block, helper)
        .catch(() => {
          helper?.terminate();
          helper = null;
          return null;
        })
        .finally(() => (current = null));
      current = { key: k, job };
      return;
    }
  }
  setInterval(background, 1000);
  // Turns an engine score into a winning chance from 0 to 1.
  const win = (cp) => 1 / (1 + Math.exp(-0.00368 * cp));
  // Rates every move of the finished game.
  // quiet: run in the background for the result box, without moving the board
  async function review(quiet) {
    stop();
    const id = run,
      k = key(),
      moves = game.history({ verbose: true }),
      p = new Chess(),
      ev = [];
    R = { key: k, busy: true };
    ui();
    try {
      $('rvout').textContent = 'Loading the engine…';
      if (id !== run) return;
      // several engines share the positions; one core is left free for the page
      // (each engine needs memory, so devices with little of it run fewer)
      const most = navigator.deviceMemory <= 4 ? 3 : 6,
        size = Math.max(1, Math.min(most, (navigator.hardwareConcurrency || 2) - 1));
      // finished reviews are saved, so opening the same game again is quick
      const line = 'sf17-d17-v3 ' + moves.map((x) => x.san).join(' ');
      let saved = [];
      try {
        saved = JSON.parse(localStorage.getItem('schess-reviews')) || [];
      } catch (e) {}
      const hit = saved.find((x) => x[0] === line);
      const jobs = [];
      for (let i = 0; i <= moves.length; i++) {
        if (p.in_checkmate()) ev[i] = { cp: p.turn() === 'w' ? -10000 : 10000 };
        else if (p.game_over()) ev[i] = { cp: 0 };
        else jobs.push([i, p.fen()]);
        if (i < moves.length) p.move(moves[i]);
      }
      if (hit) hit[1].forEach((x, i) => (ev[i] = x));
      if (hit) jobs.length = 0;
      let finished = moves.length + 1 - jobs.length;
      const blocks = [];
      for (let i = 0; i < jobs.length; i += 8) blocks.push(jobs.slice(i, i + 8).reverse());
      const put = (block, out) => block.forEach(([i], n) => (ev[i] = out[n]));
      const progress = () => ($('rvout').textContent = 'Analysing… ' + finished + '/' + moves.length);
      const count = (n) => {
        if (id !== run) return;
        finished += n;
        progress();
      };
      const todo = [],
        waiting = [];
      for (const block of blocks) {
        const k = blockKey(block),
          done = ready.get(k);
        if (done) {
          put(block, done);
          finished += block.length;
        } else if (current?.key === k)
          // the helper is on this one already
          waiting.push(
            current.job.then((out) => {
              if (!out) return todo.push(block);
              put(block, out);
              count(block.length);
            }),
          );
        else todo.push(block);
      }
      progress();
      await Promise.all(waiting);
      if (id !== run) return;
      const pool = Array.from({ length: Math.min(size, todo.length) }, () => new Worker('engine.js'));
      worker = { terminate: () => pool.forEach((e) => e.terminate()) };
      await Promise.all(
        pool.map(async (engine) => {
          engine.postMessage('setoption name MultiPV value 2');
          while (todo.length && id === run) {
            const block = todo.shift();
            put(block, await analyse(block, engine, () => count(1)));
          }
        }),
      );
      if (id !== run) return;
      if (!hit)
        try {
          localStorage.setItem('schess-reviews', JSON.stringify([[line, ev], ...saved].slice(0, 20)));
        } catch (e) {}
    } catch (e) {
      if (id !== run) return;
      stop();
      $('rvout').textContent = 'Review failed. Reload the page and try again.';
      $('rvgo').hidden = false;
      window.onReview?.(null);
      return;
    }
    worker?.terminate();
    worker = null;
    const q = new Chess(),
      acc = { w: [], b: [] },
      count = { w: {}, b: {} };
    let theory = true; // stays true until the game leaves the opening
    const list = moves.map((m, i) => {
      const best = ev[i].best,
        b = new Chess(q.fen()),
        bm = best && b.move({ from: best.slice(0, 2), to: best.slice(2, 4), promotion: best[4] });
      const loss = Math.max(0, (win(ev[i].cp) - win(ev[i + 1].cp)) * (m.color === 'w' ? 1 : -1));
      const isBest = best === m.from + m.to + (m.promotion || '');
      // great: the only good move, and not just taking a piece back
      const recapture = i && moves[i - 1].captured && moves[i - 1].to === m.to;
      const onlyMove =
        ev[i].second != null &&
        (win(ev[i].cp) - win(ev[i].second)) * (m.color === 'w' ? 1 : -1) >= 0.2;
      const sign = m.color === 'w' ? 1 : -1;
      const before = win(ev[i].cp * sign),
        now = win(ev[i + 1].cp * sign);
      // a named opening can contain a trap or a bad move, so those keep their real label
      const after = new Chess(q.fen());
      after.move(m);
      theory = theory && inBook(after.fen());
      const book = theory && loss < 0.1;
      // tricky: sound, and the opponent has only one good reply (not a simple recapture)
      const next = ev[i + 1],
        reply = moves[i + 1];
      const tricky =
        loss < 0.05 &&
        !m.captured &&
        next.second != null &&
        !(reply && reply.captured && reply.to === m.to) &&
        (win(next.second * sign) - win(next.cp * sign)) >= 0.2;
      // miss: the opponent slipped and this move let the chance go
      const missed =
        i > 0 &&
        loss >= 0.1 &&
        (win(ev[i].cp * sign) - win(ev[i - 1].cp * sign)) >= 0.1 &&
        now >= win(ev[i - 1].cp * sign) - 0.05;
      const tag = book
        ? 'book'
        : loss < 0.02 && now >= 0.45 && (before < 0.95 || ev[i + 1].cp * sign > 9000) && sacrifices(q.fen(), m)
          ? 'brilliant'
          : isBest && onlyMove && !recapture
            ? 'great'
            : tricky
              ? 'tricky'
              : isBest
                ? 'best'
                : loss < 0.02
                  ? 'excellent'
                  : loss < 0.05
                    ? 'good'
                    : missed
                      ? 'miss'
                      : loss < 0.1
                        ? 'inaccuracy'
                        : loss < 0.2
                          ? 'mistake'
                          : 'blunder';
      acc[m.color].push(
        isBest ? 100 : Math.max(0, Math.min(100, 103.17 * Math.exp(-4.354 * loss) - 3.17)),
      );
      count[m.color][tag] = (count[m.color][tag] || 0) + 1;
      q.move(m);
      return { tag, best: isBest ? null : bm };
    });
    const wanted = !quiet || R.wanted;
    R = { key: k, ev, list, acc, count };
    window.onReview?.(count);
    if (wanted) go(0);
    else draw();
  }
  // The bar beside the board: the white part grows when White is ahead.
  const bar = document.createElement('div');
  bar.id = 'evalbar';
  bar.setAttribute('role', 'img');
  bar.innerHTML = '<i></i><b></b>';
  function evalBar(cp) {
    const stage = $('stage'),
      on = cp !== null && !!stage;
    document.body.classList.toggle('evaling', on);
    if (!on) return bar.remove();
    stage.append(bar);
    bar.style.top = $('board').offsetTop + 'px';
    bar.style.height = $('board').offsetHeight + 'px';
    const mate = Math.abs(cp) > 9000,
      share = mate ? (cp > 0 ? 1 : 0) : win(cp),
      text = mate
        ? Math.abs(cp) === 10000
          ? cp > 0 ? '1-0' : '0-1'
          : 'M' + (10000 - Math.abs(cp))
        : (Math.abs(cp) / 100).toFixed(1);
    bar.classList.toggle('flipped', (me === 'w') === flip); // Black is at the bottom
    bar.classList.toggle('black', share < 0.5);
    bar.firstChild.style.height = share * 100 + '%';
    bar.lastChild.textContent = text;
    bar.setAttribute('aria-label', 'Evaluation: ' + (cp < 0 ? 'Black ' : 'White ') + text);
  }
  // Shows the results, graph and best-move arrow.
  function ui() {
    const done = !!(over || game.game_over()) && game.history().length > 0;
    if (R && (!done || R.key !== key())) stop();
    box.hidden = !done;
    $('rvgo').hidden = !!R;
    const g = $('rvgraph');
    g.toggleAttribute('hidden', !R?.list);
    $('rvnav').hidden = !R?.list;
    evalBar(R?.list ? R.ev[view ?? R.list.length].cp : null);
    if (!R) {
      $('rvout').textContent = '';
      return;
    }
    if (R.busy) return;
    const n = view ?? R.list.length,
      cur = R.list[n - 1],
      e = R.ev[n].cp;
    $('moves')
      .querySelectorAll('button')
      .forEach((x, i) => {
        const [s, c] = TAG[R.list[i].tag],
          el = document.createElement('b');
        el.textContent = s;
        el.style.color = c;
        x.appendChild(el);
      });
    const avg = (c) =>
      R.acc[c].length ? (R.acc[c].reduce((a, b) => a + b) / R.acc[c].length).toFixed(1) : '-';
    // the player at the bottom of the board comes first
    const [one, two] = (me === 'w') !== flip ? ['w', 'b'] : ['b', 'w'],
      colourName = { w: 'White', b: 'Black' };
    const table =
      '<table class="rvt"><tr><th></th><th>' + colourName[one] + '</th><th></th><th>' + colourName[two] + '</th></tr>' +
      Object.entries(TAG)
        .map(([t, [icon, colour, name]]) => {
          const n = (c) => '<td style="color:' + colour + '">' + (R.count[c][t] || 0) + '</td>';
          return (
            '<tr><th>' + name + '</th>' + n(one) +
            '<td><i style="background:' + colour + '">' + icon + '</i></td>' + n(two) + '</tr>'
          );
        })
        .join('') +
      '</table>';
    const score =
      Math.abs(e) > 9000
        ? Math.abs(e) === 10000
          ? 'Checkmate'
          : 'Mate in ' + (10000 - Math.abs(e))
        : (e > 0 ? '+' : '') + (e / 100).toFixed(2);
    $('rvout').innerHTML =
      '<p><b>Accuracy</b> ' + colourName[one] + ' ' +
      avg(one) +
      ' · ' + colourName[two] + ' ' +
      avg(two) +
      '</p><p><b>' +
      score +
      '</b>' +
      (cur
        ? ' — ' +
          game.history()[n - 1] +
          ': <b style="color:' +
          TAG[cur.tag][1] +
          '">' +
          TAG[cur.tag][2] +
          '</b>' +
          (cur.best ? '. Best was ' + cur.best.san : '')
        : ' — tap a move to step through') +
      '</p>' +
      table;
    const W = 100 / R.list.length,
      y = (i) => 40 - 40 * win(R.ev[i].cp);
    if (cur) {
      const [icon, colour, name] = TAG[cur.tag],
        badge = document.createElement('b');
      badge.className = 'badge';
      badge.textContent = icon;
      badge.title = name;
      badge.style.background = colour;
      const to = game.history({ verbose: true })[n - 1].to;
      $('board').querySelector('[data-s=' + to + ']')?.append(badge);
    }
    // a dot for every move that was far better or worse than normal
    const dots = R.list
      .map((m, i) => {
        if (['good', 'excellent', 'book', 'best'].includes(m.tag)) return '';
        const at = 'x1="' + (i + 1) * W + '" y1="' + y(i + 1) + '"';
        return (
          '<line ' + at + ' ' + at.replace('x1', 'x2').replace('y1', 'y2') +
          ' stroke="' + TAG[m.tag][1] +
          '" stroke-width="8" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'
        );
      })
      .join('');
    g.innerHTML =
      '<path fill="#fff" d="M0 40 ' +
      R.ev.map((_, i) => 'L' + i * W + ' ' + y(i)).join(' ') +
      ' L100 40Z"/><line x1="0" x2="100" y1="20" y2="20" stroke="#999" stroke-width="1" vector-effect="non-scaling-stroke"/><line x1="' +
      n * W +
      '" x2="' +
      n * W +
      '" y1="0" y2="40" stroke="#e8862e" stroke-width="2" vector-effect="non-scaling-stroke"/>' +
      dots;
    arrows = cur?.best ? [[cur.best.from, cur.best.to, '#5a9e3a']] : [];
    paint();
  }
  $('rvgo').onclick = () => {
    if (R?.list) go(0);
    else if (R?.busy) R.wanted = true;
    else review();
  };
  window.quietReview = () => {
    if (!R) review(true);
  };
  [...$('rvnav').children].forEach(
    (x, i) => (x.onclick = () => go((view ?? game.history().length) + (i ? 1 : -1))),
  );
  $('rvgraph').onclick = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    go(Math.round(((e.clientX - r.left) / r.width) * R.list.length));
  };
  const base = draw;
  draw = function () {
    base();
    ui();
  };
  draw();
})();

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

// ======================================================================
// 6. PLAYER BARS AND GAME-OVER BOX
// ======================================================================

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
      [mine, me, myName() || 'You'],
      [theirs, me === 'w' ? 'b' : 'w', rivalName()],
    ].forEach(([bar, c, name]) => {
      // an imported game shows the names from its file
      if (window.viewing && window.names) name = window.names[c];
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
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (!a) return;
    if (!(net && a === 'rematch')) d.close(); // stay open while waiting for the friend
    if (a !== 'x') $(a).click();
  };
  // Covers each king's square, then shrinks into the corner as the box opens.
  let markKey = '',
    markedAt = 0;
  // Marks the kings on any checkmate (games, puzzles and replays), and when a game ends another way.
  function markKings() {
    const mate = view === null && game.in_checkmate(),
      ended = view === null && shownEnd && shownEnd.result !== 'draw';
    if (!mate && !ended) {
      markKey = '';
      return;
    }
    const other = me === 'w' ? 'b' : 'w',
      winner = mate ? (game.turn() === 'w' ? 'b' : 'w') : shownEnd.result === 'win' ? me : other,
      how = mate ? 'mate' : shownEnd.how,
      [icon, word] = {
        mate: ['#', 'Checkmate'],
        time: ['⏱\uFE0E', 'Time out'],
        resign: ['⚑\uFE0E', 'Resigned'],
        left: ['⚑\uFE0E', 'Left'],
        link: ['⚑\uFE0E', 'Disconnected'],
      }[how];
    // start the animation once for each new ending
    if (markKey !== game.fen() + how) {
      markKey = game.fen() + how;
      markedAt = Date.now();
    }
    for (const el of $('board').querySelectorAll('.sq')) {
      const p = game.get(el.dataset.s);
      if (p?.type !== 'k') continue;
      const won = p.color === winner,
        mark = document.createElement('u');
      mark.className = 'fin ' + (won ? 'win' : 'lose');
      // carries on from where it was if the board is redrawn
      mark.style.setProperty('--ago', markedAt - Date.now() + 'ms');
      mark.innerHTML = `<i>${won ? '★' : icon}</i><em>${won ? 'Winner' : word}</em>`;
      // on the top row the word goes under the square, so it isn't cut off
      if ([...el.parentNode.children].indexOf(el) < 8) mark.classList.add('top');
      el.append(mark);
    }
  }
  // How the game ended, from your side.
  function outcome() {
    if (!over) {
      if (game.in_checkmate())
        return { result: game.turn() === me ? 'loss' : 'win', how: 'mate' };
      const how = game.in_stalemate()
        ? 'stalemate'
        : game.insufficient_material()
          ? 'material'
          : game.in_threefold_repetition()
            ? 'repeat'
            : 'fifty';
      return { result: 'draw', how };
    }
    const result = /You win|You won/.test(over) ? 'win' : /Draw/i.test(over) ? 'draw' : 'loss';
    const how = /time/i.test(over)
      ? 'time'
      : /resigned/.test(over)
        ? 'resign'
        : /left the game/.test(over)
          ? 'left'
          : /reconnect|connection/.test(over)
            ? 'link'
            : 'agreed';
    return { result, how };
  }
  // [reason under the title, comment when you win, comment when you lose]
  const WORDS = {
    mate: ['By checkmate', 'Checkmate! You finished the job.', 'You got checkmated. Check how the attack began.'],
    time: ['On time', 'You managed the clock better.', 'The clock beat you. Try moving faster in simple positions.'],
    resign: ['By resignation', 'Your opponent gave up. Strong play!', 'You resigned. See where it started to go wrong.'],
    left: ['Opponent left the game', 'Your friend left, so the point is yours.', ''],
    link: ['Connection lost', "Your friend didn't come back in time.", 'Your connection dropped for too long.'],
    agreed: ['By agreement'],
    stalemate: ['By stalemate'],
    material: ['Insufficient material'],
    repeat: ['By repetition'],
    fifty: ['By the 50-move rule'],
  };
  // A comment that fits the game, made sharper once the moves are analysed.
  // Rating kept in this browser (Elo system).
  let rated = null; // the change for the current game, once counted
  const begun = start;
  start = function (c) {
    forfeit();
    rated = null;
    helped = false;
    begun(c);
    // ratings as they stood when this game began, for the saved games list
    window.startElo = { me: myRating(), bot: Math.max(100, +$('level').value) };
  };
  function rate(result) {
    const old = myRating();
    if (rated !== null) return [old, rated];
    rated = 0;
    judging = false;
    store('schess-open', null);
    // not counted: hardly any moves, or a bot game with hints or takebacks
    if (game.history().length < 2 || (!net && helped)) return [old, 0];
    const other = net ? friendRating : Math.max(100, +$('level').value),
      score = { win: 1, draw: 0.5, loss: 0 }[result],
      next = Math.max(100, Math.round(old + 32 * (score - 1 / (1 + 10 ** ((other - old) / 400)))));
    rated = next - old;
    store('schess-rating', next);
    // games of 10 or more moves (both sides) are also judged on how they were played
    if (game.history().length >= 10) {
      judging = true;
      judge(old, other, score);
    }
    return [next, rated];
  }
  // Leaving a rated game before it ends counts as a loss.
  const store = (k, v) => {
    try {
      if (v === undefined) return localStorage.getItem(k);
      if (v === null) localStorage.removeItem(k);
      else localStorage.setItem(k, v);
    } catch (e) {}
    return null;
  };
  const eloChange = (old, other, score) =>
    32 * (score - 1 / (1 + 10 ** ((other - old) / 400)));
  function forfeit() {
    const other = +store('schess-open');
    if (!other) return;
    store('schess-open', null);
    const old = myRating();
    store('schess-rating', Math.max(100, Math.round(old + eloChange(old, other, 0))));
  }
  forfeit();
  $('back').addEventListener('click', forfeit);
  // Average move accuracy (0 to 100) of one colour, from a quick engine check.
  function accuracy(moves, colour) {
    return new Promise((done) => {
      const engine = new Worker('engine.js'),
        p = new Chess(),
        wins = [];
      let i = 0,
        cp = 0;
      const end = (value) => {
        engine.terminate();
        done(value);
      };
      const next = () => {
        while (i <= moves.length) {
          if (!p.game_over()) {
            engine.postMessage('position fen ' + p.fen());
            return engine.postMessage('go depth 12');
          }
          take(p.in_checkmate() ? -10000 : 0);
        }
        const list = [];
        moves.forEach((m, n) => {
          if ((n % 2 ? 'b' : 'w') !== colour) return;
          const loss = Math.max(0, (wins[n] - wins[n + 1]) * (colour === 'w' ? 1 : -1));
          list.push(Math.max(0, Math.min(100, 103.17 * Math.exp(-4.354 * loss) - 3.17)));
        });
        end(list.reduce((s, x) => s + x, 0) / list.length);
      };
      // score is for the side to move; stored as White's winning chance
      const take = (score) => {
        wins.push(1 / (1 + Math.exp(-0.00368 * score * (p.turn() === 'w' ? 1 : -1))));
        if (i < moves.length) p.move(moves[i]);
        i++;
      };
      engine.onerror = () => end(null);
      engine.onmessage = (e) => {
        const s = String(e.data),
          m = s.match(/score (cp|mate) (-?\d+)/);
        if (m && !/bound/.test(s)) cp = m[1] === 'cp' ? +m[2] : +m[2] > 0 ? 9999 : -9999;
        if (s.startsWith('bestmove')) {
          take(cp);
          next();
        }
      };
      next();
    });
  }
  // Half the usual result points, plus or minus points for how well you played.
  const pending = () => {
    try {
      return JSON.parse(store('schess-pending')) || [];
    } catch (e) {
      return [];
    }
  };
  async function judge(old, other, score, job) {
    const game1 = job ? undefined : shownEnd;
    if (!job) {
      job = { id: Date.now(), old, other, score, moves: game.history(), colour: me };
      store('schess-pending', JSON.stringify([...pending(), job]));
    }
    const acc = await accuracy(job.moves, job.colour);
    if (acc === null) return;
    // another tab may have counted it already
    const list = pending();
    if (!list.some((x) => x.id === job.id)) return;
    store('schess-pending', JSON.stringify(list.filter((x) => x.id !== job.id)));
    const expected = Math.min(85, 55 + old / 60),
      change = Math.max(-30, Math.min(30,
        Math.round(eloChange(old, other, score) / 2 + (acc - expected) * 0.8))),
      // replace the result-only points that were counted when the game ended
      provisional = Math.max(100, Math.round(old + eloChange(old, other, score))),
      next = Math.max(100, myRating() + old + change - provisional);
    store('schess-rating', next);
    if (game1 !== undefined && shownEnd === game1) {
      rated = next - old;
      showRating(next, rated);
    }
  }
  function showRating(rating, change) {
    $('endrating').textContent = rating;
    const c = $('endchange');
    c.textContent = change === null ? '…' : (change > 0 ? '+' : '') + change;
    c.className = change > 0 ? 'up' : change < 0 ? 'down' : '';
  }
  let shownEnd = null,
    judging = false;
  // finish any rating check that was cut off when the page closed
  pending().forEach((job) => judge(job.old, job.other, job.score, job));
  function stats(counts) {
    const mine = counts?.[me],
      kinds =
        shownEnd.result === 'loss'
          ? [['★', 'best', 'Best'], ['?', 'mistake', 'Mistake'], ['??', 'blunder', 'Blunder']]
          : [['!', 'great', 'Great'], ['★', 'best', 'Best'], ['✓', 'excellent', 'Excellent']];
    $('endstats').innerHTML = kinds
      .map(
        ([icon, k, name]) =>
          `<div class="${k}"><span><i>${icon}</i>${mine ? mine[k] || 0 : counts === null ? '–' : '…'}</span>${name}</div>`,
      )
      .join('');
  }
  window.onReview = (counts) => {
    if (shownEnd) stats(counts);
  };
  function fill() {
    const end = (shownEnd = outcome()),
      [rating, change] = rate(end.result);
    d.querySelector('h2').textContent = { win: '🏆 You Won!', loss: 'You Lost', draw: 'Draw' }[end.result];
    $('endhow').textContent = WORDS[end.how][0].replace('Opponent', rivalName());
    showRating(rating, judging ? null : change);
    stats(undefined);
    paintRematch();
  }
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
    const fresh = done && !shown;
    if (playing && !done && !window.viewing && !window.puzzle && game.history().length >= 2) {
      if (!net && helped) store('schess-open', null);
      else if (rated === null)
        store('schess-open', net ? friendRating : Math.max(100, +$('level').value));
    }
    if (!done && d.open) d.close();
    if (done !== shown) paintRematch();
    shown = done;
    if (!done) shownEnd = null;
    if (fresh) {
      fill();
      // the kings are marked first, then the result box opens
      const end = shownEnd;
      setTimeout(() => {
        if (shownEnd !== end) return;
        if (!d.open) d.showModal();
        window.quietReview();
      }, 1700);
    }
    markKings();
  };
  addEventListener('resize', () => draw());
  draw();
})();

// ======================================================================
// PUZZLE MAKER AND SOLVER
// ======================================================================

// Finds forced checkmates and invents new puzzles. Also runs in a background worker,
// so it must not use anything outside itself.
function puzzleTools(Chess) {
  // 'abc..' name of a square number used inside chess.js
  const square = (i) => 'abcdefgh'[i & 15] + (8 - (i >> 4));
  const plain = (m) => ({ from: square(m.from), to: square(m.to), promotion: m.promotion });

  // every move that forces mate within n moves (stops after `limit` of them)
  function winners(game, n, limit) {
    const found = [];
    for (const m of game.fast_moves()) {
      game.fast_make(m);
      // the last move of a mate has to be a check
      const wins = (n > 1 || game.in_check()) && cannotEscape(game, n);
      game.fast_undo();
      if (wins && found.push(m) >= limit) break;
    }
    return found;
  }

  // defender to move: is every reply still mated within n - 1 moves?
  function cannotEscape(game, n) {
    const replies = game.fast_moves();
    if (!replies.length) return game.in_check();
    if (n === 1) return false;
    for (const reply of replies) {
      game.fast_make(reply);
      const mated = winners(game, n - 1, 1).length > 0;
      game.fast_undo();
      if (!mated) return false;
    }
    return true;
  }

  // Levels, easiest first. white/black are the extra pieces next to the kings.
  const LEVELS = [
    { name: 'Beginner', upTo: 5, mate: 1, white: ['q', 'r'], extra: [0, 1], black: [1, 3] },
    { name: 'Easy', upTo: 12, mate: 1, white: ['q', 'r', 'b', 'n'], extra: [2, 3], black: [3, 6] },
    { name: 'Medium', upTo: 25, mate: 2, white: ['q', 'r'], extra: [1, 1], black: [0, 2] },
    { name: 'Hard', upTo: 40, mate: 2, white: ['r', 'b', 'n', 'p'], extra: [2, 3], black: [2, 4] },
    { name: 'Expert', upTo: 60, mate: 3, white: ['q', 'r'], extra: [1, 1], black: [0, 1] },
    { name: 'Master', upTo: Infinity, mate: 3, white: ['r', 'b', 'n', 'p'], extra: [2, 2], black: [2, 3] },
  ];
  const levelFor = (number) => LEVELS.find((level) => number <= level.upTo);

  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (list) => list[int(0, list.length - 1)];

  // One random position with the black king near the edge and White to move.
  function randomPosition(level) {
    const board = Array.from({ length: 8 }, () => Array(8).fill(''));
    const king = [int(0, 1), int(0, 7)];
    board[king[0]][king[1]] = 'k';
    const put = (piece, near) => {
      for (let tries = 0; tries < 40; tries++) {
        const r = near ? king[0] + int(-1, near) : int(0, 7);
        const f = near ? king[1] + int(-near, near) : int(0, 7);
        if (r < 0 || r > 7 || f < 0 || f > 7 || board[r][f]) continue;
        if (piece.toLowerCase() === 'p' && (r === 0 || r === 7)) continue;
        if (piece === 'K' && Math.abs(r - king[0]) < 2 && Math.abs(f - king[1]) < 2) continue;
        board[r][f] = piece;
        return;
      }
    };
    put('K', level.mate > 1 ? 3 : 0);
    // at least one queen or rook, so that mates exist
    put(pick(['Q', 'R']), 0);
    for (let i = int(...level.extra); i > 0; i--) put(pick(level.white).toUpperCase(), pick([0, 3]));
    for (let i = int(...level.black); i > 0; i--) put(pick(['p', 'p', 'p', 'r', 'b', 'n']), 2);
    return board;
  }

  const toFen = (board, turn) =>
    board
      .map((row) =>
        row
          .map((p) => p || '1')
          .join('')
          .replace(/1+/g, (ones) => ones.length),
      )
      .join('/') + ` ${turn} - - 0 1`;

  // Tries random positions until one has exactly one fastest winning first move.
  function create(number) {
    const level = levelFor(number);
    const game = new Chess();
    for (;;) {
      const board = randomPosition(level);
      if (board.flat().filter((p) => p === 'K').length !== 1) continue;
      // Black must not already be in check when it is White's turn
      if (!game.load(toFen(board, 'b')) || game.in_check()) continue;
      game.load(toFen(board, 'w'));
      if (game.in_check() || game.game_over()) continue;
      if (level.mate > 1 && winners(game, level.mate - 1, 1).length) continue;
      if (winners(game, level.mate, 2).length !== 1) continue;
      // half of the time, swap sides so that Black gets to solve it
      if (Math.random() < 0.5) return { fen: toFen(board, 'w'), mate: level.mate };
      const mirrored = board
        .slice()
        .reverse()
        .map((row) => row.map((p) => (p === p.toLowerCase() ? p.toUpperCase() : p.toLowerCase())));
      return { fen: toFen(mirrored, 'b'), mate: level.mate };
    }
  }

  return { winners, cannotEscape, create, levelFor, plain };
}

// ======================================================================
// 7. LEFT MENU, PUZZLES AND THEMES
// ======================================================================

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
    '<section id="puz" hidden><h2></h2><p aria-live="polite"></p><div class="row"><button class="b">💡 Hint</button><button class="b">➜ Show move</button></div><button class="b main">Next puzzle</button><button class="b">Exit puzzles</button></section>',
  );
  document.querySelector('aside').prepend(tabs, puz);
  document.querySelector('aside').append(info);
  let tab = 'game',
    checked = false;
  // --- Puzzles: made up on the spot, harder as you go ---
  const tools = puzzleTools(Chess);
  const SAVE = 'schess-puzzle';
  let number = 1, // which puzzle you are on
    puzzle = null, // { fen, mate }
    ready = null, // the next one, prepared in advance
    waiting = false,
    solved = false,
    oldTime = 5;
  try {
    const stored = JSON.parse(localStorage.getItem(SAVE));
    if (stored) ({ number, puzzle } = stored);
  } catch (e) {}
  const remember = () => {
    try {
      localStorage.setItem(SAVE, JSON.stringify({ number, puzzle }));
    } catch (e) {}
  };

  // New puzzles are built in a background worker so the page stays responsive.
  let worker = null;
  function request(n) {
    if (!worker) {
      const code = `var Chess=${Chess.toString()};
        var tools=(${puzzleTools.toString()})(Chess);
        onmessage=function(e){postMessage({number:e.data,puzzle:tools.create(e.data)});};`;
      worker = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
      worker.onmessage = (e) => {
        if (waiting && e.data.number === number) {
          puzzle = e.data.puzzle;
          remember();
          if (window.puzzle) show();
          waiting = false;
        } else ready = e.data;
      };
    }
    worker.postMessage(n);
  }

  const message = (text) => (puz.querySelector('p').textContent = text);
  const goal = () =>
    `${puzzle.mate > 1 ? 'Checkmate in ' + puzzle.mate + ' moves' : 'Checkmate in one move'}. ` +
    `${me === 'w' ? 'White' : 'Black'} to move.`;
  // moves you still have to find
  const left = () => puzzle.mate - Math.floor(game.history().length / 2);

  // Clears the board state used by normal games.
  function reset(fen) {
    leave();
    clearTimeout(timer);
    if (fen) game.load(fen);
    else game.clear();
    me = fen ? game.turn() : 'w';
    playing = !!fen;
    over = view = sel = last = null;
    flip = false;
    heard = 0;
    times = [];
    $('time').value = 0;
    arrows = [];
  }

  // Puts the current puzzle on the board.
  function show() {
    solved = false;
    waiting = false;
    reset(puzzle.fen);
    puz.querySelector('h2').textContent =
      `Puzzle ${number} · ${tools.levelFor(number).name}`;
    message(goal());
    draw();
  }

  function enter() {
    if (!window.puzzle) oldTime = $('time').value;
    window.puzzle = true;
    if (puzzle) {
      show();
      if (!ready) request(number + 1);
      return;
    }
    waiting = true;
    reset(null);
    puz.querySelector('h2').textContent = `Puzzle ${number} · ${tools.levelFor(number).name}`;
    message('Creating a puzzle…');
    draw();
    request(number);
  }

  function next() {
    if (waiting) return;
    number++;
    puzzle = ready && ready.number === number ? ready.puzzle : null;
    ready = null;
    remember();
    enter();
  }

  // A winning move for the position on the board.
  const solution = () => {
    const move = tools.winners(game, left(), 1)[0];
    return move && tools.plain(move);
  };
  const canHelp = () => window.puzzle && puzzle && !waiting && !solved && game.turn() === me;

  // 💡 shows which piece to move; Show move draws the arrow.
  function hint() {
    if (!canHelp()) return;
    const move = solution();
    sel = null;
    draw();
    $('board').querySelector(`[data-s=${move.from}]`).classList.add('tip');
    message(goal() + ' Hint: move the highlighted piece.');
  }
  function reveal() {
    if (!canHelp()) return;
    const move = solution();
    sel = null;
    draw();
    arrows = [[move.from, move.to, '#2f80ed']];
    paint();
    message(goal() + ' Follow the arrow.');
  }

  // Called after each of your moves.
  function check() {
    clearTimeout(timer); // the normal bot must not answer
    if (game.in_checkmate()) {
      solved = true;
      message('✅ Solved! Press Next puzzle.');
      return;
    }
    const remaining = puzzle.mate - Math.ceil(game.history().length / 2);
    if (remaining < 1 || !tools.cannotEscape(game, remaining + 1)) {
      game.undo();
      heard = game.history().length;
      last = null;
      draw();
      message('❌ That does not force checkmate. Try again.');
      return;
    }
    // the defence: pick the reply that holds out longest
    const replies = game.fast_moves();
    let best = replies[0];
    for (const reply of replies) {
      game.fast_make(reply);
      const quick = remaining > 1 && tools.winners(game, remaining - 1, 1).length;
      game.fast_undo();
      if (!quick) {
        best = reply;
        break;
      }
    }
    const answer = tools.plain(best);
    setTimeout(() => {
      if (!window.puzzle || game.history().length % 2 !== 1) return;
      last = game.move(answer);
      arrows = [];
      draw();
      message(`✔ Good move. ${remaining} to go.`);
    }, 350);
  }

  function exit() {
    window.puzzle = false;
    waiting = false;
    $('time').value = oldTime;
    $('back').onclick();
  }
  const [hintButton, showButton, nextButton, exitButton] = puz.querySelectorAll('button');
  hintButton.onclick = hint;
  showButton.onclick = reveal;
  nextButton.onclick = next;
  exitButton.onclick = exit;
  side.onclick = (e) => {
    const a = e.target.dataset.a;
    if (a === 'puzzle') enter();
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
    if (p && !waiting && game.history().length % 2 === 1 && !checked) {
      checked = true;
      setTimeout(() => {
        checked = false;
        if (window.puzzle && !window.drill && !solved && game.history().length % 2 === 1) check();
      }, 0);
    }
  };
  // --- Themes ---
  const NAMES = {
    charcoal: 'Wooden study',
    midnight: 'Starry night',
    forest: 'Pine forest',
    ocean: 'Deep sea',
    rose: 'Cherry blossom',
    desert: 'Desert sunset',
    obsidian: 'Obsidian',
    aurora: 'Northern lights',
    neon: 'Neon city',
    volcano: 'Volcano night',
    '': 'Classic',
  };
  const art = (k) => (k ? '<img alt="" src="themes/' + k + '.svg">' : '');
  const scene = make('<div id="scene"></div>');
  document.body.prepend(scene);
  const grid = make('<div id="skins" role="group" aria-label="Website theme"></div>');
  $('settings').prepend(grid);
  let chosen = ''; // Classic
  try {
    // a new key, so everyone starts on Classic once
    const v = localStorage.getItem('schess-skin3');
    if (v !== null && v in NAMES) chosen = v;
  } catch (e) {}
  function skin(k) {
    document.documentElement.dataset.skin = k;
    scene.innerHTML = art(k);
    [...grid.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.skinPick === k));
    try {
      localStorage.setItem('schess-skin3', k);
    } catch (e) {}
  }
  Object.entries(NAMES).forEach(([k, name]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.skinPick = k;
    b.innerHTML = art(k) + '<span>' + name + '</span>';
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
    if (tags.FEN) return { error: 'Games that start from a set-up position are not supported yet.' };
    const chess = new Chess();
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
    return { moves: chess.history(), result: result || 'Imported game', names };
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

// --- Premove, forced think and the red square for check ---
(() => {
  const opt = (id, fallback) => {
    const el = $(id);
    try {
      el.value = localStorage.getItem('schess-' + id) ?? fallback;
    } catch (e) {}
    el.onchange = () => {
      try {
        localStorage.setItem('schess-' + id, el.value);
      } catch (e) {}
      queue = [];
      until = 0;
      draw();
    };
    return el;
  };
  let queue = [],
    until = 0,
    seen = 0,
    ticker = null;
  const premove = opt('premove', '1'),
    think = opt('think', '0');
  const live = () => playing && !over && !game.game_over() && !window.puzzle && !window.viewing;
  const waiting = () => Date.now() < until;
  // what stands on a square once the queued premoves have been played
  const after = (s) => {
    const moved = {};
    for (const { from, to } of queue) {
      moved[to] = from in moved ? moved[from] : game.get(from);
      moved[from] = null;
    }
    return s in moved ? moved[s] : game.get(s);
  };
  // Could this piece ever move there? Used to premove onto your own piece (a recapture).
  const reaches = (p, from, to) => {
    const x = to.charCodeAt(0) - from.charCodeAt(0),
      y = (+to[1] - +from[1]) * (p.color === 'w' ? 1 : -1),
      dx = Math.abs(x),
      dy = Math.abs(y);
    return {
      p: dx === 1 && y === 1,
      n: dx * dy === 2,
      b: dx === dy,
      r: !dx || !dy,
      q: !dx || !dy || dx === dy,
      k: dx <= 1 && dy <= 1,
    }[p.type];
  };
  const normalClick = click;
  click = function (s) {
    if (!live() || view !== null || lost || (game.turn() === me && !waiting()))
      return normalClick(s);
    if (premove.value === '0') return waiting() ? undefined : normalClick(s);
    if (s === sel) sel = null;
    else if (after(s)?.color === me && !(sel && reaches(after(sel), sel, s))) sel = s;
    else if (sel) {
      const m = { from: sel, to: s };
      queue = premove.value === '1' ? [m] : [...queue, m];
      sel = null;
    } else queue = [];
    draw();
  };
  function play() {
    if (!queue.length || !live() || view !== null || game.turn() !== me || waiting()) return;
    const m = queue.shift();
    if (!game.moves({ square: m.from, verbose: true }).some((x) => x.to === m.to)) {
      queue = [];
      return draw();
    }
    sel = m.from;
    normalClick(m.to);
  }
  const normalDraw = draw;
  draw = function () {
    const n = game.history().length;
    if (!live()) {
      queue = [];
      until = 0;
    } else if (n < seen) {
      queue = [];
      until = 0;
    } else if (n > seen && game.turn() === me && think.value !== '0') {
      // no forced wait when your clock is nearly out
      const short = +$('time').value && clock[me] < 30000;
      until = short ? 0 : Date.now() + 15000;
    }
    seen = n;
    normalDraw();
    const square = (s) => $('board').querySelector(`[data-s="${s}"]`);
    for (const m of queue) for (const s of [m.from, m.to]) square(s)?.classList.add('pre');
    if (view === null && game.in_check())
      for (const s of game.SQUARES) {
        const p = game.get(s);
        if (p?.type === 'k' && p.color === game.turn()) square(s)?.classList.add('chk');
      }
    if (waiting()) {
      $('status').textContent = 'Think: ' + Math.ceil((until - Date.now()) / 1000) + 's';
      ticker ??= setTimeout(() => {
        ticker = null;
        draw();
      }, 500);
    } else if (queue.length) setTimeout(play, 60);
  };
  draw();
})();

// Game moves with the header tags that other chess sites ask for when importing.
function fullPgn() {
  const other = me === 'w' ? 'b' : 'w',
    text = String(over || '');
  const winner = game.in_checkmate()
    ? game.turn() === 'w' ? 'b' : 'w'
    : /you (win|won)|left/i.test(text) ? me
    : /wins|you (lose|lost|resigned|ran out)/i.test(text) ? other
    : null;
  const result = winner
    ? winner === 'w' ? '1-0' : '0-1'
    : game.in_draw() || game.in_stalemate() || /draw/i.test(text) ? '1/2-1/2' : '*';
  const mine = myName() || 'You',
    theirs = rivalName(),
    clean = (s) => s.replace(/["\\\]\[]/g, '');
  const tags = {
    Event: net ? 'Friendly game' : 'Game against bot',
    Site: 'Schess',
    Date: new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
    Round: '-',
    White: clean(me === 'w' ? mine : theirs),
    Black: clean(me === 'w' ? theirs : mine),
    Result: result,
  };
  // keep the extra tags a game may already have, such as its starting position
  const moves = game.pgn().replace(/^(\[.*\]\s*)+/, '').replace(/\s*(1-0|0-1|1\/2-1\/2|\*)\s*$/, '');
  const setup = (game.pgn().match(/^\[(SetUp|FEN) .*\]$/gm) || []).join('\n');
  return (
    Object.entries(tags).map(([k, v]) => `[${k} "${v}"]`).join('\n') +
    (setup ? '\n' + setup : '') +
    '\n\n' + moves + ' ' + result + '\n'
  );
}

// --- Flag fall without mating material is a draw, and Resign asks first ---
// True if this colour cannot be expected to mate: a lone king, one bishop or
// knight, or two knights against a lone king.
function cannotMate(colour) {
  const all = game.board().flat().filter(Boolean),
    mine = all.filter((p) => p.color === colour && p.type !== 'k').map((p) => p.type).join(''),
    theirsBare = all.filter((p) => p.color !== colour).length === 1;
  return mine === '' || mine === 'b' || mine === 'n' || (mine === 'nn' && theirsBare);
}
const plainFinish = finish;
finish = function (text) {
  const iFlagged = text.startsWith('Time out'),
    rivalFlagged = /ran out of time/.test(text);
  const winner = iFlagged ? (me === 'w' ? 'b' : 'w') : me;
  if ((iFlagged || rivalFlagged) && cannotMate(winner))
    text = 'Draw: time ran out, but there are not enough pieces to mate.';
  plainFinish(text);
};
const resignNow = $('resign').onclick;
$('resign').onclick = () => {
  if (over || game.game_over()) return;
  if (confirm('Are you sure you want to resign?')) resignNow();
};
