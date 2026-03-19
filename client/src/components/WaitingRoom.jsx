import { useState } from 'react';

export default function WaitingRoom({ roomId, myName, inQueue, onCancel }) {
  const [copied, setCopied] = useState(false);

  const shareUrl = roomId
    ? `${window.location.origin}${window.location.pathname}?room=${roomId}`
    : '';

  function copyLink() {
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function copyCode() {
    navigator.clipboard.writeText(roomId).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div style={styles.wrap}>
      <div className="card" style={styles.card}>

        {inQueue ? (
          <>
            <div style={styles.spinner}>⏳</div>
            <h2 className="serif" style={styles.title}>Finding Opponent…</h2>
            <p style={styles.sub}>
              Welcome, <strong>{myName}</strong>.<br />
              Looking for someone to play against. This might take a moment.
            </p>

            <div style={styles.queueDots}>
              {[0,1,2].map(i => (
                <span key={i} style={{ ...styles.dot, animationDelay: `${i * 0.22}s` }} />
              ))}
            </div>

            <button className="btn btn-ghost" style={{ width: '100%' }} onClick={onCancel}>
              Cancel
            </button>
          </>
        ) : (
          <>
            <div style={styles.boardIcon}>♟</div>
            <h2 className="serif" style={styles.title}>Waiting for Opponent</h2>
            <p style={styles.sub}>
              Share the room code or link below.<br />
              The game starts as soon as someone joins.
            </p>

            <div className="divider" />

            {/* Room code */}
            <div style={styles.codeSection}>
              <span className="label">Room Code</span>
              <div style={styles.codeRow}>
                <span style={styles.codeText}>{roomId}</span>
                <button className="btn btn-ghost" style={styles.smallBtn} onClick={copyCode}>
                  {copied ? '✓ Copied' : 'Copy'}
                </button>
              </div>
            </div>

            {/* Share link */}
            <div style={styles.codeSection}>
              <span className="label">Share Link</span>
              <div style={styles.linkRow}>
                <span style={styles.linkText}>{shareUrl}</span>
                <button className="btn btn-gold" style={styles.smallBtn} onClick={copyLink}>
                  {copied ? '✓' : '🔗 Copy'}
                </button>
              </div>
            </div>

            <div style={styles.waitingIndicator}>
              {[0,1,2].map(i => (
                <span key={i} style={{ ...styles.dot, animationDelay: `${i * 0.22}s` }} />
              ))}
              <span style={{ fontSize: '0.82rem', color: 'var(--muted)', fontStyle: 'italic' }}>
                Waiting for player 2…
              </span>
            </div>

            <button className="btn btn-ghost" style={{ width: '100%', marginTop: 4 }} onClick={onCancel}>
              ← Back to Lobby
            </button>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  wrap: {
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    minHeight: '100vh', padding: '24px 16px'
  },
  card: {
    padding: '44px 40px', maxWidth: 420, width: '100%',
    display: 'flex', flexDirection: 'column', gap: 18, animation: 'fadeIn 0.35s ease'
  },
  spinner: { fontSize: 48, textAlign: 'center', animation: 'floatY 2s ease-in-out infinite' },
  boardIcon: {
    fontSize: 52, textAlign: 'center', color: 'var(--gold)',
    filter: 'drop-shadow(0 3px 12px rgba(212,168,67,0.4))',
    animation: 'floatY 4s ease-in-out infinite'
  },
  title: {
    fontSize: '1.9rem', fontWeight: 900, color: 'var(--gold)',
    textAlign: 'center', letterSpacing: '0.03em'
  },
  sub: {
    fontSize: '0.95rem', color: 'var(--muted)', fontStyle: 'italic',
    textAlign: 'center', lineHeight: 1.6
  },
  codeSection: { display: 'flex', flexDirection: 'column', gap: 8 },
  codeRow: {
    display: 'flex', alignItems: 'center', gap: 10,
    background: 'rgba(0,0,0,0.3)', borderRadius: 6,
    border: '1px solid var(--border)', padding: '10px 14px'
  },
  codeText: {
    flex: 1, fontFamily: 'monospace', fontSize: '1.6rem',
    fontWeight: 900, letterSpacing: '0.25em', color: 'var(--gold)'
  },
  linkRow: {
    display: 'flex', alignItems: 'center', gap: 8,
    background: 'rgba(0,0,0,0.3)', borderRadius: 6,
    border: '1px solid var(--border)', padding: '8px 12px', overflow: 'hidden'
  },
  linkText: {
    flex: 1, fontSize: '0.75rem', color: 'var(--muted)',
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
  },
  smallBtn: { padding: '6px 12px', fontSize: '0.8rem', whiteSpace: 'nowrap' },
  waitingIndicator: {
    display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center'
  },
  queueDots: { display: 'flex', gap: 8, justifyContent: 'center', margin: '8px 0' },
  dot: {
    display: 'inline-block', width: 8, height: 8, borderRadius: '50%',
    background: 'var(--gold)', animation: 'pulse 1.2s ease-in-out infinite'
  }
};
