import { useState, useEffect } from 'react';

export default function Lobby({ onCreateRoom, onJoinRoom, onJoinRandom, initialRoomId, error, clearError }) {
  const [name, setName]       = useState('');
  const [roomCode, setRoomCode] = useState(initialRoomId || '');
  const [mode, setMode]       = useState(initialRoomId ? 'join' : null); // null | 'create' | 'join' | 'random'
  const [nameErr, setNameErr] = useState(false);
  const [codeErr, setCodeErr] = useState(false);

  // Sync URL-prefilled room code
  useEffect(() => {
    if (initialRoomId) {
      setRoomCode(initialRoomId);
      setMode('join');
    }
  }, [initialRoomId]);

  function validate() {
    let ok = true;
    if (!name.trim()) { setNameErr(true); ok = false; }
    if (mode === 'join' && !roomCode.trim()) { setCodeErr(true); ok = false; }
    return ok;
  }

  function handleSubmit() {
    clearError?.();
    setNameErr(false);
    setCodeErr(false);
    if (!validate()) return;
    if (mode === 'create') onCreateRoom(name.trim());
    else if (mode === 'join') onJoinRoom(name.trim(), roomCode.trim().toUpperCase());
    else if (mode === 'random') onJoinRandom(name.trim());
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && mode) handleSubmit();
  }

  return (
    <div style={styles.wrap}>
      <div className="card" style={styles.card}>

        {/* Crest */}
        <div style={styles.crest}>♞♛</div>
        <h1 className="serif" style={styles.title}>Chess</h1>
        <p style={styles.sub}>Real-time · Multiplayer · Worldwide</p>

        <div className="divider" />

        {/* Name field */}
        <div style={styles.field}>
          <span className="label">Your Name</span>
          <input
            className={`input${nameErr ? ' error' : ''}`}
            value={name}
            onChange={e => { setName(e.target.value); setNameErr(false); }}
            onKeyDown={handleKeyDown}
            placeholder="Enter your name…"
            autoComplete="off"
            maxLength={20}
          />
        </div>

        {/* Mode selector */}
        <div style={styles.modeRow}>
          {MODES.map(m => (
            <button
              key={m.id}
              className="btn btn-ghost"
              onClick={() => { setMode(m.id); clearError?.(); }}
              style={{
                ...styles.modeBtn,
                ...(mode === m.id ? styles.modeBtnActive : {})
              }}
            >
              <span style={styles.modeIcon}>{m.icon}</span>
              <span style={styles.modeLabel}>{m.label}</span>
              <span style={styles.modeDesc}>{m.desc}</span>
            </button>
          ))}
        </div>

        {/* Join code input */}
        {mode === 'join' && (
          <div style={styles.field}>
            <span className="label">Room Code</span>
            <input
              className={`input${codeErr ? ' error' : ''}`}
              value={roomCode}
              onChange={e => { setRoomCode(e.target.value.toUpperCase()); setCodeErr(false); }}
              onKeyDown={handleKeyDown}
              placeholder="Enter 6-character code…"
              autoComplete="off"
              maxLength={6}
              style={{ textTransform: 'uppercase', letterSpacing: '0.2em', fontWeight: 700 }}
            />
          </div>
        )}

        {error && <p className="error-msg">{error}</p>}

        {mode && (
          <button className="btn btn-gold" style={{ width: '100%' }} onClick={handleSubmit}>
            {mode === 'create' ? 'Create Room →'
              : mode === 'join' ? 'Join Room →'
              : 'Find Random Match →'}
          </button>
        )}
      </div>
    </div>
  );
}

const MODES = [
  { id: 'create', icon: '🏰', label: 'Create Room',   desc: 'Get a code to share' },
  { id: 'join',   icon: '🚪', label: 'Join Room',     desc: 'Enter a room code' },
  { id: 'random', icon: '🎲', label: 'Random Match',  desc: 'Play a stranger' }
];

const styles = {
  wrap: {
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    minHeight: '100vh', width: '100%', padding: '24px 16px'
  },
  card: {
    padding: '44px 40px', maxWidth: 420, width: '100%',
    display: 'flex', flexDirection: 'column', gap: 20, animation: 'fadeIn 0.4s ease'
  },
  crest: {
    fontSize: 50, textAlign: 'center', lineHeight: 1,
    filter: 'drop-shadow(0 3px 10px rgba(212,168,67,0.35))',
    animation: 'floatY 4s ease-in-out infinite'
  },
  title: {
    fontSize: '2.4rem', fontWeight: 900, letterSpacing: '0.04em',
    color: 'var(--gold)', textShadow: '0 2px 20px rgba(212,168,67,0.3)',
    textAlign: 'center', marginTop: -6
  },
  sub: {
    fontSize: '0.9rem', color: 'var(--muted)', fontStyle: 'italic',
    textAlign: 'center', marginTop: -12
  },
  field: { display: 'flex', flexDirection: 'column', gap: 7 },
  modeRow: { display: 'flex', gap: 8 },
  modeBtn: {
    flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
    gap: 4, padding: '12px 6px', borderRadius: 6, cursor: 'pointer',
    transition: 'all 0.2s'
  },
  modeBtnActive: {
    borderColor: 'var(--border-bright)',
    background: 'rgba(212,168,67,0.07)',
    color: 'var(--cream)'
  },
  modeIcon:  { fontSize: 22, lineHeight: 1 },
  modeLabel: { fontFamily: "'Playfair Display', serif", fontSize: '0.78rem', fontWeight: 700 },
  modeDesc:  { fontSize: '0.68rem', color: 'var(--muted)', fontStyle: 'italic' }
};
