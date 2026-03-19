export default function PlayerBar({ name, color, isMyTurn, isDisconnected }) {
  return (
    <div style={{
      ...styles.bar,
      borderColor: isMyTurn ? 'rgba(62,207,120,0.35)' : 'var(--border)',
      boxShadow: isMyTurn ? '0 0 0 1px rgba(62,207,120,0.1)' : 'none'
    }}>
      <span style={{ ...styles.pawn, color: color === 'w' ? '#fff' : '#1a1008',
        textShadow: color === 'w' ? '0 0 6px rgba(0,0,0,0.8)' : '0 0 4px rgba(255,255,255,0.15)'
      }}>
        {color === 'w' ? '♙' : '♟'}
      </span>

      <span style={styles.name}>{name}</span>

      {isDisconnected ? (
        <span style={styles.pillDisconnected}>Disconnected</span>
      ) : (
        <span style={{ ...styles.pill, ...(isMyTurn ? styles.pillActive : styles.pillWaiting) }}>
          {isMyTurn ? 'Your Turn' : 'Waiting'}
        </span>
      )}
    </div>
  );
}

const styles = {
  bar: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '9px 14px',
    background: 'var(--card)',
    border: '1px solid',
    borderRadius: 5,
    width: '100%',
    transition: 'border-color 0.3s, box-shadow 0.3s'
  },
  pawn: { fontSize: 22, lineHeight: 1 },
  name: {
    flex: 1,
    fontFamily: "'Playfair Display', serif",
    fontSize: '1.05rem', fontWeight: 700,
    color: 'var(--cream)',
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
  },
  pill: {
    fontSize: '0.68rem',
    fontFamily: "'Crimson Pro', serif",
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    padding: '3px 10px',
    borderRadius: 20,
    fontWeight: 600,
    whiteSpace: 'nowrap'
  },
  pillActive: {
    background: 'rgba(40,180,90,0.18)',
    color: '#4ecf7a',
    border: '1px solid rgba(40,180,90,0.3)'
  },
  pillWaiting: {
    background: 'rgba(120,100,70,0.12)',
    color: 'var(--muted)',
    border: '1px solid rgba(120,100,70,0.18)'
  },
  pillDisconnected: {
    fontSize: '0.68rem', fontFamily: "'Crimson Pro', serif",
    letterSpacing: '0.08em', textTransform: 'uppercase',
    padding: '3px 10px', borderRadius: 20, fontWeight: 600,
    background: 'var(--red-dim)', color: 'var(--red)',
    border: '1px solid rgba(224,85,85,0.3)', whiteSpace: 'nowrap'
  }
};
