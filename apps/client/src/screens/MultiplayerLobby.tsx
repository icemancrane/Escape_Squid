import { useState, useEffect, useCallback } from 'react';
import { useGameStore } from '../stores/gameStore';
import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function MultiplayerLobby() {
  const setScreen = useGameStore((s) => s.setScreen);
  const startRace = useGameStore((s) => s.startRace);
  const setMultiplayer = useGameStore((s) => s.setMultiplayer);
  const setRoomCode = useGameStore((s) => s.setRoomCode);
  const updateOpponent = useGameStore((s) => s.updateOpponent);
  const playerName = useGameStore((s) => s.playerName);
  const character = useGameStore((s) => s.character);

  const [mode, setMode] = useState<'choose' | 'create' | 'join' | 'waiting' | 'countdown'>('choose');
  const [joinCode, setJoinCode] = useState('');
  const [roomCode, setLocalRoomCode] = useState('');
  const [players, setPlayers] = useState<{ id: string; name: string; ready: boolean }[]>([]);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState('');
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const serverUrl = window.location.hostname === 'localhost'
      ? 'http://localhost:3001'
      : window.location.origin;

    socket = io(serverUrl, { transports: ['websocket', 'polling'] });

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('room:created', (room) => {
      setLocalRoomCode(room.code);
      setRoomCode(room.code);
      setPlayers(room.players);
      setMode('waiting');
    });

    socket.on('room:joined', (room) => {
      setLocalRoomCode(room.code);
      setRoomCode(room.code);
      setPlayers(room.players);
      setMode('waiting');
    });

    socket.on('room:player-joined', (player) => {
      setPlayers((prev) => [...prev, { ...player, ready: false }]);
      updateOpponent({ name: player.name });
    });

    socket.on('room:player-ready', (playerId) => {
      setPlayers((prev) => prev.map((p) => p.id === playerId ? { ...p, ready: true } : p));
    });

    socket.on('race:countdown', (seconds) => {
      setMode('countdown');
      setCountdown(seconds);
    });

    socket.on('race:start', () => {
      setMultiplayer(true);
      startRace();
    });

    socket.on('error', (msg) => setError(msg));

    return () => {
      socket?.disconnect();
      socket = null;
    };
  }, []);

  const handleCreate = useCallback(() => {
    if (!socket) return;
    const name = playerName || 'Player';
    socket.emit('room:create', { name, character });
  }, [playerName, character]);

  const handleJoin = useCallback(() => {
    if (!socket || !joinCode.trim()) return;
    const name = playerName || 'Player';
    socket.emit('room:join', { code: joinCode.trim().toUpperCase(), name, character });
  }, [joinCode, playerName, character]);

  const handleReady = useCallback(() => {
    socket?.emit('room:ready');
  }, []);

  return (
    <div style={{
      width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', padding: 16,
      background: 'linear-gradient(180deg, #071A35, #0a2a5a)',
    }}>
      <h1 style={{
        fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 900,
        color: 'var(--turquoise)', marginBottom: 24, letterSpacing: '0.08em',
      }}>
        MULTIPLAYER
      </h1>

      {!connected && (
        <div style={{ color: 'var(--coral)', fontSize: 13, marginBottom: 12, fontFamily: 'var(--font-body)' }}>
          Connecting to server...
        </div>
      )}

      {mode === 'choose' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: 'min(300px, 85vw)' }}>
          <button onClick={() => { setMode('create'); handleCreate(); }} style={{
            padding: '14px 24px', borderRadius: 12, fontSize: 16, fontWeight: 900,
            fontFamily: 'var(--font-display)',
            background: 'linear-gradient(135deg, var(--turquoise), #00c4b6)',
            color: 'var(--navy)', letterSpacing: '0.05em',
          }}>
            CREATE ROOM
          </button>
          <button onClick={() => setMode('join')} style={{
            padding: '14px 24px', borderRadius: 12, fontSize: 16, fontWeight: 700,
            fontFamily: 'var(--font-display)',
            background: 'rgba(23,105,255,0.2)', color: 'var(--royal-blue)',
            border: '1px solid rgba(23,105,255,0.4)',
          }}>
            JOIN ROOM
          </button>
        </div>
      )}

      {mode === 'join' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Enter room code"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 6))}
            maxLength={6}
            style={{
              width: 200, padding: '12px 16px', borderRadius: 8, border: '2px solid rgba(0,229,212,0.3)',
              background: 'rgba(7,26,53,0.8)', color: '#fff', fontSize: 20, textAlign: 'center',
              fontFamily: 'var(--font-display)', letterSpacing: '0.3em',
            }}
          />
          <button onClick={handleJoin} style={{
            padding: '10px 24px', borderRadius: 10, fontSize: 14, fontWeight: 700,
            fontFamily: 'var(--font-display)',
            background: 'var(--turquoise)', color: 'var(--navy)',
          }}>
            JOIN
          </button>
        </div>
      )}

      {mode === 'waiting' && (
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontSize: 13, color: 'rgba(255,255,255,0.5)', marginBottom: 8,
            fontFamily: 'var(--font-body)',
          }}>
            Room Code
          </div>
          <div style={{
            fontSize: 36, fontWeight: 900, fontFamily: 'var(--font-display)',
            color: 'var(--gold)', letterSpacing: '0.3em', marginBottom: 20,
          }}>
            {roomCode}
          </div>
          <div style={{ marginBottom: 16 }}>
            {players.map((p) => (
              <div key={p.id} style={{
                padding: '8px 16px', borderRadius: 8, marginBottom: 6,
                background: 'rgba(255,255,255,0.05)', fontSize: 14, fontWeight: 600,
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                fontFamily: 'var(--font-body)',
              }}>
                <span>{p.name}</span>
                <span style={{ color: p.ready ? 'var(--turquoise)' : 'rgba(255,255,255,0.3)', fontSize: 12 }}>
                  {p.ready ? 'READY' : 'WAITING'}
                </span>
              </div>
            ))}
          </div>
          <button onClick={handleReady} style={{
            padding: '10px 24px', borderRadius: 10, fontSize: 14, fontWeight: 700,
            fontFamily: 'var(--font-display)',
            background: 'var(--turquoise)', color: 'var(--navy)',
          }}>
            READY
          </button>
        </div>
      )}

      {mode === 'countdown' && (
        <div style={{
          fontSize: 72, fontWeight: 900, fontFamily: 'var(--font-display)',
          color: 'var(--turquoise)', textShadow: '0 0 30px rgba(0,229,212,0.5)',
          animation: 'pulse 1s ease-in-out',
        }}>
          {countdown > 0 ? countdown : 'GO!'}
        </div>
      )}

      {error && (
        <div style={{ color: 'var(--coral)', fontSize: 13, marginTop: 12, fontFamily: 'var(--font-body)' }}>
          {error}
        </div>
      )}

      <button onClick={() => { socket?.disconnect(); setScreen('menu'); }} style={{
        padding: '8px 16px', borderRadius: 8, fontSize: 12, fontWeight: 600,
        fontFamily: 'var(--font-display)',
        background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.4)',
        marginTop: 20,
      }}>
        BACK TO MENU
      </button>
    </div>
  );
}
