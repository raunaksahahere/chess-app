import { useState, useEffect, useCallback, useRef } from 'react';
import { socket } from './socket';
import Lobby from './components/Lobby';
import WaitingRoom from './components/WaitingRoom';
import Game from './components/Game';

// Phase flow: lobby → waiting → playing → gameover
export default function App() {
  const [phase, setPhase] = useState('lobby');
  const [myName, setMyName] = useState('');
  const [myColor, setMyColor] = useState(null);   // 'w' | 'b'
  const [roomId, setRoomId] = useState('');
  const [players, setPlayers] = useState({ white: '', black: '' });
  const [fen, setFen] = useState('start');
  const [lastMove, setLastMove] = useState(null);
  const [gameOverData, setGameOverData] = useState(null);
  const [disconnectInfo, setDisconnectInfo] = useState(null);
  const [lobbyError, setLobbyError] = useState('');
  const [inQueue, setInQueue] = useState(false);

  // Refs so socket callbacks always see fresh values
  const myNameRef = useRef('');
  const roomIdRef = useRef('');
  const phaseRef  = useRef('lobby');

  const setMyNameSynced  = v => { myNameRef.current  = v; setMyName(v); };
  const setRoomIdSynced  = v => { roomIdRef.current  = v; setRoomId(v); };
  const setPhaseSynced   = v => { phaseRef.current   = v; setPhase(v); };

  // ── Parse room code from URL on mount ──────────────────────────────────
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlRoom = params.get('room');
    if (urlRoom) setRoomIdSynced(urlRoom.toUpperCase());
  }, []);

  // ── Socket lifecycle ───────────────────────────────────────────────────
  useEffect(() => {
    socket.connect();

    // ---- Private room created (I am white) --------------------------------
    socket.on('room_created', ({ roomId }) => {
      setRoomIdSynced(roomId);
      setMyColor('w');
      setPhaseSynced('waiting');
      window.history.pushState({}, '', `?room=${roomId}`);
    });

    // ---- Game begins -------------------------------------------------------
    socket.on('game_start', ({ roomId, white, black, fen, myColor }) => {
      setRoomIdSynced(roomId);
      setMyColor(myColor);
      setPlayers({ white, black });
      setFen(fen);
      setLastMove(null);
      setGameOverData(null);
      setDisconnectInfo(null);
      setInQueue(false);
      setPhaseSynced('playing');
    });

    // ---- Move broadcast ---------------------------------------------------
    socket.on('move_made', ({ move, fen }) => {
      setFen(fen);
      setLastMove(move);
    });

    // ---- Game over --------------------------------------------------------
    socket.on('game_over', data => {
      setGameOverData(data);
      setPhaseSynced('gameover');
    });

    // ---- Opponent disconnect (client handles countdown) -------------------
    socket.on('opponent_disconnected', ({ color }) => {
      setDisconnectInfo({ color, until: Date.now() + 30_000 });
    });

    // ---- Opponent reconnected before forfeit ------------------------------
    socket.on('opponent_reconnected', () => {
      setDisconnectInfo(null);
    });

    // ---- Random queue entered --------------------------------------------
    socket.on('in_queue', () => {
      setInQueue(true);
      setPhaseSynced('waiting');
    });

    // ---- Room / lobby errors ----------------------------------------------
    socket.on('room_error', ({ message }) => {
      setLobbyError(message);
      setPhaseSynced('lobby');
    });

    // ---- Rejoin after refresh --------------------------------------------
    socket.on('game_rejoined', ({ roomId, myColor, fen, white, black, status }) => {
      setRoomIdSynced(roomId);
      setMyColor(myColor);
      setPlayers({ white, black });
      setFen(fen);
      setLastMove(null);
      setDisconnectInfo(null);
      setPhaseSynced(status === 'finished' ? 'gameover' : 'playing');
    });

    return () => {
      ['room_created','game_start','move_made','game_over',
       'opponent_disconnected','opponent_reconnected',
       'in_queue','room_error','game_rejoined'].forEach(ev => socket.off(ev));
      socket.disconnect();
    };
  }, []);

  // ── Actions (stable callbacks) ─────────────────────────────────────────
  const handleCreateRoom = useCallback((name) => {
    setMyNameSynced(name);
    setLobbyError('');
    socket.emit('create_room', { name });
  }, []);

  const handleJoinRoom = useCallback((name, id) => {
    setMyNameSynced(name);
    setLobbyError('');
    socket.emit('join_room', { name, roomId: id });
  }, []);

  const handleJoinRandom = useCallback((name) => {
    setMyNameSynced(name);
    setLobbyError('');
    socket.emit('join_random', { name });
  }, []);

  const handleCancelQueue = useCallback(() => {
    socket.emit('cancel_queue');
    setInQueue(false);
    setPhaseSynced('lobby');
  }, []);

  const handleMove = useCallback((move) => {
    socket.emit('make_move', { roomId: roomIdRef.current, move });
  }, []);

  const handlePlayAgain = useCallback(() => {
    setPhaseSynced('lobby');
    setFen('start');
    setLastMove(null);
    setGameOverData(null);
    setDisconnectInfo(null);
    setMyColor(null);
    setPlayers({ white: '', black: '' });
    window.history.pushState({}, '', window.location.pathname);
  }, []);

  // ── Render ─────────────────────────────────────────────────────────────
  if (phase === 'lobby') {
    return (
      <Lobby
        onCreateRoom={handleCreateRoom}
        onJoinRoom={handleJoinRoom}
        onJoinRandom={handleJoinRandom}
        initialRoomId={roomId}
        error={lobbyError}
        clearError={() => setLobbyError('')}
      />
    );
  }

  if (phase === 'waiting') {
    return (
      <WaitingRoom
        roomId={roomId}
        myName={myName}
        inQueue={inQueue}
        onCancel={handleCancelQueue}
      />
    );
  }

  return (
    <Game
      fen={fen}
      myColor={myColor}
      myName={myName}
      players={players}
      lastMove={lastMove}
      gameOverData={phase === 'gameover' ? gameOverData : null}
      disconnectInfo={disconnectInfo}
      onMove={handleMove}
      onPlayAgain={handlePlayAgain}
    />
  );
}
