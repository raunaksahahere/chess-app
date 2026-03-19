import { useState, useCallback } from 'react';
import { Chess } from 'chess.js';

const PIECE_UNICODE = {
  K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟'
};

const FILES = ['a','b','c','d','e','f','g','h'];
const RANKS = ['8','7','6','5','4','3','2','1'];

// Board square size (px) — matches CSS
const SQ = 62;

export default function Board({ fen, myColor, lastMove, onMove, disabled }) {
  const [selSq,    setSelSq]    = useState(null);
  const [validSqs, setValidSqs] = useState([]);
  const [captSqs,  setCaptSqs]  = useState([]);

  const chess = new Chess(fen === 'start' ? undefined : fen);
  if (fen !== 'start') {
    try { chess.load(fen); } catch {}
  }

  const turn = chess.turn();
  const flipped = myColor === 'b'; // black sees their pieces at bottom

  // Find king in check
  let checkKingSq = null;
  if (chess.isCheck()) {
    const board = chess.board();
    outer: for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const p = board[r][f];
        if (p?.type === 'k' && p.color === turn) {
          checkKingSq = FILES[f] + RANKS[r];
          break outer;
        }
      }
    }
  }

  // Map display coordinates → chess square
  function getSquare(dRow, dCol) {
    const rank = flipped ? dRow + 1 : 8 - dRow;
    const file = flipped ? 7 - dCol : dCol;
    return FILES[file] + rank;
  }

  const handleClick = useCallback((sq) => {
    if (disabled) return;
    if (turn !== myColor) return; // not your turn

    // Complete a move
    if (selSq && validSqs.includes(sq)) {
      const piece = chess.get(selSq);
      const isPromo = piece?.type === 'p' && (sq[1] === '8' || sq[1] === '1');
      const move = { from: selSq, to: sq, promotion: 'q' };
      onMove(move);
      setSelSq(null); setValidSqs([]); setCaptSqs([]);
      return;
    }

    // Select a piece
    const piece = chess.get(sq);
    if (piece && piece.color === turn) {
      if (selSq === sq) {
        setSelSq(null); setValidSqs([]); setCaptSqs([]);
      } else {
        const moves = chess.moves({ square: sq, verbose: true });
        setSelSq(sq);
        setValidSqs(moves.map(m => m.to));
        setCaptSqs(moves.filter(m => m.flags.includes('c') || m.flags.includes('e')).map(m => m.to));
      }
      return;
    }

    // Deselect
    setSelSq(null); setValidSqs([]); setCaptSqs([]);
  }, [disabled, turn, myColor, selSq, validSqs, onMove, fen]);

  const squares = [];
  for (let dRow = 0; dRow < 8; dRow++) {
    for (let dCol = 0; dCol < 8; dCol++) {
      const sq    = getSquare(dRow, dCol);
      const piece = chess.get(sq);
      const isLight = (dRow + dCol) % 2 === 0;

      const isSelected   = selSq === sq;
      const isValidMove  = validSqs.includes(sq) && !captSqs.includes(sq);
      const isCapture    = captSqs.includes(sq);
      const isLastFrom   = lastMove?.from === sq;
      const isLastTo     = lastMove?.to   === sq;
      const isCheck      = sq === checkKingSq;

      let bg = isLight ? 'var(--light-sq)' : 'var(--dark-sq)';
      if (isLastFrom || isLastTo) bg = `color-mix(in srgb, ${bg} 62%, var(--last-move))`;
      if (isSelected)  bg = 'var(--selected)';
      if (isCheck)     bg = 'var(--check-sq)';

      const pieceKey = piece
        ? (piece.color === 'w' ? piece.type.toUpperCase() : piece.type)
        : null;

      squares.push(
        <div
          key={sq}
          onClick={() => handleClick(sq)}
          style={{
            ...sqStyle,
            background: bg,
            cursor: (disabled || turn !== myColor) ? 'default'
              : ((piece && piece.color === turn) || (selSq && validSqs.includes(sq))) ? 'pointer' : 'default'
          }}
        >
          {/* Corner label: rank on a-file, file on rank-1 */}
          {dCol === 0 && (
            <span style={rankLabelStyle}>{flipped ? dRow + 1 : 8 - dRow}</span>
          )}
          {dRow === 7 && (
            <span style={fileLabelStyle}>{flipped ? FILES[7 - dCol] : FILES[dCol]}</span>
          )}

          {/* Valid move dot */}
          {isValidMove && !piece && (
            <span style={dotStyle} />
          )}

          {/* Capture ring */}
          {isCapture && (
            <span style={captureRingStyle} />
          )}

          {/* Piece */}
          {piece && (
            <span style={{
              ...pieceStyle,
              color: piece.color === 'w' ? '#fff' : '#1a1008',
              filter: piece.color === 'w'
                ? 'drop-shadow(0 1.5px 3px rgba(0,0,0,0.9)) drop-shadow(0 0 1px rgba(0,0,0,0.9))'
                : 'drop-shadow(0 1px 2px rgba(255,255,255,0.2))'
            }}>
              {PIECE_UNICODE[pieceKey]}
            </span>
          )}
        </div>
      );
    }
  }

  return (
    <div style={boardWrapStyle}>
      <div style={boardStyle}>
        {squares}
      </div>
    </div>
  );
}

// ── Styles ──────────────────────────────────────────────────────────────────
const boardWrapStyle = {
  borderRadius: 3,
  boxShadow: '0 0 0 4px #3a2510, 0 0 0 6px rgba(212,168,67,0.22), 0 24px 64px rgba(0,0,0,0.8)'
};

const boardStyle = {
  display: 'grid',
  gridTemplateColumns: `repeat(8, ${SQ}px)`,
  gridTemplateRows:    `repeat(8, ${SQ}px)`,
  border: '3px solid #5a3a1a',
  borderRadius: 3,
  overflow: 'hidden',
  userSelect: 'none'
};

const sqStyle = {
  width: SQ, height: SQ,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  position: 'relative',
  transition: 'filter 0.1s'
};

const pieceStyle = {
  fontSize: 40, lineHeight: 1,
  pointerEvents: 'none',
  position: 'relative', zIndex: 2
};

const dotStyle = {
  position: 'absolute',
  width: 22, height: 22,
  borderRadius: '50%',
  background: 'var(--valid-dot)',
  pointerEvents: 'none', zIndex: 3
};

const captureRingStyle = {
  position: 'absolute', inset: 3,
  borderRadius: '50%',
  border: '4px solid var(--capture-ring)',
  pointerEvents: 'none', zIndex: 3
};

const rankLabelStyle = {
  position: 'absolute', top: 2, left: 3,
  fontSize: 9, fontWeight: 700, fontFamily: 'monospace',
  opacity: 0.6, pointerEvents: 'none', zIndex: 4,
  color: 'var(--rank-label, #9a7830)'
};

const fileLabelStyle = {
  position: 'absolute', bottom: 2, right: 3,
  fontSize: 9, fontWeight: 700, fontFamily: 'monospace',
  opacity: 0.6, pointerEvents: 'none', zIndex: 4,
  color: 'var(--rank-label, #9a7830)'
};
