import { useState, useEffect, useRef } from 'react';

// Stockfish depth — higher = stronger but slower (12 is a good balance)
const DEPTH = 14;

export default function SecretPanel({ fen, myColor, onAutoPlay, isMyTurn }) {
  const [status,   setStatus]   = useState('idle');   // idle | fetching | ready | error
  const [bestMove, setBestMove] = useState(null);      // UCI string e.g. "e2e4"
  const [depth,    setDepth]    = useState(DEPTH);
  const [hovered,  setHovered]  = useState(false);
  const lastFen = useRef(null);
  const abortRef = useRef(null);

  // Auto-fetch whenever it becomes Raunak's turn
  useEffect(() => {
    if (!isMyTurn || fen === lastFen.current) return;
    lastFen.current = fen;
    fetchBest();
  }, [isMyTurn, fen]);

  // Reset when turn changes away
  useEffect(() => {
    if (!isMyTurn) {
      abortRef.current?.abort();
      setBestMove(null);
      setStatus('idle');
    }
  }, [isMyTurn]);

  async function fetchBest() {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('fetching');
    setBestMove(null);

    try {
      // stockfish.online — completely free, no API key needed
      const url = `https://stockfish.online/api/s/v2.php?fen=${encodeURIComponent(fen)}&depth=${depth}`;
      const resp = await fetch(url, { signal: controller.signal });
      const data = await resp.json();

      // Response shape: { success: true, bestmove: "e2e4", ... }
      // bestmove can sometimes be "bestmove e2e4" string — normalise it
      let raw = data?.bestmove ?? '';
      raw = raw.replace(/^bestmove\s+/i, '').trim().split(/\s+/)[0].toLowerCase();

      if (data.success && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(raw)) {
        setBestMove(raw);
        setStatus('ready');
      } else {
        setStatus('error');
      }
    } catch (err) {
      if (err.name !== 'AbortError') setStatus('error');
    }
  }

  function handleAutoPlay() {
    if (!bestMove) return;
    const from = bestMove.slice(0, 2);
    const to   = bestMove.slice(2, 4);
    const promotion = bestMove.length === 5 ? bestMove[4] : 'q';
    onAutoPlay({ from, to, promotion });
    setBestMove(null);
    setStatus('idle');
  }

  const moveDisplay = bestMove
    ? `${bestMove.slice(0,2).toUpperCase()} → ${bestMove.slice(2,4).toUpperCase()}`
    : null;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ ...styles.panel, opacity: hovered ? 1 : 0.15 }}
    >
      {/* Header */}
      <div style={styles.header}>
        <span style={{ ...styles.dot, animation: isMyTurn ? 'pulse 1.5s ease-in-out infinite' : 'none' }} />
        <span style={styles.headerText}>AI Assist · Secret</span>
        <span style={styles.lock}>🔒</span>
      </div>

      {/* Status */}
      <div style={styles.statusLine}>
        {status === 'idle'     && <span style={styles.muted}>Awaiting your turn…</span>}
        {status === 'fetching' && (
          <span style={styles.fetching}>
            <span style={styles.spinner}>◌</span> Calculating…
          </span>
        )}
        {status === 'ready' && moveDisplay && (
          <span style={styles.moveText}>Best: <strong>{moveDisplay}</strong></span>
        )}
        {status === 'error' && <span style={styles.errText}>⚠ AI unavailable</span>}
      </div>

      {/* Depth control */}
      <div style={styles.depthRow}>
        <span style={styles.depthLabel}>Depth: {depth}</span>
        <input
          type="range" min={5} max={20} value={depth}
          onChange={e => setDepth(Number(e.target.value))}
          style={styles.slider}
          title="Higher depth = stronger but slower"
        />
        <span style={styles.depthHint}>{depth <= 8 ? 'Fast' : depth <= 14 ? 'Strong' : 'Max'}</span>
      </div>

      {/* Action buttons */}
      <div style={styles.btnRow}>
        <button
          style={{ ...styles.btn, ...styles.btnRefresh, opacity: status === 'fetching' ? 0.4 : 1 }}
          onClick={fetchBest}
          disabled={status === 'fetching'}
          title="Recalculate best move"
        >
          ↻ Recalc
        </button>
        <button
          style={{
            ...styles.btn, ...styles.btnPlay,
            opacity: (status === 'ready' && bestMove) ? 1 : 0.3
          }}
          onClick={handleAutoPlay}
          disabled={status !== 'ready' || !bestMove}
          title="Auto-play best move"
        >
          ⚡ Auto-play
        </button>
      </div>
    </div>
  );
}

const styles = {
  panel: {
    position: 'fixed',
    bottom: 18, right: 18,
    width: 210,
    background: 'rgba(14, 10, 6, 0.95)',
    border: '1px solid rgba(62,207,120,0.3)',
    borderRadius: 10,
    padding: '14px 16px',
    display: 'flex', flexDirection: 'column', gap: 10,
    boxShadow: '0 0 0 1px rgba(62,207,120,0.08), 0 16px 48px rgba(0,0,0,0.7)',
    backdropFilter: 'blur(6px)',
    transition: 'opacity 0.3s ease',
    zIndex: 9000
  },
  header: {
    display: 'flex', alignItems: 'center', gap: 8
  },
  dot: {
    width: 7, height: 7,
    borderRadius: '50%',
    background: '#3ecf78',
    flexShrink: 0
  },
  headerText: {
    flex: 1,
    fontFamily: "'Playfair Display', serif",
    fontSize: '0.7rem',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    color: '#3ecf78'
  },
  lock: { fontSize: 11 },
  statusLine: {
    fontSize: '0.82rem',
    minHeight: '1.3em'
  },
  muted:    { color: 'var(--muted)', fontStyle: 'italic' },
  fetching: { color: '#8abcee', display: 'flex', alignItems: 'center', gap: 5 },
  spinner:  { display: 'inline-block', animation: 'spin 1s linear infinite' },
  moveText: { color: '#d4f0e2' },
  errText:  { color: 'var(--red)' },
  btnRow: { display: 'flex', gap: 7 },
  btn: {
    flex: 1, border: 'none', borderRadius: 5,
    padding: '7px 4px',
    fontFamily: "'Playfair Display', serif",
    fontSize: '0.72rem', fontWeight: 700,
    letterSpacing: '0.03em',
    cursor: 'pointer',
    transition: 'opacity 0.2s, transform 0.15s'
  },
  btnRefresh: {
    background: 'rgba(90,175,238,0.15)',
    border: '1px solid rgba(90,175,238,0.3)',
    color: 'var(--blue)'
  },
  btnPlay: {
    background: 'linear-gradient(135deg, #27a85a, #1a7040)',
    color: '#fff',
    boxShadow: '0 2px 10px rgba(40,160,80,0.25)'
  },
  depthRow: {
    display: 'flex', alignItems: 'center', gap: 6
  },
  depthLabel: {
    fontSize: '0.7rem', color: 'var(--muted)',
    fontFamily: 'monospace', whiteSpace: 'nowrap', minWidth: 52
  },
  depthHint: {
    fontSize: '0.65rem', color: 'var(--muted)',
    fontStyle: 'italic', whiteSpace: 'nowrap'
  },
  slider: {
    flex: 1, accentColor: '#3ecf78', cursor: 'pointer', height: 3
  }
};

// Add spinner keyframe to document
const styleEl = document.createElement('style');
styleEl.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
document.head.appendChild(styleEl);
