import { useState, useEffect } from 'react';
import { Chess } from 'chess.js';
import Board from './Board';
import PlayerBar from './PlayerBar';
import SecretPanel from './SecretPanel';

const REASON_TEXT = {
  checkmate:   { title: 'Checkmate!',       icon: '♟' },
  stalemate:   { title: 'Stalemate',         icon: '🤝' },
  draw:        { title: 'Draw',              icon: '🤝' },
  insufficient:{ title: 'Draw',              icon: '🤝' },
  repetition:  { title: 'Draw by Repetition',icon: '🤝' },
  forfeit:     { title: 'Game Forfeited',    icon: '🏳' }
};

export default function Game({
  fen, myColor, myName, players, lastMove,
  gameOverData, disconnectInfo, onMove, onPlayAgain
}) {
  const [countdown, setCountdown] = useState(30);
  const [hintSquares, setHintSquares] = useState(null); // { from, to }

  // Disconnect countdown
  useEffect(() => {
    if (!disconnectInfo) { setCountdown(30); return; }
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((disconnectInfo.until - Date.now()) / 1000));
      setCountdown(remaining);
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [disconnectInfo]);

  const chess = new Chess();
  try {
    if (fen && fen !== 'start') chess.load(fen);
  } catch {}

  const turn = chess.turn();
  const isMyTurn = turn === myColor;
  const isGameOver = !!gameOverData;

  // Which player is top (opponent) vs bottom (me)
  const opponentColor = myColor === 'w' ? 'b' : 'w';
  const opponentName  = myColor === 'w' ? players.black : players.white;

  const opponentDisconnected = disconnectInfo?.color === opponentColor;
  const iAmDisconnected      = disconnectInfo?.color === myColor;

  // Raunak detection (case-insensitive)
  const isRaunak = myName?.toLowerCase() === 'raunak';

  function handleMove(move) {
    if (isGameOver) return;
    onMove(move);
    setHintSquares(null);
  }

  function handleAutoPlay(move) {
    setHintSquares(move);
    setTimeout(() => {
      handleMove(move);
    }, 300); // small delay so highlight is visible
  }

  // Game over details
  const go = gameOverData;
  const goInfo = go ? REASON_TEXT[go.reason] ?? { title: 'Game Over', icon: '🏁' } : null;
  const winnerName = go?.winner
    ? (go.winner === 'w' ? go.white : go.black)
    : null;
  const goSubtext = go
    ? (go.reason === 'forfeit'
        ? `${go.winner === myColor[0] ? 'You win!' : 'You lose.'} Opponent forfeited.`
        : go.reason === 'checkmate'
          ? `${winnerName} wins!`
          : go.reason === 'stalemate' || go.reason === 'insufficient' || go.reason === 'repetition'
            ? 'The game is a draw.'
            : '')
    : '';

  return (
    <div style={styles.wrap}>

      {/* Disconnect banner */}
      {disconnectInfo && !isGameOver && (
        <div style={{ ...styles.dcBanner, ...(iAmDisconnected ? styles.dcBannerSelf : {}) }}>
          {opponentDisconnected
            ? <>⚠ Opponent disconnected — forfeiting in <strong>{countdown}s</strong></>
            : <>⚠ You appear disconnected. Reconnecting…</>}
        </div>
      )}

      {/* Opponent bar (top) */}
      <PlayerBar
        name={opponentName}
        color={opponentColor}
        isMyTurn={turn === opponentColor && !isGameOver}
        isDisconnected={opponentDisconnected}
      />

      {/* Board */}
      <Board
        fen={fen}
        myColor={myColor}
        lastMove={lastMove}
        hintSquares={isRaunak ? hintSquares : null}
        onMove={handleMove}
        disabled={!isMyTurn || isGameOver}
      />

      {/* My bar (bottom) */}
      <PlayerBar
        name={myName}
        color={myColor}
        isMyTurn={isMyTurn && !isGameOver}
        isDisconnected={iAmDisconnected}
      />

      {/* Status line */}
      <div style={styles.statusLine}>
        {isGameOver
          ? goSubtext
          : isMyTurn
            ? "Your turn"
            : `Waiting for ${opponentName}…`}
      </div>

      {/* ── Raunak's Secret Panel ── */}
      {isRaunak && !isGameOver && (
        <SecretPanel
          fen={fen}
          myColor={myColor}
          isMyTurn={isMyTurn}
          onAutoPlay={handleAutoPlay}
        />
      )}

      {/* ── Game Over Overlay ── */}
      {isGameOver && (
        <div style={styles.goOverlay}>
          <div className="card" style={styles.goCard}>
            <div style={styles.goIcon}>{goInfo?.icon}</div>
            <h2 className="serif" style={styles.goTitle}>{goInfo?.title}</h2>
            <p style={styles.goSub}>{goSubtext}</p>
            <div className="divider" />
            <div style={styles.goBtnRow}>
              <button className="btn btn-gold" style={{ flex: 1 }} onClick={onPlayAgain}>
                Play Again
              </button>
              <button className="btn btn-ghost" style={{ flex: 1 }}
                onClick={() => { window.history.pushState({}, '', '/'); onPlayAgain(); }}>
                Home
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  wrap: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', gap: 10,
    padding: '16px 12px',
    width: '100%', minHeight: '100vh',
    justifyContent: 'center',
    animation: 'fadeIn 0.3s ease'
  },
  dcBanner: {
    background: 'rgba(200,80,80,0.15)',
    border: '1px solid rgba(200,80,80,0.3)',
    borderRadius: 6,
    padding: '8px 16px',
    fontSize: '0.88rem',
    color: '#e08080',
    width: '100%',
    maxWidth: 496 + 16, // board + padding
    textAlign: 'center',
    animation: 'fadeIn 0.3s ease'
  },
  dcBannerSelf: {
    background: 'rgba(90,90,200,0.12)',
    border: '1px solid rgba(90,90,200,0.25)',
    color: '#9090ee'
  },
  statusLine: {
    fontFamily: "'Crimson Pro', serif",
    fontStyle: 'italic',
    fontSize: '0.88rem',
    color: 'var(--muted)'
  },
  goOverlay: {
    position: 'fixed', inset: 0,
    background: 'rgba(0,0,0,0.78)',
    backdropFilter: 'blur(5px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 10000, animation: 'fadeIn 0.3s ease'
  },
  goCard: {
    padding: '44px 40px', maxWidth: 360, width: '90vw',
    display: 'flex', flexDirection: 'column', gap: 14, textAlign: 'center'
  },
  goIcon: {
    fontSize: 56, lineHeight: 1,
    filter: 'drop-shadow(0 4px 12px rgba(212,168,67,0.35))',
    animation: 'floatY 3s ease-in-out infinite'
  },
  goTitle: {
    fontSize: '2rem', fontWeight: 900, color: 'var(--gold)',
    letterSpacing: '0.03em'
  },
  goSub: {
    fontSize: '1.05rem', color: 'var(--muted)',
    fontStyle: 'italic', lineHeight: 1.6
  },
  goBtnRow: { display: 'flex', gap: 10 }
};
