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
const SVG={"wp": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjQ1IiBoZWlnaHQ9IjQ1IiB2aWV3Qm94PSIwIDAgNDUgNDUiPjxwYXRoIGZpbGw9IiNmZmYiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2Utd2lkdGg9IjEuNSIgZD0iTTIyLjUgOWMtMi4yMSAwLTQgMS43OS00IDQgMCAuODkuMjkgMS43MS43OCAyLjM4QzE3LjMzIDE2LjUgMTYgMTguNTkgMTYgMjFjMCAyLjAzLjk0IDMuODQgMi40MSA1LjAzLTMgMS4wNi03LjQxIDUuNTUtNy40MSAxMy40N2gyM2MwLTcuOTItNC40MS0xMi40MS03LjQxLTEzLjQ3IDEuNDctMS4xOSAyLjQxLTMgMi40MS01LjAzIDAtMi40MS0xLjMzLTQuNS0zLjI4LTUuNjIuNDktLjY3Ljc4LTEuNDkuNzgtMi4zOCAwLTIuMjEtMS43OS00LTQtNHoiLz48L3N2Zz4=", "wn": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjQ1IiBoZWlnaHQ9IjQ1IiB2aWV3Qm94PSIwIDAgNDUgNDUiPjxnIGZpbGw9Im5vbmUiIGZpbGwtcnVsZT0iZXZlbm9kZCIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS13aWR0aD0iMS41Ij48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMjIgMTBjMTAuNSAxIDE2LjUgOCAxNiAyOUgxNWMwLTkgMTAtNi41IDgtMjEiLz48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMjQgMThjLjM4IDIuOTEtNS41NSA3LjM3LTggOS0zIDItMi44MiA0LjM0LTUgNC0xLjA0Mi0uOTQgMS40MS0zLjA0IDAtMy0xIDAgLjE5IDEuMjMtMSAyLTEgMC00LjAwMyAxLTQtNCAwLTIgNi0xMiA2LTEyczEuODktMS45IDItMy41Yy0uNzMtLjk5NC0uNS0yLS41LTMgMS0xIDMgMi41IDMgMi41aDJzLjc4LTEuOTkyIDIuNS0zYzEgMCAxIDMgMSAzIi8+PHBhdGggZmlsbD0iIzAwMCIgZD0iTTkuNSAyNS41YS41LjUgMCAxIDEtMSAwIC41LjUgMCAxIDEgMSAwbTUuNDMzLTkuNzVhLjUgMS41IDMwIDEgMS0uODY2LS41LjUgMS41IDMwIDEgMSAuODY2LjUiLz48L2c+PC9zdmc+", "wb": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjQ1IiBoZWlnaHQ9IjQ1IiB2aWV3Qm94PSIwIDAgNDUgNDUiPjxnIGZpbGw9Im5vbmUiIGZpbGwtcnVsZT0iZXZlbm9kZCIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS13aWR0aD0iMS41Ij48ZyBmaWxsPSIjZmZmIiBzdHJva2UtbGluZWNhcD0iYnV0dCI+PHBhdGggZD0iTTkgMzZjMy4zOS0uOTcgMTAuMTEuNDMgMTMuNS0yIDMuMzkgMi40MyAxMC4xMSAxLjAzIDEzLjUgMiAwIDAgMS42NS41NCAzIDItLjY4Ljk3LTEuNjUuOTktMyAuNS0zLjM5LS45Ny0xMC4xMS40Ni0xMy41LTEtMy4zOSAxLjQ2LTEwLjExLjAzLTEzLjUgMS0xLjM1LjQ5LTIuMzIuNDctMy0uNSAxLjM1LTEuOTQgMy0yIDMtMnoiLz48cGF0aCBkPSJNMTUgMzJjMi41IDIuNSAxMi41IDIuNSAxNSAwIC41LTEuNSAwLTIgMC0yIDAtMi41LTIuNS00LTIuNS00IDUuNS0xLjUgNi0xMS41LTUtMTUuNS0xMSA0LTEwLjUgMTQtNSAxNS41IDAgMC0yLjUgMS41LTIuNSA0IDAgMC0uNS41IDAgMnoiLz48cGF0aCBkPSJNMjUgOGEyLjUgMi41IDAgMSAxLTUgMCAyLjUgMi41IDAgMSAxIDUgMHoiLz48L2c+PHBhdGggc3Ryb2tlLWxpbmVqb2luPSJtaXRlciIgZD0iTTE3LjUgMjZoMTBNMTUgMzBoMTVtLTcuNS0xNC41djVNMjAgMThoNSIvPjwvZz48L3N2Zz4=", "wr": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjQ1IiBoZWlnaHQ9IjQ1IiB2aWV3Qm94PSIwIDAgNDUgNDUiPjxnIGZpbGw9IiNmZmYiIGZpbGwtcnVsZT0iZXZlbm9kZCIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS13aWR0aD0iMS41Ij48cGF0aCBzdHJva2UtbGluZWNhcD0iYnV0dCIgZD0iTTkgMzloMjd2LTNIOXptMy0zdi00aDIxdjR6bS0xLTIyVjloNHYyaDVWOWg1djJoNVY5aDR2NSIvPjxwYXRoIGQ9Im0zNCAxNC0zIDNIMTRsLTMtMyIvPjxwYXRoIHN0cm9rZS1saW5lY2FwPSJidXR0IiBzdHJva2UtbGluZWpvaW49Im1pdGVyIiBkPSJNMzEgMTd2MTIuNUgxNFYxNyIvPjxwYXRoIGQ9Im0zMSAyOS41IDEuNSAyLjVoLTIwbDEuNS0yLjUiLz48cGF0aCBmaWxsPSJub25lIiBzdHJva2UtbGluZWpvaW49Im1pdGVyIiBkPSJNMTEgMTRoMjMiLz48L2c+PC9zdmc+", "wq": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjQ1IiBoZWlnaHQ9IjQ1IiB2aWV3Qm94PSIwIDAgNDUgNDUiPjxnIGZpbGw9IiNmZmYiIGZpbGwtcnVsZT0iZXZlbm9kZCIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS13aWR0aD0iMS41Ij48cGF0aCBkPSJNOCAxMmEyIDIgMCAxIDEtNCAwIDIgMiAwIDEgMSA0IDBtMTYuNS00LjVhMiAyIDAgMSAxLTQgMCAyIDIgMCAxIDEgNCAwTTQxIDEyYTIgMiAwIDEgMS00IDAgMiAyIDAgMSAxIDQgME0xNiA4LjVhMiAyIDAgMSAxLTQgMCAyIDIgMCAxIDEgNCAwTTMzIDlhMiAyIDAgMSAxLTQgMCAyIDIgMCAxIDEgNCAwIi8+PHBhdGggc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiIGQ9Ik05IDI2YzguNS0xLjUgMjEtMS41IDI3IDBsMi0xMi03IDExVjExbC01LjUgMTMuNS0zLTE1LTMgMTUtNS41LTE0VjI1TDcgMTR6Ii8+PHBhdGggc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiIGQ9Ik05IDI2YzAgMiAxLjUgMiAyLjUgNCAxIDEuNSAxIDEgLjUgMy41LTEuNSAxLTEuNSAyLjUtMS41IDIuNS0xLjUgMS41LjUgMi41LjUgMi41IDYuNSAxIDE2LjUgMSAyMyAwIDAgMCAxLjUtMSAwLTIuNSAwIDAgLjUtMS41LTEtMi41LS41LTIuNS0uNS0yIC41LTMuNSAxLTIgMi41LTIgMi41LTQtOC41LTEuNS0xOC41LTEuNS0yNyAweiIvPjxwYXRoIGZpbGw9Im5vbmUiIGQ9Ik0xMS41IDMwYzMuNS0xIDE4LjUtMSAyMiAwTTEyIDMzLjVjNi0xIDE1LTEgMjEgMCIvPjwvZz48L3N2Zz4=", "wk": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgdmlld0JveD0iMCAwIDQ1IDQ1Ij48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2Utd2lkdGg9IjEuNSI+PHBhdGggc3Ryb2tlLWxpbmVqb2luPSJtaXRlciIgZD0iTTIyLjUgMTEuNjNWNk0yMCA4aDUiLz48cGF0aCBmaWxsPSIjZmZmIiBzdHJva2UtbGluZWNhcD0iYnV0dCIgc3Ryb2tlLWxpbmVqb2luPSJtaXRlciIgZD0iTTIyLjUgMjVzNC41LTcuNSAzLTEwLjVjMCAwLTEtMi41LTMtMi41cy0zIDIuNS0zIDIuNWMtMS41IDMgMyAxMC41IDMgMTAuNSIvPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0xMS41IDM3YzUuNSAzLjUgMTUuNSAzLjUgMjEgMHYtN3M5LTQuNSA2LTEwLjVjLTQtNi41LTEzLjUtMy41LTE2IDRWMjd2LTMuNWMtMy41LTcuNS0xMy0xMC41LTE2LTQtMyA2IDUgMTAgNSAxMHoiLz48cGF0aCBkPSJNMTEuNSAzMGM1LjUtMyAxNS41LTMgMjEgMG0tMjEgMy41YzUuNS0zIDE1LjUtMyAyMSAwbS0yMSAzLjVjNS41LTMgMTUuNS0zIDIxIDAiLz48L2c+PC9zdmc+", "bp": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjQ1IiBoZWlnaHQ9IjQ1IiB2aWV3Qm94PSIwIDAgNDUgNDUiPjxwYXRoIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2Utd2lkdGg9IjEuNSIgZD0iTTIyLjUgOWE0IDQgMCAwIDAtMy4yMiA2LjM4IDYuNDggNi40OCAwIDAgMC0uODcgMTAuNjVjLTMgMS4wNi03LjQxIDUuNTUtNy40MSAxMy40N2gyM2MwLTcuOTItNC40MS0xMi40MS03LjQxLTEzLjQ3YTYuNDYgNi40NiAwIDAgMC0uODctMTAuNjVBNC4wMSA0LjAxIDAgMCAwIDIyLjUgOXoiLz48L3N2Zz4=", "bn": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjQ1IiBoZWlnaHQ9IjQ1IiB2aWV3Qm94PSIwIDAgNDUgNDUiPjxnIGZpbGw9Im5vbmUiIGZpbGwtcnVsZT0iZXZlbm9kZCIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS13aWR0aD0iMS41Ij48cGF0aCBmaWxsPSIjMDAwIiBkPSJNMjIgMTBjMTAuNSAxIDE2LjUgOCAxNiAyOUgxNWMwLTkgMTAtNi41IDgtMjEiLz48cGF0aCBmaWxsPSIjMDAwIiBkPSJNMjQgMThjLjM4IDIuOTEtNS41NSA3LjM3LTggOS0zIDItMi44MiA0LjM0LTUgNC0xLjA0LS45NCAxLjQxLTMuMDQgMC0zLTEgMCAuMTkgMS4yMy0xIDItMSAwLTQgMS00LTQgMC0yIDYtMTIgNi0xMnMxLjg5LTEuOSAyLTMuNWMtLjczLTEtLjUtMi0uNS0zIDEtMSAzIDIuNSAzIDIuNWgycy43OC0yIDIuNS0zYzEgMCAxIDMgMSAzIi8+PHBhdGggZmlsbD0iI2VjZWNlYyIgc3Ryb2tlPSIjZWNlY2VjIiBkPSJNOS41IDI1LjVhLjUuNSAwIDEgMS0xIDAgLjUuNSAwIDEgMSAxIDBtNS40My05Ljc1YS41IDEuNSAzMCAxIDEtLjg2LS41LjUgMS41IDMwIDEgMSAuODYuNSIvPjxwYXRoIGZpbGw9IiNlY2VjZWMiIHN0cm9rZT0ibm9uZSIgZD0ibTI0LjU1IDEwLjQtLjQ1IDEuNDUuNS4xNWMzLjE1IDEgNS42NSAyLjQ5IDcuOSA2Ljc1UzM1Ljc1IDI5LjA2IDM1LjI1IDM5bC0uMDUuNWgyLjI1bC4wNS0uNWMuNS0xMC4wNi0uODgtMTYuODUtMy4yNS0yMS4zNHMtNS43OS02LjY0LTkuMTktNy4xNnoiLz48L2c+PC9zdmc+", "bb": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjQ1IiBoZWlnaHQ9IjQ1IiB2aWV3Qm94PSIwIDAgNDUgNDUiPjxnIGZpbGw9Im5vbmUiIGZpbGwtcnVsZT0iZXZlbm9kZCIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS13aWR0aD0iMS41Ij48ZyBmaWxsPSIjMDAwIiBzdHJva2UtbGluZWNhcD0iYnV0dCI+PHBhdGggZD0iTTkgMzZjMy40LTEgMTAuMS40IDEzLjUtMiAzLjQgMi40IDEwLjEgMSAxMy41IDIgMCAwIDEuNi41IDMgMi0uNyAxLTEuNiAxLTMgLjUtMy40LTEtMTAuMS41LTEzLjUtMS0zLjQgMS41LTEwLjEgMC0xMy41IDEtMS40LjUtMi4zLjUtMy0uNSAxLjQtMiAzLTIgMy0yeiIvPjxwYXRoIGQ9Ik0xNSAzMmMyLjUgMi41IDEyLjUgMi41IDE1IDAgLjUtMS41IDAtMiAwLTIgMC0yLjUtMi41LTQtMi41LTQgNS41LTEuNSA2LTExLjUtNS0xNS41LTExIDQtMTAuNSAxNC01IDE1LjUgMCAwLTIuNSAxLjUtMi41IDQgMCAwLS41LjUgMCAyeiIvPjxwYXRoIGQ9Ik0yNSA4YTIuNSAyLjUgMCAxIDEtNSAwIDIuNSAyLjUgMCAxIDEgNSAweiIvPjwvZz48cGF0aCBzdHJva2U9IiNlY2VjZWMiIHN0cm9rZS1saW5lam9pbj0ibWl0ZXIiIGQ9Ik0xNy41IDI2aDEwTTE1IDMwaDE1bS03LjUtMTQuNXY1TTIwIDE4aDUiLz48L2c+PC9zdmc+", "br": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjQ1IiBoZWlnaHQ9IjQ1IiB2aWV3Qm94PSIwIDAgNDUgNDUiPjxnIGZpbGwtcnVsZT0iZXZlbm9kZCIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS13aWR0aD0iMS41Ij48cGF0aCBzdHJva2UtbGluZWNhcD0iYnV0dCIgZD0iTTkgMzloMjd2LTNIOXptMy41LTcgMS41LTIuNWgxN2wxLjUgMi41em0tLjUgNHYtNGgyMXY0eiIvPjxwYXRoIHN0cm9rZS1saW5lY2FwPSJidXR0IiBzdHJva2UtbGluZWpvaW49Im1pdGVyIiBkPSJNMTQgMjkuNXYtMTNoMTd2MTN6Ii8+PHBhdGggc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiIGQ9Ik0xNCAxNi41IDExIDE0aDIzbC0zIDIuNXpNMTEgMTRWOWg0djJoNVY5aDV2Mmg1VjloNHY1eiIvPjxwYXRoIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2VjZWNlYyIgc3Ryb2tlLWxpbmVqb2luPSJtaXRlciIgc3Ryb2tlLXdpZHRoPSIxIiBkPSJNMTIgMzUuNWgyMW0tMjAtNGgxOW0tMTgtMmgxN20tMTctMTNoMTdNMTEgMTRoMjMiLz48L2c+PC9zdmc+", "bq": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjQ1IiBoZWlnaHQ9IjQ1IiB2aWV3Qm94PSIwIDAgNDUgNDUiPjxnIGZpbGwtcnVsZT0iZXZlbm9kZCIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHN0cm9rZS13aWR0aD0iMS41Ij48ZyBzdHJva2U9Im5vbmUiPjxjaXJjbGUgY3g9IjYiIGN5PSIxMiIgcj0iMi43NSIvPjxjaXJjbGUgY3g9IjE0IiBjeT0iOSIgcj0iMi43NSIvPjxjaXJjbGUgY3g9IjIyLjUiIGN5PSI4IiByPSIyLjc1Ii8+PGNpcmNsZSBjeD0iMzEiIGN5PSI5IiByPSIyLjc1Ii8+PGNpcmNsZSBjeD0iMzkiIGN5PSIxMiIgcj0iMi43NSIvPjwvZz48cGF0aCBzdHJva2UtbGluZWNhcD0iYnV0dCIgZD0iTTkgMjZjOC41LTEuNSAyMS0xLjUgMjcgMGwyLjUtMTIuNUwzMSAyNWwtLjMtMTQuMS01LjIgMTMuNi0zLTE0LjUtMyAxNC41LTUuMi0xMy42TDE0IDI1IDYuNSAxMy41eiIvPjxwYXRoIHN0cm9rZS1saW5lY2FwPSJidXR0IiBkPSJNOSAyNmMwIDIgMS41IDIgMi41IDQgMSAxLjUgMSAxIC41IDMuNS0xLjUgMS0xLjUgMi41LTEuNSAyLjUtMS41IDEuNS41IDIuNS41IDIuNSA2LjUgMSAxNi41IDEgMjMgMCAwIDAgMS41LTEgMC0yLjUgMCAwIC41LTEuNS0xLTIuNS0uNS0yLjUtLjUtMiAuNS0zLjUgMS0yIDIuNS0yIDIuNS00LTguNS0xLjUtMTguNS0xLjUtMjcgMHoiLz48cGF0aCBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0iYnV0dCIgZD0iTTExIDM4LjVhMzUgMzUgMSAwIDAgMjMgMCIvPjxwYXRoIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2VjZWNlYyIgZD0iTTExIDI5YTM1IDM1IDEgMCAxIDIzIDBtLTIxLjUgMi41aDIwbS0yMSAzYTM1IDM1IDEgMCAwIDIyIDBtLTIzIDNhMzUgMzUgMSAwIDAgMjQgMCIvPjwvZz48L3N2Zz4=", "bk": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgdmlld0JveD0iMCAwIDQ1IDQ1Ij48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBzdHJva2Utd2lkdGg9IjEuNSI+PHBhdGggc3Ryb2tlLWxpbmVqb2luPSJtaXRlciIgZD0iTTIyLjUgMTEuNlY2Ii8+PHBhdGggZmlsbD0iIzAwMCIgc3Ryb2tlLWxpbmVjYXA9ImJ1dHQiIHN0cm9rZS1saW5lam9pbj0ibWl0ZXIiIGQ9Ik0yMi41IDI1czQuNS03LjUgMy0xMC41YzAgMC0xLTIuNS0zLTIuNXMtMyAyLjUtMyAyLjVjLTEuNSAzIDMgMTAuNSAzIDEwLjUiLz48cGF0aCBmaWxsPSIjMDAwIiBkPSJNMTEuNSAzN2EyMi4zIDIyLjMgMCAwIDAgMjEgMHYtN3M5LTQuNSA2LTEwLjVjLTQtNi41LTEzLjUtMy41LTE2IDRWMjd2LTMuNWMtMy41LTcuNS0xMy0xMC41LTE2LTQtMyA2IDUgMTAgNSAxMHoiLz48cGF0aCBzdHJva2UtbGluZWpvaW49Im1pdGVyIiBkPSJNMjAgOGg1Ii8+PHBhdGggc3Ryb2tlPSIjZWNlY2VjIiBkPSJNMzIgMjkuNXM4LjUtNCA2LTkuN0MzNC4xIDE0IDI1IDE4IDIyLjUgMjQuNnYyLjEtMi4xQzIwIDE4IDkuOSAxNCA3IDE5LjljLTIuNSA1LjYgNC44IDkgNC44IDkiLz48cGF0aCBzdHJva2U9IiNlY2VjZWMiIGQ9Ik0xMS41IDMwYzUuNS0zIDE1LjUtMyAyMSAwbS0yMSAzLjVjNS41LTMgMTUuNS0zIDIxIDBtLTIxIDMuNWM1LjUtMyAxNS41LTMgMjEgMCIvPjwvZz48L3N2Zz4="};
// merida pieces by Armando Hernandez Marroquin (GPLv2+), from lichess-org/lila
const MERIDA={"wp": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjUwbW0iIGhlaWdodD0iNTBtbSIgZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGltYWdlLXJlbmRlcmluZz0ib3B0aW1pemVRdWFsaXR5IiBzaGFwZS1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdGV4dC1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdmlld0JveD0iMCAwIDUwIDUwIj48bGluZWFyR3JhZGllbnQgaWQ9ImEiIHgxPSIyMS4xMyIgeDI9Ijc3Ljc2NCIgeTE9IjM3LjM0NiIgeTI9IjM3LjQ2OSIgZ3JhZGllbnRUcmFuc2Zvcm09Im1hdHJpeCgxIDAgMCAuOTczMjQgMCAxLjI0MykiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNmZmYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmYiIHN0b3Atb3BhY2l0eT0iMCIvPjwvbGluZWFyR3JhZGllbnQ+PHBhdGggZmlsbD0iIzFmMWExNyIgZD0iTTI1IDQ2LjQ0OEgxMS42MDZhMTMuMTM5IDEzLjEzOSAwIDAgMS0uOTktNS4wNDNjMC0yLjk3NS44NjMtNS42NDQgMi41OTgtOC4wMTggMS43MzYtMi4zNjUgMy45NzEtNC4wNTQgNi42OTctNS4wNjdhNi44MjQgNi44MjQgMCAwIDEtMi44NjEtMi4zOThjLS43MzctMS4wNzEtMS4xLTIuMjgzLTEuMS0zLjYzNCAwLTEuNjkuNTc1LTMuMTU2IDEuNzM1LTQuMzkyIDEuMTUxLTEuMjQ0IDIuNTc0LTEuOTYxIDQuMjY3LTIuMTUtMS4zNDYtLjk4MS0yLjAxNS0yLjI4My0yLjAxNS0zLjg5IDAtMS4zNTEuNDkxLTIuNTEzIDEuNDgyLTMuNDc3Ljk4Mi0uOTY0IDIuMTc2LTEuNDQyIDMuNTgxLTEuNDQyIDEuMzg5IDAgMi41ODIuNDc4IDMuNTczIDEuNDQyLjk5Ljk2NCAxLjQ5IDIuMTI2IDEuNDkgMy40NzcgMCAxLjYwNy0uNjY5IDIuOTA5LTIuMDE1IDMuODkgMS42OTMuMTg5IDMuMTE2LjkwNiA0LjI2NyAyLjE1IDEuMTYgMS4yMzYgMS43MzYgMi43MDMgMS43MzYgNC4zOTIgMCAxLjM1MS0uMzczIDIuNTYzLTEuMTI2IDMuNjM0YTcuMDM2IDcuMDM2IDAgMCAxLTIuODYyIDIuMzk4YzIuNzI2IDEuMDEzIDQuOTYyIDIuNzAyIDYuNjk3IDUuMDY3IDEuNzM2IDIuMzc0IDIuNiA1LjA0MyAyLjYgOC4wMThxMCAyLjYwODUtLjk2NiA1LjA0M3oiLz48cGF0aCBmaWxsPSJ1cmwoI2EpIiBkPSJNMjUgNDQuODA4aDEyLjE3NWExMS43OSAxMS43OSAwIDAgMCAuNTI1LTMuNDAzYzAtMi41MTMtLjcxMS00Ljc4Ny0yLjE0Mi02LjgzMS0xLjQzLTIuMDQ0LTMuMjc3LTMuNTUyLTUuNTItNC41MTYtMS41ODQtLjYyLTEuNjQzLS42NTktMS42NDMtMS43MzggMC0uODQ5LjU1OS0xLjQ3NSAxLjY2OC0xLjg3OSAxLjUzMy0xLjA0NiAyLjMwMy0yLjQzIDIuMzAzLTQuMTUzIDAtMS4yNDQtLjQzMi0yLjMyNC0xLjI4Ny0zLjI2My0uODY0LS45MzEtMS45MDUtMS40NjctMy4xMjQtMS42MTUtMS0uMDgzLTEuNDktLjYyNi0xLjQ5LTEuNjQgMC0uNDUzLjE3OC0uODczLjU0Mi0xLjI2Ljg5Ny0uNjc2IDEuMzQ2LTEuNTU4IDEuMzQ2LTIuNjU0IDAtLjg5OC0uMzM5LTEuNjczLTEtMi4zMTUtLjY2LS42NDMtMS40NDctLjk2NC0yLjM1My0uOTY0LS45NCAwLTEuNzQ0LjMyLTIuMzk2Ljk2NGEzLjEzNiAzLjEzNiAwIDAgMC0uOTc0IDIuMzE1YzAgMS4wOC40NCAxLjk2MSAxLjMzOCAyLjY1My4zNjQuMzU1LjU0Mi43NzUuNTQyIDEuMjYxIDAgMS4wMTQtLjQ4MyAxLjU1Ny0xLjQ2NSAxLjY0YTQuOSA0LjkgMCAwIDAtMy4xMzMgMS42MTVjLS44NTUuOTQtMS4yNzggMi4wMTktMS4yNzggMy4yNjMgMCAxLjcyMi43NyAzLjEwNyAyLjMwMyA0LjE1MyAxLjExLjQxMiAxLjY2OCAxLjA0NiAxLjY2OCAxLjg3OSAwIDEuMDgtLjA2OCAxLjExOC0xLjY2OCAxLjczOC0yLjI0NC45NjQtNC4wODEgMi40NzItNS41MDMgNC41MTYtMS40MjMgMi4wNDQtMi4xMzQgNC4zMTgtMi4xMzQgNi44MzEgMCAxLjE5NS4xNzggMi4zMjQuNTI1IDMuNDAzeiIvPjwvc3ZnPg==", "wn": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjUwbW0iIGhlaWdodD0iNTBtbSIgZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGltYWdlLXJlbmRlcmluZz0ib3B0aW1pemVRdWFsaXR5IiBzaGFwZS1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdGV4dC1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdmlld0JveD0iMCAwIDUwIDUwIj48bGluZWFyR3JhZGllbnQgaWQ9ImEiIHgxPSIyMS40MDUiIHgyPSI3Ny42NDEiIHkxPSIzNy4zNDYiIHkyPSIzNy4zNDYiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNmZmYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmYiIHN0b3Atb3BhY2l0eT0iMCIvPjwvbGluZWFyR3JhZGllbnQ+PHBhdGggZmlsbD0iIzFmMWExNyIgZD0iTTI2LjE3OCA5LjM5NWMyLjYuMTcgNS4wMDQuODM4IDcuMjIyIDIuMDE1IDIuMjEgMS4xNjkgNC4wOTggMi42NzYgNS42NTYgNC41MTMgMS4wOTIgMS4yODcgMi4xMTcgMi44NDUgMy4wODIgNC42NjVhMjguNjg0IDI4LjY4NCAwIDAgMSAyLjMyIDUuNzc0IDM2LjUxMSAzNi41MTEgMCAwIDEgMS4yNTMgNy40NmMuMTc3IDIuNTk5LjI2MiA1LjAxMi4yNjIgNy4yM3Y1LjQwMkgxNS40NjhjLS4xNTMgMC0uMjItLjQwNy0uMjEyLTEuMjEuMDA5LS44MTQuMDYtMS40NjYuMTYtMS45NjUuMDYtLjM5OC4yMjEtLjk1Ny40NjctMS42ODUuMjU0LS43MjguNjYtMS42MDkgMS4yNDQtMi42NS4yNjMtLjUzNC44OS0xLjMwNCAxLjg4LTIuMzIuOTk5LTEuMDE2IDIuMTMzLTIuMjAxIDMuNDI5LTMuNTM5Ljc0NS0uNzYyIDEuMzItMS43MTkgMS43NDQtMi44NzkuNDIzLTEuMTUxLjYwMS0yLjIwMS41MzMtMy4xNWE4LjM3IDguMzcgMCAwIDEtMi4wMDYgMS4yMmMtMy41MDUgMS4yNTMtNi4wNDUgMy4wNzMtNy42MTIgNS40NTItLjExOC4xNTMtLjQ5LjgyMi0xLjExNyAyLjAxNS0uMzMuNjI3LS42MTggMS4wNTktLjg0NyAxLjI4Ny0uMzEzLjMxNC0uNzcuNDkxLTEuMzYzLjUyNS0uOTIzLjA0My0xLjY0My0uMzk4LTIuMTYtMS4zNDYtLjY5My4yMDMtMS4zMTIuMjg4LTEuODYyLjI1NC0uOTIzLS4zNDctMS41OTItLjcyLTIuMDA2LTEuMTE3LS44NDctLjg0Ny0xLjM4OS0xLjY4NS0xLjY1MS0yLjUzMmE5LjQzIDkuNDMgMCAwIDEtLjM4MS0yLjcyNmMwLTEuMzg5Ljg1NS0zLjIyNiAyLjU4Mi01LjUxMiAyLjAxNS0yLjYyNSAzLjA5LTQuNjMxIDMuMjE3LTYuMDAzIDAtLjU5My4wNi0xLjI2MS4xNzgtMi4wMDdhNC4xOTggNC4xOTggMCAwIDEgLjYxOC0xLjQ5Yy4yMi0uMzMuMzY0LS41NTguNDMyLS42NzcuMDc2LS4xMjcuMjEyLS4zMTMuNDE1LS41NTkuMTQ0LS4yMDMuMjctLjM1NS4zNzItLjQ1Ny4wOTMtLjExLjIyLS4yNTQuMzczLS40NC4xNzgtLjIxMi40MDYtLjQ1Ny42OTQtLjc0NWExOC4wNiAxOC4wNiAwIDAgMS0xLjA2Ny03LjQ2YzMuMjg1IDEuMTY5IDYuMDU0IDMuMDE1IDguMjggNS41My41NTEtMS44NzIgMS42MjYtMy4zODcgMy4yMjYtNC41MzkgMS4zMjEuOTIzIDIuMzcxIDIuMTUgMy4xNSAzLjY2NiIvPjxwYXRoIGZpbGw9InVybCgjYSkiIGQ9Ik00Mi45NzYgNDQuNjkzYy0uMDE3IDAgMC0uNDQ5LjA0Mi0xLjM0Ni4wNTEtLjkwNi4wNzYtMS44OC4wNzYtMi45MjEuMDE3LTIuMDY2LjAxNy00LjIgMC02LjQxYTI2LjgzNyAyNi44MzcgMCAwIDAtLjg4OS02LjYxMmMtLjU2Ny0yLjExNy0xLjE4NS0zLjkyLTEuODYyLTUuNDE5LS42NzgtMS40OTgtMS40MTQtMi43ODUtMi4yMS0zLjg3OC0xLjE4NS0xLjc4Ni0yLjgxMS0zLjMwMi00Ljg2LTQuNTM4LTIuMDQ5LTEuMjQ0LTQuMTktMi4wNTctNi40MjYtMi40MzguMTUyLjgxMy4yMiAxLjYwOS4yMDMgMi4zODctLjAzNC41OTMtLjMxMy44OS0uODQ3Ljg5LS42MSAwLS44OC0uMjk3LS44Mi0uODkuMDUtMi4xODQtLjcyOS00LjA1NS0yLjMzLTUuNjA0LTEuMjUyIDEuMzItMS45MzggMi44NTMtMi4wMzEgNC42MDUtLjAzNC41ODUtLjMzLjgzOS0uODk4Ljc3LS41MjUtLjAxNi0uNzg3LS4zMi0uNzg3LS45MTQgMCAwIC4wMTctLjA2Ny4wNDItLjIwMy0uNjc3LjIyLTEuMzg4LjUyNS0yLjEzMy45MjMtLjQ3NC4zMy0uODY0LjI0Ni0xLjE2LS4yNDUtLjI5Ny0uNS0uMTctLjg5LjM5OC0xLjE2OS43MS0uMzY0IDEuMjQ0LS42MzUgMS42MDgtLjgyMWExNy42MzQgMTcuNjM0IDAgMCAwLTQuODYtMy41MjIgMTcuMzEgMTcuMzEgMCAwIDAgMS44ODkgNi41MjhjLjI3OS40MjMuMjExLjgwNC0uMjA0IDEuMTM0LS40NjUuMzY0LS44NTUuMzEzLTEuMTY4LS4xN2E4Ljg3IDguODcgMCAwIDEtLjQ5MS0uODk3Yy0uMzQ3LjM0Ny0uNTg0LjYxLS42OTQuNzctLjExOS4xNTMtLjMyMi40ODMtLjYxLjk5MS0uMjg4LjUxNy0uNS45NC0uNjM1IDEuMjctLjE0NC40MTUtLjIxMi43NDUtLjE4NiAxLjAwOC4wMjUuMjU0LjA1LjUzMy4wNjcuODU1YTcuNjEgNy42MSAwIDAgMS0xLjAwNyAyLjc1MiAxMzMuNzEgMTMzLjcxIDAgMCAxLTEuOTk4IDMuMTUgMTI3LjYwNyAxMjcuNjA3IDAgMCAxLTEuNzg3IDIuNjc1Yy0uNDE1LjYwMS0uNzI4IDEuMzU0LS45NCAyLjI4Ni0uMTUyLjU1OS0uMTUyIDEuMjQ0IDAgMi4wNC4xNDQuODA1LjQ3NSAxLjQzMS45NjYgMS44OC43NjIuNzcgMS40OTggMS4xMjYgMi4yMSAxLjA2Ny4yMjggMCAuNTQxLS4wOTMuOTMtLjI4LjM5LS4xNzguNjg3LS41MjUuOTA3LTEuMDQxLjQyMy0uOTQuNzc5LTEuNDE0IDEuMDY3LTEuNDE0LjQwNiAwIC42MzUuMjM3LjY2OC42OTQgMCAuMTAyLS4xMzUuNTE3LS4zOTcgMS4yNDUtLjE1My4zMy0uMzQ4LjY3Ny0uNTkzIDEuMDQxLS4zMjIuNDMyLS40NTcuNjEtLjQyMy41NDIuMjYyLjk0OC43MDIgMS4xMSAxLjMxMi41LjE3OC0uMTc4LjM5LS41MjUuNjE4LTEuMDE2cS4zNTU1LS43NSAxLjA5Mi0yLjAwN2MuNTg0LS45ODIgMS4yMDItMS43NyAxLjg2My0yLjM4OC42Ni0uNjEgMS4yNDQtMS4xMDkgMS43Ni0xLjQ4MS4yOTctLjIyLjY2MS0uNDY2IDEuMDkzLS43NDUuNDMyLS4yODggMS4wMDgtLjU3NiAxLjczNi0uODcyLjU3Ni0uMjI5IDEuMjE5LS41MTcgMS45MjItLjg1NnMxLjMyOS0uNzcgMS44Ny0xLjMwM2MuNzYzLS43NDUgMS4zNDctMS42NiAxLjc2Mi0yLjc1Mi4yMi0uNjEuMjk2LTEuMzYzLjI0NS0yLjI2LS4xNDQtLjU2LjEzNi0uODM5Ljg0Ny0uODM5LjUzMyAwIC44My4yNzEuODk4LjgyMSAwIDEuODYzLS41MzQgMy41NjUtMS41OTIgNS4xMDYuMzQ3IDEuMDU4LjQ0IDIuMjE4LjI3IDMuNDcxLS4xNDMgMS4wMDgtLjQ5OSAyLjA5MS0xLjA1IDMuMjQzLS41NTggMS4xNDMtMS42NzYgMi40MjEtMy4zNiAzLjgyNy0zLjQzIDIuODQ1LTUuMDQ2IDUuNzc0LTQuODYgOC43OGgxMi4xNzV6TTkuMzM4IDI5LjYxM2MtLjQ4My4yOTctLjc3LjY5NS0uODcyIDEuMTk0LjAxNy41NDItLjIzNy44MzktLjc2Mi44OS0uNTg0LjA2Ny0uODgtLjE3OC0uODk4LS43NDYuMDY4LTEuMDkyLjU1LTEuOTU1IDEuNDY1LTIuNTk5LjQzMi0uMzQ3LjgzLS4zMjIgMS4xOTQuMDkzLjM2NC40NDkuMzIyLjgzOC0uMTI3IDEuMTY5em03LjM2Ni0xMS44MjdjLjIxMi4zMy4yOTYuNjc3LjI0NSAxLjA0MS0uMTYgMS4wNTgtLjc1MyAxLjQ5OS0xLjc2IDEuMzM4YTEuNTk2IDEuNTk2IDAgMCAxLS43Mi0uMjk2Yy0uMDYuMDc2LS4xNjEuMjYyLS4yOTcuNTQxLS4xNzguNTM0LS41MjUuNzEyLTEuMDQxLjU1LS41MDgtLjIwMi0uNzExLS41NzUtLjU5My0xLjExNy43NDUtMS45MDUgMi4wOTEtMy4yMDkgNC4wMzktMy45Mi41NjctLjE3Ljk0IDAgMS4xMTcuNDkxLjIwNC41MzQuMDUxLjg5OC0uNDQ4IDEuMDkyYTIuNzQ1IDIuNzQ1IDAgMCAxLS4yNzEuMTM2Yy0uMDg1LjA0Mi0uMTcuMDkzLS4yNzEuMTQ0Ii8+PC9zdmc+", "wb": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjUwbW0iIGhlaWdodD0iNTBtbSIgZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGltYWdlLXJlbmRlcmluZz0ib3B0aW1pemVRdWFsaXR5IiBzaGFwZS1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdGV4dC1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdmlld0JveD0iMCAwIDUwIDUwIj48bGluZWFyR3JhZGllbnQgaWQ9ImEiIHgxPSIyMS4xMyIgeDI9Ijc3LjY0MSIgeTE9IjM3LjU5MiIgeTI9IjM3LjQ2OSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2ZmZiIgc3RvcC1vcGFjaXR5PSIwIi8+PC9saW5lYXJHcmFkaWVudD48cGF0aCBmaWxsPSIjMWYxYTE3IiBkPSJNMjUuNDQ3IDQyLjAwOGMtLjIyOC45NC0uNTE2IDEuNTkyLS44NDYgMS45NTZzLS43NjIuNzQ1LTEuMzEzIDEuMTQzYy0uNTkyLjQxNS0xLjI5NS43NjItMi4xMDggMS4wNXMtMS43MS4zNjQtMi43LjIxMWwtNi45NjktLjk2NWEyLjg1OCAyLjg1OCAwIDAgMC0uNzYyIDBjLS4yMi4wMzQtLjQzMi4wNTEtLjYzNS4wNTEtLjM0NyAwLS43ODcuMDc2LTEuMzIuMjM3LS41NDIuMTUyLS45NTcuMzgxLTEuMjU0LjY3N2wtMi40MDQtMy45NDVjLjI5Ni0uMzMuNTU5LS41NTkuNzg3LS42OTQuMjM3LS4xMjcuNTA4LS4yNzEuODIxLS40MTVhOS4xNzkgOS4xNzkgMCAwIDEgMy4wNzQtLjgyMmMuNDY2LS4wMzMuOTIzLS4wNDIgMS4zNjMtLjAyNWE5LjggOS44IDAgMCAwIDEuMzk3LS4wNWMuODkuMTUyIDEuNzg2LjI4NyAyLjY4NC40MDYuOTA2LjEyNyAxLjgxMi4yNTQgMi43MTguMzkuOTkgMCAxLjY2LS4xMDIgMi4wMDYtLjI5Ny4xODctLjEwMi40NzQtLjI4OC44NzItLjU1LjM5OC0uMjYzLjc5Ni0uNjUyIDEuMTk0LTEuMTY5LS44OC0uMDkzLTEuNzctLjI2Mi0yLjY4NC0uNTA4YTI0LjA5NCAyNC4wOTQgMCAwIDEtMi40MDQtLjc1M2wyLjU4Mi02LjQwMWMtMS4yOTUtLjc0NS0yLjE5My0xLjMzOC0yLjcxLTEuNzk1YTUuMyA1LjMgMCAwIDEtMS4yMS0xLjU3NWMtLjQzMi0uNzYyLS43MTEtMS40OTktLjgzLTIuMjFhOS4zNDEgOS4zNDEgMCAwIDEtLjE2LTEuOTEzYy4wMTYtLjk5LjI0NS0yLjA4My43MDItMy4yODUuNDU3LTEuMTk0IDEuMzEyLTIuMjcgMi41NjYtMy4yMWE3OS4wOTEgNzkuMDkxIDAgMCAwIDMuMDU2LTIuNDU1IDI3Ljc0NiAyNy43NDYgMCAwIDAgMi45NDYtMi45NTRjLTEuMjE5LS42MjctMS44MjgtMS42MjYtMS44MjgtMi45OTggMC0uOTMuMzIxLTEuNzE4Ljk3My0yLjM4Ny42NTItLjY2IDEuNDU3LS45OSAyLjM5Ni0uOTkuOTIzIDAgMS43Mi4zMyAyLjM4Ljk5LjY2LjY2OS45OSAxLjQ1Ni45OSAyLjM4NyAwIDEuMzU1LS42MSAyLjM1NC0xLjgyOSAyLjk5OGEyNi43OTYgMjYuNzk2IDAgMCAwIDIuOTEzIDIuOTU0Yy45ODIuODM5IDIuMDE1IDEuNjYgMy4wOSAyLjQ1NiAxLjIzNi45NCAyLjA4MyAyLjAxNSAyLjUyMyAzLjIwOS40NDkgMS4yMDIuNjk0IDIuMjk0LjcyIDMuMjg1IDAgLjU2Ny0uMDUgMS4yMDItLjE3IDEuOTEzcy0uMzggMS40NDgtLjc5NSAyLjIxYTYuMDg0IDYuMDg0IDAgMCAxLTEuMjUzIDEuNTc1Yy0uNS40NTctMS4zODkgMS4wNS0yLjY2NyAxLjc5NWwyLjU4MiA2LjRhMjguNTcgMjguNTcgMCAwIDEtMi40NTUuNzU0Yy0uOTE1LjI0Ni0xLjc4Ny40MTUtMi42MzQuNTA4LjM4MS41MTcuNzcxLjkwNiAxLjE2OSAxLjE2OC4zOTguMjYzLjY5NC40NS44OTcuNTUuMzQ3LjE5NiAxLjAxNi4yOTcgMi4wMDcuMjk3YTI2My4zNSAyNjMuMzUgMCAwIDEgMi42OTItLjM5IDgxLjEzIDgxLjEzIDAgMCAwIDIuNzE4LS40MDZjLjQ0LjA1MS44OS4wNjggMS4zNDYuMDUxYTEzLjEyIDEzLjEyIDAgMCAxIDEuNDA2LjAyNSA5LjYyNyA5LjYyNyAwIDAgMSAzLjA3My44MjJjLjI5Ny4xNDQuNTY3LjI4OC44MDUuNDE1LjI0NS4xMzUuNTA4LjM2NC44MDQuNjk0bC0yLjQzIDMuOTQ1Yy0uMjk2LS4yOTYtLjcxMS0uNTI1LTEuMjUzLS42NzctLjUzNC0uMTYtLjk2NS0uMjM3LTEuMjk2LS4yMzctLjIyIDAtLjQ0LS4wMTctLjY2LS4wNWEyLjc5NCAyLjc5NCAwIDAgMC0uNzUzIDBsLTYuOTUyLjk2NGMtLjk5LjE1My0xLjkxMy4wODUtMi43Ni0uMTk0LS44NTUtLjI4LTEuNTU4LS42NTItMi4xLTEuMTE4YTIwLjA0IDIwLjA0IDAgMCAxLTEuMzAzLTEuMTUxYy0uMzIyLS4zMjItLjU5My0uOTU3LS44MDUtMS44OTciLz48cGF0aCBmaWxsPSJ1cmwoI2EpIiBkPSJNMjYuMzIgMzkuMTk3YzAgMS4wOTIuMjQ1IDIuMDI0Ljc1MyAyLjc5NC41Ljc3IDEuMDQxIDEuMzcyIDEuNjI2IDEuNzk1LjkwNS42NjkgMi4yMzUgMSAzLjk4NyAxIC40MzIgMCAxLjI3OS0uMDk0IDIuNTMyLS4yOGE3NC43MzcgNzQuNzM3IDAgMCAxIDIuNDgtLjM1NmMuNjI3LS4wNzYgMS4wNS0uMTM1IDEuMjctLjE4NmE2LjUzIDYuNTMgMCAwIDEgMS45ODIuMDVjLjI2Mi4wNjguNTU5LjEyOC44OC4xODdhMS42IDEuNiAwIDAgMSAuODA1LjM4bDEuMTk0LTEuOTNhNy4zNzIgNy4zNzIgMCAwIDAtMi4xNi0uNzJjLTEuMjUyLS4yMi0yLjM1My0uMjYyLTMuMzAxLS4xNTEtLjI4LjAzMy0uNjQ0LjExOC0xLjEwMS4yNDUtLjQ1Ny4xMzYtMS4wNjcuMjYzLTEuODQ2LjM3Mi0xLjY3Ni4yNzItMi41NTcuMzk5LTIuNjU4LjM5OS0uNjQ0IDAtMS4yMDMtLjA3Ny0xLjY4NS0uMjQ2YTEwLjM3IDEwLjM3IDAgMCAxLTEuMjg3LS41NDJjLS44OC0uMzk4LTEuNzctMS4zMzgtMi42ODQtMi44MXptLTEuNzYyIDBoLS43OTVjLS45MzIgMS40OS0xLjgxMiAyLjQzLTIuNjU5IDIuODExLS4zOTguMTk1LS44My4zNzMtMS4zMTIuNTQyLS40ODMuMTctMS4wMzMuMjQ2LTEuNjYuMjQ2LS4xMTggMC0uOTk5LS4xMjctMi42NTgtLjM5OC0uNzg4LS4xMS0xLjQyMy0uMjM4LTEuODgtLjM3M2E4LjgyOCA4LjgyOCAwIDAgMC0xLjA5Mi0uMjQ1Yy0uOTQ4LS4xMS0yLjA0LS4wNjgtMy4zMDIuMTUyYTcuMDU2IDcuMDU2IDAgMCAwLTIuMTM0LjcybDEuMTk0IDEuOTNjLjE5NS0uMTk1LjQ1Ny0uMzIyLjc3OS0uMzgxLjMyMi0uMDYuNjE4LS4xMTkuODgtLjE4NmE2LjUzIDYuNTMgMCAwIDEgMS45ODItLjA1MWMuMjIuMDUuNjQzLjExIDEuMjcuMTg2LjYyNi4wNzYgMS40NjUuMTk1IDIuNTA2LjM1NiAxLjIzNi4xODYgMi4wODMuMjggMi41MzEuMjggMS43MzYgMCAzLjA2NS0uMzMxIDMuOTg4LTEgLjU2Ny0uNDIzIDEuMS0xLjAyNCAxLjYtMS43OTUuNTA4LS43Ny43NjItMS43MDIuNzYyLTIuNzk0bS44OS05LjM0N2MxLjYgMCAzLjE0LjEyNyA0LjYxNC4zNzIgMS42MTctLjU3NSAyLjc5NC0xLjQ4MSAzLjUyMi0yLjdhNi43NDUgNi43NDUgMCAwIDAgLjk0LTMuNDk3YzAtLjc2Mi0uMTg3LTEuNi0uNTY4LTIuNTIzLS4zOC0uOTE1LS45OTktMS43NDQtMS44NjItMi40OS0uOTc0LS44MTItMi4wNC0xLjcwMS0zLjItMi42NjZhMzMuMDkzIDMzLjA5MyAwIDAgMS0zLjQ0Ny0zLjM4N2MtMS4xNiAxLjI4Ny0yLjMxMSAyLjQyMS0zLjQ3IDMuMzg3YTQwNi41NSA0MDYuNTUgMCAwIDAtMy4xNzYgMi42NjdjLS44OC43NDUtMS40OTkgMS41NzQtMS44NzEgMi40ODktLjM3My45MjMtLjU1OSAxLjc2LS41NTkgMi41MjMgMCAxLjI3LjMwNSAyLjQzOC45MTQgMy40OTcuNzEyIDEuMjE5IDEuODk3IDIuMTI1IDMuNTQ4IDIuN2EyNy43NDkgMjcuNzQ5IDAgMCAxIDQuNjE0LS4zNzJ6bTAgNC41MTNjMS45MzggMCAzLjc5My4xOTQgNS41NzkuNTc1bC0xLjE4NS0zLjA1NmEyOC4yOTcgMjguMjk3IDAgMCAwLTQuMzk1LS4zNDdjLTEuNTA3IDAtMi45OC4xMTgtNC40MS4zNDdsLTEuMTk0IDMuMDU2YzEuNzY5LS4zOCAzLjY0LS41NzUgNS42MDQtLjU3NXptMC0yMy41MzhjMS4xMjYgMCAxLjY4NC0uNTU5IDEuNjg0LTEuNjg1cy0uNTU5LTEuNjkzLTEuNjg1LTEuNjkzLTEuNjg0LjU2Ny0xLjY4NCAxLjY5My41NTggMS42ODUgMS42ODQgMS42ODV6bTAgMjcuMDA5YTE4Ljk3IDE4Ljk3IDAgMCAwIDMuMjg1LS4yOGMxLjA2Ni0uMTk0IDIuMS0uNDIzIDMuMDktLjY4NS0xLjk0LS41MDgtNC4wNjQtLjc3LTYuMzc2LS43Ny0yLjM0NSAwLTQuNDcuMjYyLTYuMzc1Ljc3Ljk1Ny4yNjIgMS45NzMuNDkgMy4wNDguNjg2YTE5LjQ2IDE5LjQ2IDAgMCAwIDMuMzI3LjI3OXptLS44OS0xNC4zMzQtMi4wNjUtLjAyNmMtLjU2IDAtLjgzOS0uMjc5LS44MzktLjg0NiAwLS41NTkuMjgtLjgzOC44MzktLjgzOGgyLjA2NXYtMi4xMzRjMC0uNTc2LjI5Ny0uODcyLjg5LS44NzIuNTc1IDAgLjg3Mi4yOTYuODcyLjg3MnYyLjEzNGgyLjEzM2MuNTQyIDAgLjgxMy4yOC44MTMuODM4IDAgLjU2Ny0uMjcxLjg0Ni0uODEzLjg0NkgyNi4zMnYyLjAzMmMwIC42MDItLjI5Ny44OTgtLjg3My44OTgtLjU5MiAwLS44ODktLjI5Ni0uODg5LS44OTh6Ii8+PC9zdmc+", "wr": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjUwbW0iIGhlaWdodD0iNTBtbSIgZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGltYWdlLXJlbmRlcmluZz0ib3B0aW1pemVRdWFsaXR5IiBzaGFwZS1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdGV4dC1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdmlld0JveD0iMCAwIDUwIDUwIj48bGluZWFyR3JhZGllbnQgaWQ9ImEiIHgxPSIyMS4zNzYiIHgyPSI3Ny42NDEiIHkxPSIzNy40NjkiIHkyPSIzNy40NjkiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNmZmYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmYiIHN0b3Atb3BhY2l0eT0iMCIvPjwvbGluZWFyR3JhZGllbnQ+PHBhdGggZmlsbD0iIzFmMWExNyIgZD0iTTI4LjQwOCA5LjIyaDQuMjE2VjUuODI1aDYuNzk5djkuMjk2bC01LjUwMyA0LjI0MnYxMS44NjJsNC4yMTYgNC4yMTZ2NS4wOGgzLjc5M3Y1LjkyN0g4LjA3MVY0MC41MmgzLjc5M3YtNS4wOGw0LjI0Mi00LjIxNlYxOS4zNjNsLTUuNTA0LTQuMjQyVjUuODI1aDYuNzc0VjkuMjJoNC4yNDJWNS44MjVoNi43OXoiLz48cGF0aCBmaWxsPSJ1cmwoI2EpIiBkPSJtMzMuMDczIDE3LjY3OCAzLjE1LTIuNTU3aC0yMi40MmwzLjE3NSAyLjU1N3ptNy4xOTcgMjQuNTI4SDkuNzU2djIuNTU3SDQwLjI3em0tMy44NDQtNS4wNTVIMTMuNnYzLjM3aDIyLjgyNnptLTQuMjE3LTE3Ljc4OEgxNy44MTZ2MTEuODYyaDE0LjM5M3ptNS41MDQtNS45MjdWNy41MWgtMy4zOTV2My4zOTVoLTcuNjQ2VjcuNTFoLTMuMzQ0djMuMzk1aC03LjYyVjcuNTFoLTMuMzk1djUuOTI2em0tMS45MTQgMjIuMDA1LTIuNTQ4LTIuNTMxSDE2LjhsLTIuNiAyLjUzMXoiLz48L3N2Zz4=", "wq": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjUwbW0iIGhlaWdodD0iNTBtbSIgZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGltYWdlLXJlbmRlcmluZz0ib3B0aW1pemVRdWFsaXR5IiBzaGFwZS1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdGV4dC1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdmlld0JveD0iMCAwIDUwIDUwIj48bGluZWFyR3JhZGllbnQgaWQ9ImEiIHgxPSIyMS4yNTMiIHgyPSI3Ny42NDEiIHkxPSIzNy4yMjQiIHkyPSIzNy4zNDYiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNmZmYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmYiIHN0b3Atb3BhY2l0eT0iMCIvPjwvbGluZWFyR3JhZGllbnQ+PHBhdGggZmlsbD0iIzFmMWExNyIgc3Ryb2tlPSIjMWYxYTE3IiBzdHJva2Utd2lkdGg9Ii4wNzYiIGQ9Ik00NC41NDEgMTQuNzIzYy0uOTQgMC0xLjc0NC0uMzMtMi40MDQtLjk4MnMtLjk5MS0xLjQ0OC0uOTkxLTIuMzk2cTAtMS4zODQ1Ljk5LTIuMzg4Yy42Ni0uNjc3IDEuNDY1LTEuMDA3IDIuNDA1LTEuMDA3LjkzMSAwIDEuNzI3LjMzIDIuMzg4IDEuMDA3LjY2LjY3Ljk5IDEuNDY1Ljk5IDIuMzg4IDAgLjk0OC0uMzMgMS43NDQtLjk5IDIuMzk2YTMuMjggMy4yOCAwIDAgMS0yLjM4OC45ODJ6bS00LjMxIDI5LjIxOWMtLjgxMi43MS0yLjYzMyAxLjMwNC01LjQ2IDEuNzg2LTIuODI4LjQ3NC02LjA4OC43Mi05Ljc3MS43Mi0zLjc1IDAtNy4wNTMtLjI1NC05Ljg5OC0uNzQ1LTIuODQ0LS41LTQuNjQtMS4xMTgtNS4zODQtMS44NjNsMS41NjYtNS45NTItLjY5NC0zLjg5NUw4LjQwNSAzMC4yIDYuMjk3IDE0Ljc3NGwxLjIxLS40NzQgNi44IDExLjQ1NS4xNTItMTMuNjQgMS42ODUtLjI5NiA1LjE4MiAxMy43MTYgMi43NzYtMTQuNzU3aDEuNzJsMi43NzYgMTQuNzA2TDMzLjczIDExLjgybDEuNzEuMjk2LjE1MyAxMy42NCA2LjgyNC0xMS40OCAxLjE2LjU0MS0yLjA1OCAxNS4zNTktMi4yMSAzLjc5My0uNjk0IDMuOTQ1ek0xNC41MzUgMTEuOTg4Yy0uOTQ4IDAtMS43NTItLjMyMS0yLjQxMy0uOTczLS42Ni0uNjUyLS45OS0xLjQ1Ni0uOTktMi4zOTYgMC0uOTIzLjMzLTEuNzE5Ljk5LTIuMzhzMS40NjUtLjk5IDIuNDEzLS45OWMuOTIzIDAgMS43MTkuMzMgMi4zOC45OXMuOTkgMS40NTcuOTkgMi4zOGMwIC45NC0uMzMgMS43NDQtLjk5IDIuMzk2YTMuMjY2IDMuMjY2IDAgMCAxLTIuMzguOTczek01LjQgMTQuNzIzYy0uOTQgMC0xLjczNi0uMzMtMi4zODgtLjk4MnMtLjk4Mi0xLjQ0OC0uOTgyLTIuMzk2YzAtLjkyMy4zMy0xLjcxOS45ODItMi4zODhDMy42NjQgOC4yOCA0LjQ2IDcuOTUgNS40IDcuOTVjLjk0OCAwIDEuNzQ0LjMzIDIuNDEzIDEuMDA3LjY2LjY3Ljk5IDEuNDY1Ljk5IDIuMzg4IDAgLjk0OC0uMzMgMS43NDQtLjk5IDIuMzk2YTMuMzIzIDMuMzIzIDAgMCAxLTIuNDEzLjk4MnptMTkuNTUtMy45N2MtLjk0IDAtMS43NDUtLjMzLTIuMzk3LS45OTEtLjY1Mi0uNjYtLjk3NC0xLjQ2NS0uOTc0LTIuNDA1IDAtLjkzMS4zMjItMS43MjcuOTc0LTIuMzg3czEuNDU2LS45OSAyLjM5Ni0uOTljLjkyMyAwIDEuNzI3LjMzIDIuMzk2Ljk5YTMuMjMgMy4yMyAwIDAgMSAxIDIuMzg3YzAgLjk0LS4zMyAxLjc0NC0xIDIuNDA1LS42NjkuNjYtMS40NzMuOTktMi4zOTYuOTl6bTEwLjQxMyAxLjIzNWMtLjk0IDAtMS43MzYtLjMyMS0yLjM4Ny0uOTczLS42NTItLjY1Mi0uOTgzLTEuNDU2LS45ODMtMi4zOTYgMC0uOTIzLjMzLTEuNzE5Ljk4My0yLjM4czEuNDQ3LS45OSAyLjM4Ny0uOTljLjk0OCAwIDEuNzUzLjMzIDIuNDEzLjk5cy45OSAxLjQ1Ny45OSAyLjM4YzAgLjk0LS4zMyAxLjc0NC0uOTkgMi4zOTZzLTEuNDY1Ljk3My0yLjQxMy45NzN6Ii8+PHBhdGggZmlsbD0idXJsKCNhKSIgc3Ryb2tlPSIjMWYxYTE3IiBzdHJva2Utd2lkdGg9Ii4wNzYiIGQ9Ik0zOC4yMTcgNDMuMDQ0Yy0zLjAyMy0xLjI1My03LjQxNy0xLjg4LTEzLjE2Ni0xLjg4LTUuODc2IDAtMTAuMzEzLjY0NC0xMy4zMjcgMS45MzEgMi44OTYgMS4xNDMgNy4zMTYgMS43MSAxMy4yNSAxLjcxIDIuODQ1IDAgNS40NDUtLjE1MiA3Ljc5OC0uNDY1IDIuMzYzLS4zMTQgNC4xNzUtLjc0NSA1LjQ0NS0xLjI5NnpNMjQuOTQ5IDkuMDE3YzEuMTEgMCAxLjY2LS41NiAxLjY2LTEuNjYgMC0xLjA5Mi0uNTUtMS42NDItMS42Ni0xLjY0Mi0xLjA5MiAwLTEuNjM0LjU1LTEuNjM0IDEuNjQyIDAgMS4xLjU0MiAxLjY2IDEuNjM0IDEuNjZ6bTEyLjYyNCAyNC45NzZjLTMuMTkyLS44MTItNy4zNjYtMS4yMS0xMi41MjItMS4yMS01LjI5MiAwLTkuNTE3LjQwNi0xMi42NzUgMS4yMzZsLjM3MyAyLjM3OWMzLjIxNy0uNzYyIDcuMzIzLTEuMTQzIDEyLjMwMi0xLjE0MyA0Ljk0NCAwIDguOTc1LjM3MiAxMi4wOTkgMS4xMTd6bS42MTgtMS40OSAxLjYxNy0yLjg1M2E2LjQzMiA2LjQzMiAwIDAgMS0yLjQzLjQ3NGMtMi4yMTggMC0zLjk4Ny0uODk3LTUuMzA4LTIuNy0uOTkuODItMi4xIDEuMjM1LTMuMzI4IDEuMjM1LTEuNTgzIDAtMi44NTMtLjYxOC0zLjc5My0xLjg2Mi0xLjA1OCAxLjE2LTIuMzIgMS43NDQtMy43OTMgMS43NDQtMS4xOTQgMC0yLjI4Ni0uNDA2LTMuMjc2LTEuMjItMS4zODkgMS43Ny0zLjE4NCAyLjY1LTUuMzg1IDIuNjVhNy4wNTUgNy4wNTUgMCAwIDEtMi41MDYtLjQ2NWwxLjczNSAyLjk3MmMzLjIxLS45MjMgNy42Mi0xLjM4OSAxMy4yMjUtMS4zODkgNS43MDcgMCAxMC4xMTguNDc0IDEzLjI0MiAxLjQxNHptLTExLjEwOC01LjkyNi0yLjEwOC0xMi4xMzMtMi4xMDkgMTEuOTg5Yy4wNTEtLjAzNC4xNjEtLjExOS4zNDgtLjI1NC4zOC0uNzQ1Ljk1Ni0xLjExOCAxLjczNS0xLjExOC44NDcgMCAxLjM4OS4zNzMgMS42MzQgMS4xMTguMTAyLjEwMS4yNzEuMjM3LjUuMzk4em02Ljg2Ni40NzRWMTUuNTZsLTQuMDkgMTEuMjYxYy4zMTQtLjExLjU3Ny0uMjYyLjc5Ny0uNDQuMzMtLjQxNS43NzktLjYyNyAxLjMzOC0uNjI3LjY2IDAgMS4xOTMuMjk3IDEuNTkxLjg3Mi4wNDMuMDY4LjEwMi4xMzYuMTcuMjEyLjA2Ny4wNzYuMTM1LjE0NC4xOTQuMjEyem0tMTMuOTM2LS4zNDdMMTUuOTUgMTUuNTYydjExLjMzNmMuMDQzLS4wNjcuMTE5LS4xNDQuMjItLjI0NS4zMy0uNjk0Ljg3Mi0xLjA0MiAxLjYzNC0xLjA0Mi42MjcgMCAxLjE0My4yNjMgMS41NDEuNzk2LjQ0OS4xOTUuNjcuMjk3LjY3LjI5N3ptLTYuMyAxLjM4OEw4LjM4IDE4Ljg5bDEuMzYzIDguMzgyYy45NC42NiAxLjg2My45OSAyLjc1Mi45OS4zNDcgMCAuNzUzLS4wNTkgMS4yMTktLjE2OXptMjIuMzk1LjExOWMuMzgxLjExOC44MDUuMTc4IDEuMjcuMTc4IDEuMDA4IDAgMS45NDgtLjMxNCAyLjgyOC0uOTRsMS4zNjMtOC41ODV6bTEuNDkgMTIuNTU2LS43NDUtMi44MDNjLTMuMjQyLS43MS03LjIwNS0xLjA2Ni0xMS45MDQtMS4wNjYtNC42NDggMC04LjYxLjM1NS0xMS44NzggMS4wNjZsLS43NzEgMi44MjhjMy4wNzMtLjkzMSA3LjI5OC0xLjM4OCAxMi42NzUtMS4zODggNS4yNCAwIDkuNDQ4LjQ0OCAxMi42MjMgMS4zNjN6TTE0LjUzNSAxMC4yNTNjMS4wODQgMCAxLjYzNC0uNTQyIDEuNjM0LTEuNjM0cy0uNTUtMS42MzQtMS42MzQtMS42MzRjLTEuMTA5IDAtMS42NjguNTQyLTEuNjY4IDEuNjM0cy41NiAxLjYzNCAxLjY2OCAxLjYzNHptMjAuODI4IDBjMS4xMSAwIDEuNjY4LS41NDIgMS42NjgtMS42MzRzLS41NTktMS42MzQtMS42NjgtMS42MzRjLTEuMDgzIDAtMS42MzQuNTQyLTEuNjM0IDEuNjM0cy41NSAxLjYzNCAxLjYzNCAxLjYzNHpNNS40IDEyLjk4OGMxLjEwOSAwIDEuNjY4LS41NSAxLjY2OC0xLjY0MyAwLTEuMTEtLjU2LTEuNjYtMS42NjgtMS42Ni0xLjA4NCAwLTEuNjM0LjU1LTEuNjM0IDEuNjYgMCAxLjA5Mi41NSAxLjY0MyAxLjYzNCAxLjY0M3ptMzkuMTQxIDBjMS4wOTIgMCAxLjY0My0uNTUgMS42NDMtMS42NDMgMC0xLjExLS41NS0xLjY2LTEuNjQzLTEuNjYtMS4xIDAtMS42Ni41NS0xLjY2IDEuNjYgMCAxLjA5Mi41NiAxLjY0MyAxLjY2IDEuNjQzeiIvPjwvc3ZnPg==", "wk": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjUwbW0iIGhlaWdodD0iNTBtbSIgZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGltYWdlLXJlbmRlcmluZz0ib3B0aW1pemVRdWFsaXR5IiBzaGFwZS1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdGV4dC1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdmlld0JveD0iMCAwIDUwIDUwIj48bGluZWFyR3JhZGllbnQgaWQ9ImEiIHgxPSIyMS4zNzYiIHgyPSI3Ny42NDEiIHkxPSIzNy4zNDYiIHkyPSIzNy4zNDYiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNmZmYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmYiIHN0b3Atb3BhY2l0eT0iMCIvPjwvbGluZWFyR3JhZGllbnQ+PHBhdGggZmlsbD0iIzFmMWExNyIgZD0iTTI1LjgyMSAxMi4wMjJoLTEuNzZ2LTMuMjVoLTIuMDY3Yy0uNTU4IDAtLjgzOC0uMjcyLS44MzgtLjgyMnYtLjAyNWMwLS41NDIuMjgtLjgxMy44MzgtLjgxM2gyLjA2NlY1LjAwNGMwLS41ODUuMjk3LS44NzIuODktLjg3Mi41NzUgMCAuODcxLjI4Ny44NzEuODcydjIuMTA4aDIuMTM0Yy41NDIgMCAuODEzLjI3LjgxMy44MTN2LjAyNWMwIC41NS0uMjcxLjgyMS0uODEzLjgyMWwtMi4xMTcuMDI2ek0xMS4wMyAzNy43NDRsLS44MTMtNC42NGMtLjAxNyAwLS4wNDItLjAzMy0uMDc2LS4xMDEtLjA4NS0uMTE5LS4zMjItLjI3MS0uNzExLS40NTctLjM4MS0uMTk1LS44MzgtLjUxNy0xLjM0Ni0uOTgyYTQxLjk5IDQxLjk5IDAgMCAxLTEuNzAyLTEuNDkgOC41MDkgOC41MDkgMCAwIDEtMS4xLTEuMjM3QzQuMjczIDI3LjQ1IDMuNzA1IDI1Ljc3MiAzLjU5NSAyMy44Yy0uMTctMS44OTcuNjAxLTMuNzk0IDIuMzAzLTUuNjgyIDEuNzE5LTEuODggNC4wNDctMi43NjggNi45NjgtMi42NSAxLjA5Mi4wNjggMi4zOC4zMyAzLjg0NC43OTYuNDgzLjE5NS45NzQuMzkgMS40ODIuNTc2bDEuNDk4LjU4NGMuMjYzLjEzNi41LjI3MS42OTUuMzk4YTQuMzggNC4zOCAwIDAgMS0uMTI3LTEuMDQxYzAtMS4yODcuNDU3LTIuMzg4IDEuMzgtMy4zMDIuOTE0LS45MDYgMi4wMjMtMS4zNzIgMy4zMS0xLjM4OSAxLjI4NyAwIDIuMzg4LjQ2NiAzLjMwMiAxLjM4LjkwNi45MTUgMS4zNjMgMi4wMTUgMS4zNjMgMy4yODUgMCAuMjYzLS4wMzQuNjEtLjEwMSAxLjA0Mi4yMjgtLjE0NC40NTctLjI3MS42NjktLjM3My43NjItLjMzIDEuNzYtLjcyIDMuMDA1LTEuMTYgMS40MjMtLjQ4MiAyLjcwMS0uNzUzIDMuODQ0LS44MjEgMi45MjEtLjEzNiA1LjI0MS43NTMgNi45NDMgMi42NSAxLjY2OCAxLjg4OCAyLjQ0NyAzLjc4NSAyLjMyOCA1LjY4MS0uMTI3IDEuOTczLS43MDMgMy42NS0xLjcxIDUuMDM4LS4zMy40NDktLjcwMy44NjMtMS4xMTggMS4yNTNhNDAuNSA0MC41IDAgMCAxLTEuNjYgMS40NzNjLS41NDEuNDY2LTEuMDA3Ljc5Ni0xLjM4OC45ODItLjM4LjE4Ni0uNi4zNDctLjY2OS40NTdhLjI5NC4yOTQgMCAwIDEtLjA1LjA3N2MtLjAxNy4wMTctLjAyNi4wMzQtLjAyNi4wNWwtLjc5NiA0LjY2NiAxLjY0MyA2LjEyMWMtLjgzLjc0NS0yLjY4NCAxLjM1NS01LjU1NCAxLjgzNy0yLjg3OS40ODMtNi4yMDYuNzItOS45NzQuNzItMy44MzUgMC03LjIxNC0uMjU0LTEwLjExOC0uNzU0LTIuOTEyLS41MDgtNC43NDEtMS4xNDMtNS40ODYtMS44OTZ6Ii8+PHBhdGggZmlsbD0idXJsKCNhKSIgZD0iTTI1Ljc5NiAyOS41MzJjMi44NDUuMDMzIDUuNDQ0LjIwMyA3LjgwNi41MDggMi4zNy4zMDQgNC4yMjUuNjk0IDUuNTYzIDEuMTUxYTEyNi4zMiAxMjYuMzIgMCAwIDAgMi4wNTctMS42NTEgMTIuMDE4IDEyLjAxOCAwIDAgMCAxLjg2My0xLjg0NmMuNzg3LTEuMDA3IDEuMTg1LTIuMzM3IDEuMTg1LTMuOTk2IDAtMS40ODItLjM1Ni0yLjcyNi0xLjA2Ny0zLjcxNy0xLjI3LTEuODU0LTMuMjA5LTIuNzc3LTUuOC0yLjc3Ny0xLjU1NyAwLTMuMTQ5LjMyMi00Ljc5Mi45NjUtMS40MzkuNTg0LTIuNTMxIDEuMjI4LTMuMjY4IDEuOTQtMS4zODggMS4zODgtMi40MjEgMy4xNzQtMy4wODIgNS4zNS0uMjI4Ljc3OS0uMzY0IDEuNDktLjQwNiAyLjEyNXMtLjA2IDEuMjg3LS4wNiAxLjk0N3ptLTEzLjI1IDYuNjk3YzMuMTQtLjc5NiA3LjMwNi0xLjE5NCAxMi41MDUtMS4xOTQgNS4wODggMCA5LjIwMy4zOCAxMi4zMjcgMS4xNDNsLjYxOC0zLjY1Yy0zLjMyNy0uODcxLTcuNjctMS4zMTItMTMuMDQ3LTEuMzEyLTUuNDEgMC05Ljc0NS40NS0xMy4wMjIgMS4zMzh6bTI1LjI5OCA0LjQxLS43MzctMi44NDRjLTMuMjc2LS43MjgtNy4zMzItMS4wOTItMTIuMTU4LTEuMDkyLTQuODA5IDAtOC44NTYuMzY0LTEyLjEzMyAxLjA5MmwtLjc4NyAyLjg3YzMuMTU4LS45MjMgNy40NjgtMS4zODggMTIuOTQ2LTEuMzg4IDUuNDQ0IDAgOS43MjguNDU3IDEyLjg2OSAxLjM2M3ptLjY1MiAyLjMzOGMtMy4xOTItMS4yODctNy42OC0xLjk0LTEzLjQ0NS0xLjk0LTUuOTg2IDAtMTAuNTE2LjY2MS0xMy41OTggMS45OSAyLjkxMyAxLjE1MiA3LjQxNyAxLjczNiAxMy41MjIgMS43MzYgMi45MTIgMCA1LjU2Mi0uMTYgNy45NTgtLjQ4MyAyLjQwNS0uMzIxIDQuMjUtLjc2MiA1LjU2My0xLjMwM00yNC4wNzcgMjkuNTMyYy0uMDA4LS42NDQtLjAzNC0xLjI4Ny0uMDY4LTEuOTIycy0uMTYtMS4zNDctLjM3Mi0yLjEyNmMtLjY3Ny0yLjIxLTEuNzAyLTMuOTk2LTMuMDgyLTUuMzUtLjcxMS0uNjk1LTEuNzk1LTEuMzQ3LTMuMjY4LTEuOTQtMS42ODUtLjY2LTMuMjg1LS45OS00Ljc5Mi0uOTktMi42MDggMC00LjU0Ny45MzEtNS44IDIuODAzLS43MTEuOTktMS4wNjcgMi4yMzUtMS4wNjcgMy43MTYgMCAxLjYyNi4zOTggMi45NTUgMS4xODYgMy45OTcuNDgyLjYxIDEuMDkyIDEuMjI3IDEuODM3IDEuODM3czEuNDQgMS4xNjggMi4wODMgMS42NmMyLjg5NS0xLjA0MiA3LjM0LTEuNiAxMy4zNDMtMS42ODVtLjg3Mi00LjYxNWMuMTE5LS40NjUuMjEyLS43ODcuMjk2LS45NjUuMTctLjY0My4zNTYtMS4xOTQuNTc2LTEuNjQzLjA5My0uMjc5LjIzNy0uNi40MzItLjk3My4xODYtLjM3My4zOS0uODA1LjYxLTEuMjc5LjEyNy0uMjguMjctLjYyNi40MTUtMS4wMzMuMTUyLS40MDYuMzA0LS44MDQuNDQ4LTEuMjAyLjEzNi0uMzMuMjAzLS42ODYuMjAzLTEuMDY3IDAtLjgxMy0uMjk2LTEuNDk4LS44NzItMi4wNjYtLjU3NS0uNTc1LTEuMjc4LS44NjMtMi4xMDgtLjg2My0xLjk2NCAwLTIuOTU1Ljk5LTIuOTU1IDIuOTU1IDAgLjM4LjA2OC43MzYuMjAzIDEuMDY3LjM2NSAxLjA3NS42NDQgMS44Mi44MzkgMi4yMzUuMjIuNDc0LjQxNS45MDYuNiAxLjI3OC4xNzkuMzczLjM0LjY5NC40NjYuOTc0LjIyLjU1LjM5OCAxLjA5Mi41NSAxLjY0Mi4wMzUuMDk0LjEyOC40MTUuMjk3Ljk0Ii8+PC9zdmc+", "bp": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjUwbW0iIGhlaWdodD0iNTBtbSIgZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGltYWdlLXJlbmRlcmluZz0ib3B0aW1pemVRdWFsaXR5IiBzaGFwZS1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdGV4dC1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdmlld0JveD0iMCAwIDUwIDUwIj48cGF0aCBmaWxsPSIjMWYxYTE3IiBkPSJNMjUgNDYuNDQ4SDExLjYwNmExMy4xMzkgMTMuMTM5IDAgMCAxLS45OS01LjA0M2MwLTIuOTc1Ljg2My01LjY0NCAyLjU5OC04LjAxOCAxLjczNi0yLjM2NSAzLjk3MS00LjA1NCA2LjY5Ny01LjA2N2E2LjgyNCA2LjgyNCAwIDAgMS0yLjg2MS0yLjM5OGMtLjczNy0xLjA3MS0xLjEtMi4yODMtMS4xLTMuNjM0IDAtMS42OS41NzUtMy4xNTYgMS43MzUtNC4zOTIgMS4xNTEtMS4yNDQgMi41NzQtMS45NjEgNC4yNjctMi4xNS0xLjM0Ni0uOTgxLTIuMDE1LTIuMjgzLTIuMDE1LTMuODkgMC0xLjM1MS40OTEtMi41MTMgMS40ODItMy40NzcuOTgyLS45NjQgMi4xNzYtMS40NDIgMy41ODEtMS40NDIgMS4zODkgMCAyLjU4Mi40NzggMy41NzMgMS40NDJzMS40OSAyLjEyNiAxLjQ5IDMuNDc3YzAgMS42MDctLjY2OSAyLjkwOS0yLjAxNSAzLjg5IDEuNjkzLjE4OSAzLjExNi45MDYgNC4yNjcgMi4xNSAxLjE2IDEuMjM2IDEuNzM2IDIuNzAzIDEuNzM2IDQuMzkyIDAgMS4zNTEtLjM3MyAyLjU2My0xLjEyNiAzLjYzNGE3LjAzNiA3LjAzNiAwIDAgMS0yLjg2MiAyLjM5OGMyLjcyNiAxLjAxMyA0Ljk2MiAyLjcwMiA2LjY5NyA1LjA2NyAxLjczNiAyLjM3NCAyLjYgNS4wNDMgMi42IDguMDE4cTAgMi42MDg1LS45NjYgNS4wNDN6Ii8+PC9zdmc+", "bn": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjUwbW0iIGhlaWdodD0iNTBtbSIgZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGltYWdlLXJlbmRlcmluZz0ib3B0aW1pemVRdWFsaXR5IiBzaGFwZS1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdGV4dC1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdmlld0JveD0iMCAwIDUwIDUwIj48bGluZWFyR3JhZGllbnQgaWQ9ImEiIHgxPSIyMS4yNTMiIHgyPSI3Ny42NDEiIHkxPSIzNy41OTIiIHkyPSIzNy40NjkiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNmZmYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmYiIHN0b3Atb3BhY2l0eT0iMCIvPjwvbGluZWFyR3JhZGllbnQ+PHBhdGggZmlsbD0iIzFmMWExNyIgZD0iTTI2LjE3OCA5LjM5NWMyLjYuMTcgNS4wMDQuODM4IDcuMjIyIDIuMDE1IDIuMjEgMS4xNjkgNC4wOTggMi42NzYgNS42NTYgNC41MTMgMS4wOTIgMS4yODcgMi4xMTcgMi44NDUgMy4wODIgNC42NjVhMjguNjg0IDI4LjY4NCAwIDAgMSAyLjMyIDUuNzc0IDM2LjUxMSAzNi41MTEgMCAwIDEgMS4yNTMgNy40NmMuMTc3IDIuNTk5LjI2MiA1LjAxMi4yNjIgNy4yM3Y1LjQwMkgxNS40NjhjLS4xNTMgMC0uMjItLjQwNy0uMjEyLTEuMjEuMDA5LS44MTQuMDYtMS40NjYuMTYtMS45NjUuMDYtLjM5OC4yMjEtLjk1Ny40NjctMS42ODUuMjU0LS43MjguNjYtMS42MDkgMS4yNDQtMi42NS4yNjMtLjUzNC44OS0xLjMwNCAxLjg4LTIuMzIuOTk5LTEuMDE2IDIuMTMzLTIuMjAxIDMuNDI5LTMuNTM5Ljc0NS0uNzYyIDEuMzItMS43MTkgMS43NDQtMi44NzkuNDIzLTEuMTUxLjYwMS0yLjIwMS41MzMtMy4xNWE4LjM3IDguMzcgMCAwIDEtMi4wMDYgMS4yMmMtMy41MDUgMS4yNTMtNi4wNDUgMy4wNzMtNy42MTIgNS40NTItLjExOC4xNTMtLjQ5LjgyMi0xLjExNyAyLjAxNS0uMzMuNjI3LS42MTggMS4wNTktLjg0NyAxLjI4Ny0uMzEzLjMxNC0uNzcuNDkxLTEuMzYzLjUyNS0uOTIzLjA0My0xLjY0My0uMzk4LTIuMTYtMS4zNDYtLjY5My4yMDMtMS4zMTIuMjg4LTEuODYyLjI1NC0uOTIzLS4zNDctMS41OTItLjcyLTIuMDA2LTEuMTE3LS44NDctLjg0Ny0xLjM4OS0xLjY4NS0xLjY1MS0yLjUzMmE5LjQzIDkuNDMgMCAwIDEtLjM4MS0yLjcyNmMwLTEuMzg5Ljg1NS0zLjIyNiAyLjU4Mi01LjUxMiAyLjAxNS0yLjYyNSAzLjA5LTQuNjMxIDMuMjE3LTYuMDAzIDAtLjU5My4wNi0xLjI2MS4xNzgtMi4wMDdhNC4xOTggNC4xOTggMCAwIDEgLjYxOC0xLjQ5Yy4yMi0uMzMuMzY0LS41NTguNDMyLS42NzcuMDc2LS4xMjcuMjEyLS4zMTMuNDE1LS41NTkuMTQ0LS4yMDMuMjctLjM1NS4zNzItLjQ1Ny4wOTMtLjExLjIyLS4yNTQuMzczLS40NC4xNzgtLjIxMi40MDYtLjQ1Ny42OTQtLjc0NWExOC4wNiAxOC4wNiAwIDAgMS0xLjA2Ny03LjQ2YzMuMjg1IDEuMTY5IDYuMDU0IDMuMDE1IDguMjggNS41My41NTEtMS44NzIgMS42MjYtMy4zODcgMy4yMjYtNC41MzkgMS4zMjEuOTIzIDIuMzcxIDIuMTUgMy4xNSAzLjY2NiIvPjxwYXRoIGZpbGw9InVybCgjYSkiIGQ9Im0xNS42ODggMTcuNzg2LjU0Mi0uMjhjLjUtLjE5NC42NTItLjU1OS40NzQtMS4wOTItLjE5NS0uNDkxLS41NzYtLjY2LTEuMTQzLS40OTEtMS45NDcuNzExLTMuMjk0IDIuMDE1LTQuMDM5IDMuOTItLjExOC41NDIuMDc2LjkxNC41OTMgMS4xMTguNTE2LjE2Ljg2NC0uMDE3IDEuMDQxLS41NS4xMzYtLjI4LjIyOS0uNDY2LjI5Ny0uNTQzLjE4Ni4xNDQuNDIzLjI0Ni43Mi4yOTcgMS4wMDcuMTYgMS42LS4yOCAxLjc2LTEuMzM4YTEuNDk4IDEuNDk4IDAgMCAwLS4yNDUtMS4wNDFNMTEuNTczIDM0LjU1Yy4wNi0uMTUzLjE3LS4zNzMuMzIyLS42Ny4yOC0uNjkzLjQxNS0xLjEwOC40MTUtMS4yNDQtLjAyNi0uNDU3LS4yNzEtLjY5NC0uNzItLjY5NC0uMzMgMC0uNzExLjQ3NC0xLjE2IDEuNDE0YS45Ny45NyAwIDAgMS0uMjk2LjM0N2MtLjQ0OS40NjYtLjM4MS44NTUuMTk0IDEuMTY4LjUzNC4zMTQuOTQuMjEyIDEuMjQ1LS4zMjFtMTQuNjMtOS4yMDRjMS4xNi0xLjUyNCAxLjcyOC0zLjIxNyAxLjcxLTUuMDgtLjA2Ny0uNTUtLjM4LS44Mi0uOTQtLjgyLS43NjEgMC0xLjA1Ny4yNzktLjg5Ny44MzcuMDUxLjkxNS0uMDMzIDEuNjY4LS4yNyAyLjI2MS0uMzgyLjk0LS44MDUgMS42NDMtMS4yNjIgMi4xMDgtLjI1NC41LS4xMDIuODY0LjQ0OSAxLjA5Mi41MjUuMjQ2LjkzMS4xMTkgMS4yMS0uMzk4TTE5LjcyNiAxMy4yNGE2Ljc5OCA2Ljc5OCAwIDAgMSAuMDUxLTEuOTNjLS45OS4xOTQtMS45MjIuNjYtMi44MDIgMS4zODgtLjUyNS4yOC0uNjUyLjY3LS4zNzMgMS4xNjkuMjguNTA4LjY3LjU5MiAxLjE2OS4yNDUuMzQ3LS4xODYuNjY5LS4zNTUuOTU2LS41MDguMjg4LS4xNi42MTgtLjI4IDEtLjM2NHptMjMuMjUgMzEuNDU0Yy0uMDE3IDAgMC0uNDQ5LjA0Mi0xLjM0Ni4xMzEtMy4xMDguMDk2LTYuMjIxLjA3Ni05LjMzYTI2LjgzNyAyNi44MzcgMCAwIDAtLjg4OS02LjYxM2MtLjg0LTMuMzEtMi4xMjQtNi40ODUtNC4wNzItOS4yOTctMi42MzQtMy44NDUtNi44MTQtNi4wMzMtMTEuMjg2LTYuOTc2LjEyNi43NjYuMDMzIDEuNTQuMDc2IDIuMzExYTI1LjgyIDI1LjgyIDAgMCAxIDQuNTM4IDIuMDMyYzQuMjQxIDIuNTU1IDYuNDE0IDcuMjc2IDcuMTk3IDExLjkzIDEuMjcyIDYuMTU0LjQ1MyAxMS41NTcuODEzIDE3LjI4OXpNOS40MzkgMzAuMTM5Yy40NzUtLjM0LjUyNS0uNzI5LjE0NC0xLjE5NC0uMzk4LS4zODEtLjgzLS40MTUtMS4zMTItLjEwMi0xLjAwNy42Ni0xLjU1IDEuNTMzLTEuNjE3IDIuNjA4LjAxNy41NDIuMzQ3LjgwNC45NzQuNzcuNTkyLS4wNS44OC0uMzU1Ljg2My0uOTIyLjEzNi0uNTI1LjQ0OS0uOTE1Ljk0OC0xLjE2Ii8+PC9zdmc+", "bb": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjUwbW0iIGhlaWdodD0iNTBtbSIgZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGltYWdlLXJlbmRlcmluZz0ib3B0aW1pemVRdWFsaXR5IiBzaGFwZS1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdGV4dC1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdmlld0JveD0iMCAwIDUwIDUwIj48bGluZWFyR3JhZGllbnQgaWQ9ImEiIHgxPSIyMS4wOTQiIHgyPSI3Ny42NjkiIHkxPSIzNy4xMDEiIHkyPSIzNy40NjkiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNmZmYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmYiIHN0b3Atb3BhY2l0eT0iMCIvPjwvbGluZWFyR3JhZGllbnQ+PHBhdGggZmlsbD0iIzFmMWExNyIgZD0iTTI1IDQyLjE2MmMtLjIyOS45NC0uNTE2IDEuNTkyLS44NDcgMS45NTYtLjMzLjM2NC0uNzYyLjc0NS0xLjMxMiAxLjE0My0uNTkzLjQxNS0xLjI5NS43NjItMi4xMDggMS4wNXMtMS43MS4zNjQtMi43MDEuMjExbC02Ljk2OC0uOTY1YTIuODU4IDIuODU4IDAgMCAwLS43NjIgMGMtLjIyLjAzNC0uNDMyLjA1MS0uNjM1LjA1MS0uMzQ3IDAtLjc4Ny4wNzYtMS4zMi4yMzctLjU0My4xNTMtLjk1OC4zODEtMS4yNTQuNjc3bC0yLjQwNS0zLjk0NWMuMjk3LS4zMy41Ni0uNTU5Ljc4OC0uNjk0LjIzNy0uMTI3LjUwOC0uMjcxLjgyMS0uNDE1YTkuMTc5IDkuMTc5IDAgMCAxIDMuMDczLS44MjFjLjQ2Ni0uMDM0LjkyMy0uMDQzIDEuMzY0LS4wMjZhOS44IDkuOCAwIDAgMCAxLjM5Ny0uMDVjLjg4OS4xNTIgMS43ODYuMjg3IDIuNjg0LjQwNi45MDUuMTI3IDEuODExLjI1NCAyLjcxNy4zOS45OTEgMCAxLjY2LS4xMDIgMi4wMDctLjI5Ny4xODYtLjEwMi40NzQtLjI4OC44NzItLjU1LjM5OC0uMjYzLjc5Ni0uNjUyIDEuMTk0LTEuMTY5LS44OC0uMDkzLTEuNzctLjI2Mi0yLjY4NC0uNTA4YTI0LjA5NCAyNC4wOTQgMCAwIDEtMi40MDUtLjc1M2wyLjU4My02LjQwMWMtMS4yOTYtLjc0NS0yLjE5My0xLjMzOC0yLjcxLTEuNzk1YTUuMyA1LjMgMCAwIDEtMS4yMS0xLjU3NWMtLjQzMi0uNzYyLS43MTItMS40OTgtLjgzLTIuMjFhOS4zNDEgOS4zNDEgMCAwIDEtLjE2LTEuOTEzYy4wMTYtLjk5LjI0NS0yLjA4My43MDItMy4yODUuNDU3LTEuMTk0IDEuMzEyLTIuMjcgMi41NjUtMy4yMDlhNzkuMDkxIDc5LjA5MSAwIDAgMCAzLjA1Ny0yLjQ1NSAyNy43NDYgMjcuNzQ2IDAgMCAwIDIuOTQ2LTIuOTU1Yy0xLjIyLS42MjctMS44MjktMS42MjYtMS44MjktMi45OTcgMC0uOTMyLjMyMi0xLjcyLjk3NC0yLjM4OC42NTItLjY2IDEuNDU2LS45OSAyLjM5Ni0uOTkuOTIzIDAgMS43MTkuMzMgMi4zOC45OS42Ni42NjkuOTkgMS40NTYuOTkgMi4zODhxMCAyLjAzMS0xLjgzIDIuOTk3YTI2Ljc5NiAyNi43OTYgMCAwIDAgMi45MTQgMi45NTUgNTYuNzQgNTYuNzQgMCAwIDAgMy4wOSAyLjQ1NWMxLjIzNi45NCAyLjA4MyAyLjAxNSAyLjUyMyAzLjIwOS40NDkgMS4yMDIuNjk0IDIuMjk0LjcyIDMuMjg1IDAgLjU2Ny0uMDUxIDEuMjAyLS4xNyAxLjkxM3MtLjM4IDEuNDQ4LS43OTYgMi4yMWE2LjA4NCA2LjA4NCAwIDAgMS0xLjI1MyAxLjU3NWMtLjUuNDU3LTEuMzg4IDEuMDUtMi42NjcgMS43OTVsMi41ODMgNi40Yy0uNzI5LjI2My0xLjU1LjUxNy0yLjQ1Ni43NTQtLjkxNC4yNDYtMS43ODYuNDE1LTIuNjMzLjUwOC4zODEuNTE3Ljc3LjkwNiAxLjE2OCAxLjE2OS4zOTguMjYyLjY5NS40NDguODk4LjU1LjM0Ny4xOTUgMS4wMTYuMjk2IDIuMDA3LjI5NmEyNjMuMzUgMjYzLjM1IDAgMCAxIDIuNjkyLS4zOSA4MS4xMyA4MS4xMyAwIDAgMCAyLjcxOC0uNDA2Yy40NC4wNTEuODg5LjA2OCAxLjM0Ni4wNTFhMTMuMTIgMTMuMTIgMCAwIDEgMS40MDUuMDI2IDkuNjI3IDkuNjI3IDAgMCAxIDMuMDc0LjgyYy4yOTYuMTQ1LjU2Ny4yODkuODA0LjQxNi4yNDYuMTM1LjUwOC4zNjQuODA0LjY5NGwtMi40MyAzLjk0NWMtLjI5Ni0uMjk2LS43MS0uNTI0LTEuMjUzLS42NzctLjUzMy0uMTYtLjk2NS0uMjM3LTEuMjk1LS4yMzctLjIyIDAtLjQ0LS4wMTctLjY2LS4wNWEyLjc5NCAyLjc5NCAwIDAgMC0uNzU0IDBsLTYuOTUuOTY0Yy0uOTkyLjE1My0xLjkxNC4wODUtMi43NjEtLjE5NC0uODU1LS4yOC0xLjU1OC0uNjUyLTIuMS0xLjExOC0uNTQyLS40NDktLjk4Mi0uODMtMS4zMDQtMS4xNTEtLjMyMS0uMzIyLS41OTItLjk1Ny0uODA0LTEuODk3Ii8+PHBhdGggZmlsbD0idXJsKCNhKSIgZD0iTTI0LjA4NiAyMy43MDV2Mi4xMDhjMCAuNjEuMzA0LjkxNC45MTQuOTE0cy45MTQtLjMwNC45MTQtLjkxNHYtMi4xMzRoMi4yMzZjLjU3NSAwIC44NzItLjI5Ni44NzItLjg5NyAwLS41OTMtLjI5Ny0uODg5LS44NzItLjg4OWgtMi4yMzZ2LTIuMjM1YzAtLjYxLS4zMDQtLjkxNS0uOTE0LS45MTVzLS45MTQuMzA1LS45MTQuOTE1djIuMjM1SDIxLjljLS41ODQgMC0uODcyLjI5Ni0uODcyLjg4OSAwIC42MDEuMjg4Ljg5Ny44NzIuODk3em03LjUxIDEzLjc0MS0xLjA0Mi0yLjUzMWMtMS42ODUtLjM2NC0zLjUzOS0uNTQyLTUuNTU0LS41NDItMS45OTggMC0zLjgzNS4xNzgtNS41MDMuNTQybC0xLjA0MiAyLjUwNmMyLjA1LS41MTcgNC4yMzQtLjc3IDYuNTQ1LS43NyAyLjI4NiAwIDQuNDc5LjI2MiA2LjU5Ni43OTVtLTIuMDgzLTUuMTE0LS43Mi0xLjczNXYtLjY3YTI3LjAzIDI3LjAzIDAgMCAwLTMuNzkzLS4yNyAyNy4zNSAyNy4zNSAwIDAgMC0zLjc2OC4yN2wtLjAyNS42Ny0uNjY5IDEuNzM1QTI1Ljg1IDI1Ljg1IDAgMCAxIDI1IDMxLjk2YzEuNTkyIDAgMy4wOS4xMjcgNC41MTMuMzcybS0uODY0IDkuMzgxYy0uNjYtLjUtMS4zMy0xLjI4Ny0xLjk5LTIuMzYyaC0uNzg3YzAgLjgxMy4xODYgMS42LjU2NyAyLjM2MnptLTUuMTE0IDBjLjM4MS0uODEyLjU3Ni0xLjYuNTc2LTIuMzYyaC0uNzk2Yy0uNjQzIDEuMDU5LTEuMzEyIDEuODQ2LTIuMDE1IDIuMzYyeiIvPjwvc3ZnPg==", "br": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjUwbW0iIGhlaWdodD0iNTBtbSIgZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGltYWdlLXJlbmRlcmluZz0ib3B0aW1pemVRdWFsaXR5IiBzaGFwZS1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdGV4dC1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdmlld0JveD0iMCAwIDUwIDUwIj48bGluZWFyR3JhZGllbnQgaWQ9ImEiIHgxPSIyMS4xOTIiIHgyPSI3Ny43MzYiIHkxPSIzNy41NTIiIHkyPSIzNy40MjkiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNmZmYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmYiIHN0b3Atb3BhY2l0eT0iMCIvPjwvbGluZWFyR3JhZGllbnQ+PHBhdGggZmlsbD0iIzFmMWExNyIgZD0iTTI4LjQwOCA5LjIyaDQuMjE2VjUuODI1aDYuNzk5djkuMjk2bC01LjUwMyA0LjI0MnYxMS44NjJsNC4yMTYgNC4yMTZ2NS4wOGgzLjc5M3Y1LjkyN0g4LjA3MVY0MC41MmgzLjc5M3YtNS4wOGw0LjI0Mi00LjIxNlYxOS4zNjNsLTUuNTA0LTQuMjQyVjUuODI1aDYuNzc0VjkuMjJoNC4yNDJWNS44MjVoNi43OXoiLz48cGF0aCBmaWxsPSJ1cmwoI2EpIiBkPSJNMjUuMDEzIDM1LjA0M2gtMTAuMjdMMTMuNiAzNi4xMXYxLjQ0aDIyLjgyNnYtMS40NGwtMS4xNDMtMS4wNjd6TTEzLjYgNDAuMTIzdjIuNTMyaDIyLjgyNnYtMi41MzJ6TTI1LjAxMyAxMy4wNGgtMTIuN3YxLjE0MmwxLjgxMiAxLjM2NGgyMS44MDFsMS43NjEtMS4zNjRWMTMuMDR6bTAgNC4xOWgtOC42NzlsMS40ODIgMS4xNjl2MS40MTRoMTQuMzkzdi0xLjQxNGwxLjQ4Mi0xLjE2OHptMCAxMy41NDdoLTcuMTk3djEuMTQzbC0xLjQ4MiAxLjQ0aDE3LjM1N2wtMS40ODItMS40NHYtMS4xNDN6Ii8+PC9zdmc+", "bq": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjUwbW0iIGhlaWdodD0iNTBtbSIgZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGltYWdlLXJlbmRlcmluZz0ib3B0aW1pemVRdWFsaXR5IiBzaGFwZS1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdGV4dC1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdmlld0JveD0iMCAwIDUwIDUwIj48bGluZWFyR3JhZGllbnQgaWQ9ImEiIHgxPSIyMS4yNTMiIHgyPSI3Ny43NjQiIHkxPSIzNy4yMjQiIHkyPSIzNy4zNiIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2ZmZiIgc3RvcC1vcGFjaXR5PSIwIi8+PC9saW5lYXJHcmFkaWVudD48cGF0aCBmaWxsPSIjMWYxYTE3IiBkPSJNMjQuOTUgMTAuNzUyYy0uOTQgMC0xLjc0NS0uMzMtMi4zOTctLjk5cy0uOTc0LTEuNDY1LS45NzQtMi40MDVjMC0uOTMxLjMyMi0xLjcyNy45NzQtMi4zODdzMS40NTYtLjk5IDIuMzk2LS45OWMuOTIzIDAgMS43MjcuMzMgMi4zOTYuOTlhMy4yMyAzLjIzIDAgMCAxIDEgMi4zODdjMCAuOTQtLjMzIDEuNzQ0LTEgMi40MDUtLjY2OS42Ni0xLjQ3My45OS0yLjM5Ni45OXptMTUuMjgxIDMzLjE5Yy0uODEyLjcxLTIuNjMzIDEuMzA0LTUuNDYgMS43ODYtMi44MjguNDc0LTYuMDg4LjcyLTkuNzcxLjcyLTMuNzUgMC03LjA1My0uMjU0LTkuODk4LS43NDUtMi44NDQtLjUtNC42NC0xLjExOC01LjM4NC0xLjg2M2wxLjU2Ni01Ljk1Mi0uNjk0LTMuODk1TDguNDA1IDMwLjIgNi4yOTcgMTQuNzc0bDEuMjEtLjQ3NCA2LjggMTEuNDU1LjE1Mi0xMy42NCAxLjY4NS0uMjk2IDUuMTgyIDEzLjcxNiAyLjc3Ni0xNC43NTdoMS43MmwyLjc3NiAxNC43MDZMMzMuNzMgMTEuODJsMS43MS4yOTYuMTUzIDEzLjY0IDYuODI0LTExLjQ4IDEuMTYuNTQxLTIuMDU4IDE1LjM1OS0yLjIxIDMuNzkzLS42OTQgMy45NDV6TTE0LjUzNSAxMS45ODljLS45NDggMC0xLjc1Mi0uMzIyLTIuNDEzLS45NzQtLjY2LS42NTItLjk5LTEuNDU2LS45OS0yLjM5NiAwLS45MjMuMzMtMS43MTkuOTktMi4zOHMxLjQ2NS0uOTkgMi40MTMtLjk5Yy45MjMgMCAxLjcxOS4zMyAyLjM4Ljk5cy45OSAxLjQ1Ny45OSAyLjM4YzAgLjk0LS4zMyAxLjc0NC0uOTkgMi4zOTZhMy4yNjYgMy4yNjYgMCAwIDEtMi4zOC45NzRtMjAuODI4IDBjLS45NCAwLTEuNzM2LS4zMjItMi4zODctLjk3NC0uNjUyLS42NTItLjk4Mi0xLjQ1Ni0uOTgyLTIuMzk2IDAtLjkyMy4zMy0xLjcxOS45ODItMi4zOHMxLjQ0Ny0uOTkgMi4zODctLjk5Yy45NDggMCAxLjc1My4zMyAyLjQxMy45OXMuOTkgMS40NTcuOTkgMi4zOGMwIC45NC0uMzMgMS43NDQtLjk5IDIuMzk2cy0xLjQ2NS45NzQtMi40MTMuOTc0TTUuNCAxNC43MjNjLS45NCAwLTEuNzM2LS4zMy0yLjM4OC0uOTgycy0uOTgyLTEuNDQ4LS45ODItMi4zOTZjMC0uOTIzLjMzLTEuNzE5Ljk4Mi0yLjM4OEMzLjY2NCA4LjI4IDQuNDYgNy45NSA1LjQgNy45NWMuOTQ4IDAgMS43NDQuMzMgMi40MTMgMS4wMDcuNjYuNjcuOTkgMS40NjUuOTkgMi4zODggMCAuOTQ4LS4zMyAxLjc0NC0uOTkgMi4zOTZhMy4zMjMgMy4zMjMgMCAwIDEtMi40MTMuOTgybTM5LjE0MSAwYy0uOTQgMC0xLjc0NC0uMzMtMi40MDQtLjk4MnMtLjk5MS0xLjQ0OC0uOTkxLTIuMzk2cTAtMS4zODQ1Ljk5LTIuMzg4Yy42Ni0uNjc3IDEuNDY1LTEuMDA3IDIuNDA1LTEuMDA3LjkzMSAwIDEuNzI3LjMzIDIuMzg4IDEuMDA3LjY2LjY3Ljk5IDEuNDY1Ljk5IDIuMzg4IDAgLjk0OC0uMzMgMS43NDQtLjk5IDIuMzk2YTMuMjggMy4yOCAwIDAgMS0yLjM4OC45ODIiLz48cGF0aCBmaWxsPSJ1cmwoI2EpIiBkPSJNMzcuMiAzNS43M2MtMy4wNC0uODQtNy4wOTUtMS4yNjItMTIuMTUtMS4yNjItNS4wOTYgMC05LjE5NC40MzEtMTIuMzAxIDEuMjg2bC4zNzIgMi41MDdjMy4xMjQtLjgxMyA3LjA5NS0xLjIyIDExLjkzLTEuMjIgNC44MDkgMCA4LjcyOS4zOTggMTEuNzUyIDEuMTk0em0xLjczNi00LjQzN2MtMS4zNzItLjUtMy4zMDItLjkwNi01Ljc5MS0xLjIyOC0yLjQ5LS4zMjItNS4yMzMtLjQ4My04LjI0Ny0uNDgzLTIuOTQ2IDAtNS42MzguMTUzLTguMDg1LjQ1OC0yLjQ0Ny4zMDQtNC4zNzguNzAyLTUuNzgzIDEuMjAybDEuMjQ1IDIuMjUyYzEuMzg4LS40MDYgMy4xOTEtLjcwMyA1LjQxLS44OSAyLjIxLS4xNzcgNC42MzEtLjI3IDcuMjY0LS4yN3M1LjA2My4wOTMgNy4yOS4yN3EzLjM1MjUuMjgwNSA1LjQzNi45MTV6bS0xLjA5MiAxMS44NTMtLjczNy0yLjkzYy0zLjIyNi0uNzM2LTcuMjgxLTEuMTA5LTEyLjE1OC0xLjEwOS00LjgyNiAwLTguODY0LjM3My0xMi4xMDcgMS4xMWwtLjc4OCAyLjk1NGMzLjE0Mi0uOTU2IDcuNDQzLTEuNDQgMTIuOTItMS40NCAyLjYyNSAwIDUuMDcyLjEzNiA3LjMxNi4zOTkgMi4yNTIuMjYyIDQuMTA2LjYwMSA1LjU1NCAxLjAxNiIvPjwvc3ZnPg==", "bk": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHN0eWxlPSJjb2xvci1zY2hlbWU6bGlnaHQgb25seSIgd2lkdGg9IjUwbW0iIGhlaWdodD0iNTBtbSIgZmlsbC1ydWxlPSJldmVub2RkIiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIGltYWdlLXJlbmRlcmluZz0ib3B0aW1pemVRdWFsaXR5IiBzaGFwZS1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdGV4dC1yZW5kZXJpbmc9Imdlb21ldHJpY1ByZWNpc2lvbiIgdmlld0JveD0iMCAwIDUwIDUwIj48bGluZWFyR3JhZGllbnQgaWQ9ImEiIHgxPSIyMS4xMyIgeDI9Ijc3Ljc2NCIgeTE9IjM3LjIyNCIgeTI9IjM3LjQ2OSIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2ZmZiIgc3RvcC1vcGFjaXR5PSIwIi8+PC9saW5lYXJHcmFkaWVudD48cGF0aCBmaWxsPSIjMWYxYTE3IiBkPSJNMjUuODIxIDEyLjAyMmgtMS43NnYtMy4yNWgtMi4wNjdjLS41NTggMC0uODM4LS4yNzItLjgzOC0uODIydi0uMDI1YzAtLjU0Mi4yOC0uODEzLjgzOC0uODEzaDIuMDY2VjUuMDA0YzAtLjU4NS4yOTctLjg3Mi44OS0uODcyLjU3NSAwIC44NzEuMjg3Ljg3MS44NzJ2Mi4xMDhoMi4xMzRjLjU0MiAwIC44MTMuMjcuODEzLjgxM3YuMDI1YzAgLjU1LS4yNzEuODIxLS44MTMuODIxbC0yLjExNy4wMjZ6TTExLjAzIDM3Ljc0NGwtLjgxMy00LjY0Yy0uMDE3IDAtLjA0Mi0uMDMzLS4wNzYtLjEwMS0uMDg1LS4xMTktLjMyMi0uMjcxLS43MTEtLjQ1Ny0uMzgxLS4xOTUtLjgzOC0uNTE3LTEuMzQ2LS45ODJhNDEuOTkgNDEuOTkgMCAwIDEtMS43MDItMS40OSA4LjUwOSA4LjUwOSAwIDAgMS0xLjEtMS4yMzdDNC4yNzMgMjcuNDUgMy43MDUgMjUuNzcyIDMuNTk1IDIzLjhjLS4xNy0xLjg5Ny42MDEtMy43OTQgMi4zMDMtNS42ODIgMS43MTktMS44OCA0LjA0Ny0yLjc2OCA2Ljk2OC0yLjY1IDEuMDkyLjA2OCAyLjM4LjMzIDMuODQ0Ljc5Ni40ODMuMTk1Ljk3NC4zOSAxLjQ4Mi41NzZsMS40OTguNTg0Yy4yNjMuMTM2LjUuMjcxLjY5NS4zOThhNC4zOCA0LjM4IDAgMCAxLS4xMjctMS4wNDFjMC0xLjI4Ny40NTctMi4zODggMS4zOC0zLjMwMi45MTQtLjkwNiAyLjAyMy0xLjM3MiAzLjMxLTEuMzg5IDEuMjg3IDAgMi4zODguNDY2IDMuMzAyIDEuMzguOTA2LjkxNSAxLjM2MyAyLjAxNSAxLjM2MyAzLjI4NSAwIC4yNjMtLjAzNC42MS0uMTAxIDEuMDQyLjIyOC0uMTQ0LjQ1Ny0uMjcxLjY2OS0uMzczLjc2Mi0uMzMgMS43Ni0uNzIgMy4wMDUtMS4xNiAxLjQyMy0uNDgyIDIuNzAxLS43NTMgMy44NDQtLjgyMSAyLjkyMS0uMTM2IDUuMjQxLjc1MyA2Ljk0MyAyLjY1IDEuNjY4IDEuODg4IDIuNDQ3IDMuNzg1IDIuMzI4IDUuNjgxLS4xMjcgMS45NzMtLjcwMyAzLjY1LTEuNzEgNS4wMzgtLjMzLjQ0OS0uNzAzLjg2My0xLjExOCAxLjI1M2E0MC41IDQwLjUgMCAwIDEtMS42NiAxLjQ3M2MtLjU0MS40NjYtMS4wMDcuNzk2LTEuMzg4Ljk4Mi0uMzguMTg2LS42LjM0Ny0uNjY5LjQ1N2EuMjk0LjI5NCAwIDAgMS0uMDUuMDc3Yy0uMDE3LjAxNy0uMDI2LjAzNC0uMDI2LjA1bC0uNzk2IDQuNjY2IDEuNjQzIDYuMTIxYy0uODMuNzQ1LTIuNjg0IDEuMzU1LTUuNTU0IDEuODM3LTIuODc5LjQ4My02LjIwNi43Mi05Ljk3NC43Mi0zLjgzNSAwLTcuMjE0LS4yNTQtMTAuMTE4LS43NTQtMi45MTItLjUwOC00Ljc0MS0xLjE0My01LjQ4Ni0xLjg5NnoiLz48cGF0aCBmaWxsPSJ1cmwoI2EpIiBkPSJNMjQuOTUgMjAuNjc1YTIuMjk1IDIuMjk1IDAgMCAwLS4xMjgtLjQyMyA1LjYwNiA1LjYwNiAwIDAgMC0uMjQ1LS43MmMtLjA1MS0uMTEtLjExOS0uMjU0LS4xOTUtLjQzMWE5LjAyOCA5LjAyOCAwIDAgMS0uMjU0LS41NmMtLjA1LS4xMTgtLjExLS4yNy0uMTg2LS40NTYtLjA2OC0uMTk1LS4xMzYtLjM3My0uMTg3LS41MzRhMS43MzUgMS43MzUgMCAwIDEtLjA2Ny0uNDc0YzAtLjg3Mi40MTUtMS4zMTIgMS4yNjEtMS4zMTIuODggMCAxLjMxMy40MzEgMS4zMTMgMS4yODcgMCAuMjItLjAzNC4zNzItLjA5NC40NzQtLjIzNy42MjYtLjM1NS45NjUtLjM3MiAxLjAxNi0uMjU0LjUtLjQwNi44MjEtLjQ3NC45NjUtLjExOS4yNy0uMTk1LjUwOC0uMjIuNzItLjA1MS4xMDEtLjA4NS4xODYtLjEwMi4yNjJzLS4wMzQuMTM2LS4wNS4xODZtLTIuNzc4IDguNTZjLTIuMDY2LjAzNC0zLjk1NC4xMzYtNS42NzMuMzIyLTEuNzEuMTc4LTMuMDMuNDQtMy45NzkuNzdhMTguOTczIDE4Ljk3MyAwIDAgMC0xLjcxOS0xLjg1NCAzMy4wMDcgMzMuMDA3IDAgMCAxLTEuNzI3LTEuNzQ0Yy0uODMtLjg0Ny0xLjIzNi0xLjc3LTEuMjM2LTIuNzc3IDAtMS4yNDUuMjAzLTIuMTUuNjE4LTIuNzI2LjQ0LS42NyAxLjEzNS0xLjE2IDIuMDU4LTEuNDgyYTguNDg2IDguNDg2IDAgMCAxIDIuODAyLS40ODNjMS4xOTQgMCAyLjMyOC4yNjMgMy40Mi43OTYgMS4wNzYuNTYgMS43ODcgMS4wMDggMi4xMzQgMS4zMzggMS4xMjYgMS4xNDMgMi4wMDcgMi4zOCAyLjYzMyAzLjcxNy4yMTIuNS4zNzMgMS4xOTQuNDgzIDIuMDc0LjExLjg5LjE3IDEuNTY3LjE4NiAyLjA1em0yLjc3Ny00LjMxOGMuMTE5LS40NjYuMjEyLS43ODcuMjk2LS45NjUuMTctLjY0My4zNTYtMS4xOTQuNTc2LTEuNjQzLjA5My0uMjc5LjIzNy0uNi40MzItLjk3My4xODYtLjM3My4zOS0uODA1LjYxLTEuMjc5LjEyNy0uMjguMjctLjYyNi40MTUtMS4wMzMuMTUyLS40MDYuMzA0LS44MDQuNDQ4LTEuMjAyLjEzNi0uMzMuMjAzLS42ODYuMjAzLTEuMDY3IDAtLjgxMy0uMjk2LTEuNDk4LS44NzItMi4wNjYtLjU3NS0uNTc1LTEuMjc4LS44NjMtMi4xMDgtLjg2My0xLjk2NCAwLTIuOTU1Ljk5LTIuOTU1IDIuOTU1IDAgLjM4LjA2OC43MzYuMjAzIDEuMDY2LjM2NSAxLjA3Ni42NDQgMS44Mi44MzkgMi4yMzYuMjIuNDc0LjQxNS45MDYuNiAxLjI3OC4xNzkuMzczLjM0LjY5NC40NjYuOTc0LjIyLjU1LjM5OCAxLjA5Mi41NSAxLjY0Mi4wMzUuMDkzLjEyOC40MTUuMjk3Ljk0bS0uODg5IDYuMjIzYzAtLjY2LS4wMTctMS41NzUtLjA1LTIuNzM1LS4wMzQtMS4xNjgtLjE2MS0yLjE0Mi0uMzczLTIuOTItLjY3Ny0yLjIxLTEuNzAyLTMuOTk3LTMuMDgyLTUuMzUxLS43MTEtLjY5NS0xLjc5NS0xLjM0Ny0zLjI2OC0xLjk0LTEuNjg1LS42Ni0zLjI4NS0uOTktNC43OTItLjk5LTIuNjA4IDAtNC41NDcuOTMxLTUuOCAyLjgwMy0uNzExLjk5LTEuMDY3IDIuMjM1LTEuMDY3IDMuNzE2IDAgMS42MjYuMzk4IDIuOTU1IDEuMTg2IDMuOTk3LjQxNS41OTIgMS4yMSAxLjMyOSAyLjM4NyAyLjIxIDEuMTY5Ljg3MiAyLjE2OCAxLjY4NCAyLjk3MiAyLjQzIDEuNDQtLjMxNCAzLjA2NS0uNTg1IDQuODc3LS44MjIgMS44MTItLjIyOSA0LjE0OS0uMzY0IDcuMDEtLjM5OG0xMy43ODQgMTEuNzM1LS43MzctMi45M2MtMy4yMjUtLjczNi03LjI4MS0xLjEwOS0xMi4xNTgtMS4xMDktNC44MjYgMC04Ljg2NC4zNzMtMTIuMTA3IDEuMTFsLS43ODcgMi45NTRjMy4xNC0uOTU2IDcuNDQyLTEuNDM5IDEyLjkyLTEuNDM5IDIuNjI0IDAgNS4wNzEuMTM2IDcuMzE1LjM5OCAyLjI1Mi4yNjIgNC4xMDYuNjAxIDUuNTU0IDEuMDE2bS0uNjQzLTcuNDE3Yy0zLjA0LS44MzgtNy4wOTYtMS4yNjEtMTIuMTUtMS4yNjEtNS4wOTcgMC05LjE5NS40MzEtMTIuMzAyIDEuMjg3bC4zNzIgMi41MDZjMy4xMjUtLjgxMyA3LjA5NS0xLjIyIDExLjkzLTEuMjIgNC44MDkgMCA4LjcyOS4zOTggMTEuNzUyIDEuMTk0em0tMTEuMzYzLTQuMjkyYzIuODQ1LjA1IDUuMTgyLjE5NCA3LjAwMi40MjMgMS44MTIuMjI5IDMuNDU1LjUwOCA0LjkxLjgyMS45MDctLjg5NyAxLjkxNC0xLjc0NCAzLjAyMy0yLjU1N3MxLjg4OC0xLjUwNyAyLjMzNy0yLjA4M2MuNzg4LTEuMDc1IDEuMTg2LTIuNDEzIDEuMTg2LTQuMDIxIDAtMS40NjUtLjM1Ni0yLjcwMS0xLjA2Ny0zLjY5Mi0xLjI3LTEuODctMy4yMTgtMi44MDItNS44MjUtMi44MDItMS41MjQgMC0zLjEwOC4zMy00Ljc2Ny45OS0xLjUwNy41OTMtMi41OSAxLjIzNy0zLjI3NyAxLjkzLTEuNDA1IDEuMzY0LTIuNDMgMy4xNS0zLjA3MyA1LjM2LS4yNDYuNzYyLS4zODEgMS43MjctLjQwNyAyLjkwNHMtLjA0MiAyLjA4My0uMDQyIDIuNzI3bTEuODEyLTEuOTNjMC0uNDgzLjA2LTEuMTYuMTYtMi4wNS4xMTEtLjg4LjI4LTEuNTc1LjUwOS0yLjA3NC42MTgtMS4zMzggMS40OS0yLjU3NCAyLjYzMy0zLjcxNy4zMy0uMzMgMS4wNDItLjc3OSAyLjEzNC0xLjMzOGE3LjY1NSA3LjY1NSAwIDAgMSAzLjQ0Ni0uNzk2Yy45MyAwIDEuODQ1LjE2MSAyLjc2OC40ODMuOTE1LjMyMiAxLjYwOS44MTMgMi4wNjYgMS40ODIuNDE1LjU1OS42MjcgMS40NjQuNjI3IDIuNzI2IDAgLjk5LS40MDcgMS45MTMtMS4yMiAyLjc3N2E0MC4zNSA0MC4zNSAwIDAgMS0xLjcxIDEuNjUxYy0uNjEuNTUtMS4yMDIgMS4yMDItMS43NiAxLjk0Ny0uOTU4LS4zMy0yLjI5NS0uNTkyLTQuMDA2LS43Ny0xLjcxLS4xODYtMy41OS0uMjg4LTUuNjQ3LS4zMjJ6Ii8+PC9zdmc+"};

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
addEventListener('load', () => loadScript('extras.js').catch(() => {}));
async function sound(capture) {
  if (!window.SOUNDS) await loadScript('extras.js').catch(() => {});
  const set = window.SOUNDS?.[$('sound').value];
  if (!set) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    await ac.resume();
    const src = set[capture ? 1 : 0];
    buffers[src] =
      buffers[src] ||
      (await ac.decodeAudioData(
        Uint8Array.from(atob(src.split(',')[1]), (c) => c.charCodeAt(0)).buffer,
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
function moveSound(san) {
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
      const t =
        sh === 'letters'
          ? p.type.toUpperCase()
          : sh === 'outline'
            ? { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕', k: '♔' }[p.type] + '\uFE0E'
            : ICON[p.type];
      e.innerHTML = sh === 'coins' ? '<span><i>' + t + '</i></span>' : '<span>' + t + '</span>';
      if (sh === 'lichess' || sh === 'merida')
        e.innerHTML =
          '<img alt="" draggable="false" src="' +
          (sh === 'merida' ? MERIDA : SVG)[p.color + p.type] +
          '">';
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
  if (h.length > heard) moveSound(h[h.length - 1]);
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
  }, 250);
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
  clock[c] = Math.max(0, clock[c] - gone);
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
  if (n && n !== (view ?? len)) moveSound(game.history()[n - 1]);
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
    ?.writeText(game.pgn())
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
  a.href = 'data:text/plain,' + encodeURIComponent(game.pgn());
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
const IDS = ['pieces', 'size', 'colors', 'hi', 'theme', 'hints', 'shape', 'sound'];
function apply() {
  const root = document.documentElement,
    set = (k, v) => root.style.setProperty(k, v);
  const [w, b] = $('pieces').value.split(','),
    [l, d] = $('colors').value.split(',');
  set('--pw', w);
  set('--pb', b);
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
  if (v)
    IDS.forEach(
      (i, n) => v[n] !== undefined && (i === 'hints' ? ($(i).checked = v[n]) : ($(i).value = v[n])),
    );
  if (!$('shape').value) $('shape').value = 'lichess';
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
  // Common opening lines. A move is "Book" while the game still follows one of them.
  const BOOK = [
    'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6',
    'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4',
    'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6',
    'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5',
    'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6',
    'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5',
    'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4',
    'e4 e5 Nc3 Nf6', 'e4 e5 f4 exf4', 'e4 e5 Bc4 Nf6',
    'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6',
    'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3',
    'e4 c5 Nf3 e6 d4 cxd4 Nxd4', 'e4 c5 Nc3 Nc6', 'e4 c5 c3 Nf6',
    'e4 e6 d4 d5 Nc3 Nf6', 'e4 e6 d4 d5 e5 c5', 'e4 e6 d4 d5 Nd2',
    'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5', 'e4 c6 d4 d5 e5 Bf5',
    'e4 d5 exd5 Qxd5 Nc3 Qa5', 'e4 d6 d4 Nf6 Nc3 g6', 'e4 g6 d4 Bg7', 'e4 Nf6 e5 Nd5',
    'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7', 'd4 d5 c4 c6 Nf3 Nf6 Nc3', 'd4 d5 c4 dxc4 Nf3 Nf6',
    'd4 d5 Bf4 Nf6 e3', 'd4 d5 Nf3 Nf6 Bf4',
    'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6', 'd4 Nf6 c4 e6 Nc3 Bb4', 'd4 Nf6 c4 e6 Nf3 b6',
    'd4 Nf6 c4 g6 Nc3 d5', 'd4 Nf6 Bg5', 'd4 f5',
    'c4 e5 Nc3 Nf6', 'c4 c5', 'c4 Nf6', 'Nf3 d5 g3', 'Nf3 Nf6 c4',
  ].map((l) => l + ' ');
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
  function ask(fen) {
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
      worker.postMessage('go depth 16');
    });
  }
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
      await loadScript('extras.js');
      if (id !== run) return;
      worker = new Worker(
        URL.createObjectURL(new Blob([window.ENGINE_SOURCE], { type: 'text/javascript' })),
      );
      worker.postMessage('setoption name MultiPV value 2');
      for (let i = 0; i <= moves.length; i++) {
        $('rvout').textContent = 'Analysing… ' + i + '/' + moves.length;
        ev.push(
          p.in_checkmate()
            ? { cp: p.turn() === 'w' ? -10000 : 10000 }
            : p.game_over()
              ? { cp: 0 }
              : await ask(p.fen()),
        );
        if (id !== run) return;
        if (i < moves.length) p.move(moves[i]);
      }
    } catch (e) {
      if (id !== run) return;
      stop();
      $('rvout').textContent = 'Review failed. Reload the page and try again.';
      $('rvgo').hidden = false;
      window.onReview?.(null);
      return;
    }
    worker.terminate();
    worker = null;
    const q = new Chess(),
      acc = { w: [], b: [] },
      count = { w: {}, b: {} };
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
      const played = moves.slice(0, i + 1).map((x) => x.san.replace(/[+#]/g, '')).join(' ') + ' ';
      const book = BOOK.some((l) => l.startsWith(played));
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
  // Shows the results, graph and best-move arrow.
  function ui() {
    const done = !!(over || game.game_over()) && game.history().length > 0;
    if (R && (!done || R.key !== key())) stop();
    box.hidden = !done;
    $('rvgo').hidden = !!R;
    const g = $('rvgraph');
    g.toggleAttribute('hidden', !R?.list);
    $('rvnav').hidden = !R?.list;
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
    const table =
      '<table class="rvt"><tr><th></th><th>White</th><th></th><th>Black</th></tr>' +
      Object.entries(TAG)
        .map(([t, [icon, colour, name]]) => {
          const n = (c) => '<td style="color:' + colour + '">' + (R.count[c][t] || 0) + '</td>';
          return (
            '<tr><th>' + name + '</th>' + n('w') +
            '<td><i style="background:' + colour + '">' + icon + '</i></td>' + n('b') + '</tr>'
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
      '<p><b>Accuracy</b> White ' +
      avg('w') +
      ' · Black ' +
      avg('b') +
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
    if (a === 'new') newGame();
    else if (a !== 'x') $(a).click();
  };
  // Covers each king's square, then shrinks into the corner as the box opens.
  let endedAt = 0;
  function markKings() {
    if (!shownEnd || shownEnd.result === 'draw' || view !== null) return;
    const other = me === 'w' ? 'b' : 'w',
      winner = shownEnd.result === 'win' ? me : other,
      [icon, word] = {
        mate: ['#', 'Checkmate'],
        time: ['⏱\uFE0E', 'Time out'],
        resign: ['⚑\uFE0E', 'Resigned'],
        left: ['⚑\uFE0E', 'Left'],
        link: ['⚑\uFE0E', 'Disconnected'],
      }[shownEnd.how];
    for (const el of $('board').querySelectorAll('.sq')) {
      const p = game.get(el.dataset.s);
      if (p?.type !== 'k') continue;
      const won = p.color === winner,
        mark = document.createElement('u');
      mark.className = 'fin ' + (won ? 'win' : 'lose');
      // carries on from where it was if the board is redrawn
      mark.style.setProperty('--ago', endedAt - Date.now() + 'ms');
      mark.innerHTML = `<i>${won ? '♛\uFE0E' : icon}</i><em>${won ? 'Winner' : word}</em>`;
      // on the top row the word goes under the square, so it isn't cut off
      if ([...el.parentNode.children].indexOf(el) < 8) mark.classList.add('top');
      el.append(mark);
    }
  }
  // same time control again: a new link for a friend, or a new bot game
  function newGame() {
    const t = $('time').value;
    if (!net) return $(me === 'w' ? 'asW' : 'asB').onclick();
    if (conn?.open) conn.send({ t: 'bye' });
    setTimeout(() => {
      $('ftime').value = inc ? t + '+' + inc : t;
      $('create').onclick();
    }, 150);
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
  const DRAWS = {
    agreed: 'You both agreed to share the point.',
    stalemate: 'Stalemate! No legal move, but no check either.',
    material: 'Neither side had enough pieces left to checkmate.',
    repeat: 'The same position came up three times.',
    fifty: 'Fifty moves passed with no capture or pawn move.',
  };
  // A comment that fits the game, made sharper once the moves are analysed.
  function comment({ result, how }, n) {
    if (result === 'draw') return DRAWS[how];
    const moveCount = Math.ceil(game.history().length / 2);
    if (n) {
      const some = (x, word) => x + ' ' + word + (x > 1 ? 's' : '');
      if (result === 'win') {
        if (n.great) return 'You found ' + some(n.great, 'great move') + '. Take a look!';
        if (!n.blunder && !n.mistake) return 'A clean win with no mistakes or blunders.';
        if (n.blunder) return 'You won despite ' + some(n.blunder, 'blunder') + '. See what you got away with.';
      } else {
        if (n.blunder) return some(n.blunder, 'blunder') + ' hurt you. Review shows the better moves.';
        if (n.mistake) return some(n.mistake, 'mistake') + ' made the difference. You can fix that.';
        return 'You played solidly. Your opponent was just a bit better.';
      }
    }
    if (how === 'mate' && moveCount <= 15)
      return result === 'win'
        ? `A quick checkmate in ${moveCount} moves!`
        : `Mated in ${moveCount} moves. Watch your king early on.`;
    return WORDS[how][result === 'win' ? 1 : 2];
  }
  // Rating kept in this browser (Elo system).
  let rated = null; // the change for the current game, once counted
  const begun = start;
  start = function (c) {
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
    // not counted: hardly any moves, or a bot game with hints or takebacks
    if (game.history().length < 2 || (!net && helped)) return [old, 0];
    const other = net ? friendRating : Math.max(100, +$('level').value),
      score = { win: 1, draw: 0.5, loss: 0 }[result],
      next = Math.max(100, Math.round(old + 32 * (score - 1 / (1 + 10 ** ((other - old) / 400)))));
    rated = next - old;
    try {
      localStorage.setItem('schess-rating', next);
    } catch (e) {}
    return [next, rated];
  }
  let shownEnd = null;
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
    const say = comment(shownEnd, mine);
    $('endsay').textContent = say.replace(/[Yy]our (friend|opponent)/g, rivalName);
  }
  window.onReview = (counts) => {
    if (shownEnd) stats(counts);
  };
  function fill() {
    const end = (shownEnd = outcome()),
      [rating, change] = rate(end.result),
      t = +$('time').value;
    d.querySelector('h2').textContent = { win: '🏆 You Won!', loss: 'You Lost', draw: 'Draw' }[end.result];
    $('endhow').textContent = WORDS[end.how][0].replace('Opponent', rivalName());
    $('endrating').textContent = rating;
    const c = $('endchange');
    c.textContent = (change > 0 ? '+' : '') + change;
    c.className = change > 0 ? 'up' : change < 0 ? 'down' : '';
    d.querySelector('[data-a=new]').textContent = !t
      ? 'New game'
      : 'New ' + (inc ? t + ' + ' + inc : t + ' min');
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
    if (fresh) endedAt = Date.now();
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
        if (window.puzzle && !solved && game.history().length % 2 === 1) check();
      }, 0);
    }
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
    // plain near-black with a faint grid
    obsidian: () =>
      svg(
        sky('ob') +
          many(17, (i) => `<path d="M${i * 100} 0V900M0 ${i * 100}H1600" stroke="#fff" opacity=".035"/>`),
        grad('ob', '#17181d', '#0b0c0f'),
      ),
    aurora: () =>
      svg(
        sky('au') +
          many(110, () => `<circle cx="${rnd(0, 1600)}" cy="${rnd(0, 600)}" r="${rnd(0.5, 1.8)}" fill="#fff" opacity="${rnd(0.3, 0.9)}"/>`) +
          ['#3dffb0', '#37c8ff', '#b66bff']
            .map((c, i) => `<path d="M-50 ${260 + i * 70}C300 ${40 + i * 90} 650 ${460 + i * 40} 1000 ${200 + i * 60}S1500 ${120 + i * 90} 1650 ${220 + i * 50}" fill="none" stroke="${c}" stroke-width="80" opacity=".16"/>`)
            .join('') +
          hill('M0 760L260 600L460 730L760 560L1050 740L1330 620L1600 720', '#08181c') +
          pines(900, 110, '#030b0d', 34),
        grad('au', '#020812', '#06202a', '#0b3038'),
      ),
    neon: () =>
      svg(
        sky('ne') +
          '<circle cx="800" cy="520" r="200" fill="#ff4fa3" opacity=".55"/>' +
          many(26, (i) => {
            const x = i * 63,
              h = rnd(120, 380);
            return (
              `<rect x="${x}" y="${900 - h}" width="58" height="${h}" fill="#0a0618"/>` +
              many(8, () => `<rect x="${x + rnd(6, 44)}" y="${rnd(915 - h, 880)}" width="8" height="10" fill="${rnd(0, 1) < 0.5 ? '#37f0ff' : '#ff5fd2'}" opacity="${rnd(0.4, 0.9)}"/>`)
            );
          }),
        grad('ne', '#07031a', '#1d0b3d', '#451257'),
      ),
    volcano: () =>
      svg(
        sky('vo') +
          '<circle cx="800" cy="440" r="240" fill="#ff5a1f" opacity=".14"/>' +
          hill('M0 800L480 700L730 430L870 430L1120 700L1600 780', '#1c0c0b') +
          '<path d="M740 430h120l-30 30-20 130-25-90-25 60Z" fill="#ff6a1f"/>' +
          many(70, () => `<circle cx="${rnd(450, 1150)}" cy="${rnd(60, 430)}" r="${rnd(1.5, 4)}" fill="#ffa640" opacity="${rnd(0.3, 0.9)}"/>`) +
          hill('M0 860Q400 780 800 870T1600 840', '#0d0605'),
        grad('vo', '#0c0608', '#2a0d0d', '#5a1a10'),
      ),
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
    obsidian: 'Obsidian',
    aurora: 'Northern lights',
    neon: 'Neon city',
    volcano: 'Volcano night',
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
    g.moves.forEach((m) => game.move(m));
    me = g.me;
    playing = true;
    over = g.result;
    times = g.times.slice();
    heard = g.moves.length;
    draw();
    $('rvgo').click();
  }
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
        `<span>(${g.opp === 'Friend' ? 'Friend' : 'Bot'}) <b class="${kind}">${word}</b></span>` +
        `<small></small>`;
      b.querySelector('small').textContent =
        `${g.myName || myName() || 'You'} ${+g.myElo || '—'} · ` +
        `${g.oppName || g.opp} ${+g.oppElo || '—'}`;
      b.onclick = () => open(g);
      hist.append(b);
    });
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
