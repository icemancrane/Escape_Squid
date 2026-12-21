import { useState, useCallback, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGameStore } from '../stores/gameStore';
import { MenuBackground } from '../game/environments/MenuBackground';
import { SquidLogo } from '../components/SquidLogo';

function CameraRig() {
  useFrame(({ camera, clock }) => {
    const t = clock.elapsedTime * 0.15;
    camera.position.x = Math.sin(t) * 2;
    camera.position.y = 3 + Math.sin(t * 0.5) * 0.5;
    camera.position.z = 8;
    camera.lookAt(0, 1, -10);
  });
  return null;
}

export function MainMenu() {
  const setScreen = useGameStore((s) => s.setScreen);
  const startRace = useGameStore((s) => s.startRace);
  const setInputMode = useGameStore((s) => s.setInputMode);
  const toggleFullscreen = useGameStore((s) => s.toggleFullscreen);
  const isMuted = useGameStore((s) => s.isMuted);
  const setMuted = useGameStore((s) => s.setMuted);
  const playerName = useGameStore((s) => s.playerName);
  const setPlayerName = useGameStore((s) => s.setPlayerName);
  const character = useGameStore((s) => s.character);
  const setCharacter = useGameStore((s) => s.setCharacter);

  const [showCharSelect, setShowCharSelect] = useState(false);

  const handleQuickPlay = useCallback(() => {
    setInputMode('keyboard');
    startRace();
  }, [setInputMode, startRace]);

  const handleCameraPlay = useCallback(() => {
    setInputMode('camera');
    setScreen('calibration');
  }, [setInputMode, setScreen]);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {/* 3D Background */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        <Canvas gl={{ antialias: true, alpha: false }} dpr={[1, 2]}>
          <CameraRig />
          <Suspense fallback={null}>
            <MenuBackground />
          </Suspense>
        </Canvas>
      </div>

      {/* Overlay gradient */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 1,
        background: 'linear-gradient(180deg, rgba(7,26,53,0.15) 0%, rgba(7,26,53,0.35) 40%, rgba(7,26,53,0.7) 100%)',
        pointerEvents: 'none',
      }} />

      {/* UI Content */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 2,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '16px',
      }}>
        {/* Logo and Title */}
        <div style={{ textAlign: 'center', marginBottom: 16, animation: 'slideUp 0.8s ease-out' }}>
          <SquidLogo size={72} />
          <h1 style={{
            fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 5vw, 52px)',
            fontWeight: 900, letterSpacing: '0.08em', lineHeight: 1.1,
            textShadow: '0 0 40px rgba(0,229,212,0.5)',
            marginTop: 8,
          }}>
            <span style={{ color: 'var(--turquoise)' }}>ESCAPE</span>SQUID
          </h1>
          <h2 style={{
            fontFamily: 'var(--font-display)', fontSize: 'clamp(16px, 3vw, 28px)',
            fontWeight: 700, letterSpacing: '0.15em', color: 'var(--gold)',
            marginTop: 4,
          }}>
            SINGAPORE DASH
          </h2>
          <p style={{
            fontFamily: 'var(--font-body)', fontSize: 14, color: 'rgba(255,255,255,0.6)',
            letterSpacing: '0.3em', marginTop: 8, fontStyle: 'italic',
          }}>
            Play. Connect. Explore.
          </p>
        </div>

        {/* Singapore 2027 badge */}
        <div style={{
          background: 'linear-gradient(135deg, var(--turquoise), var(--royal-blue))',
          borderRadius: 20, padding: '4px 16px', fontSize: 11, fontWeight: 700,
          letterSpacing: '0.1em', marginBottom: 20, fontFamily: 'var(--font-display)',
        }}>
          SINGAPORE 2027
        </div>

        {/* Player name input */}
        <input
          type="text"
          placeholder="Enter your name"
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value.slice(0, 16))}
          style={{
            width: 'min(280px, 80vw)', padding: '10px 16px', borderRadius: 8,
            border: '2px solid rgba(0,229,212,0.3)', background: 'rgba(7,26,53,0.8)',
            color: '#fff', fontSize: 15, textAlign: 'center',
            fontFamily: 'var(--font-body)', marginBottom: 10,
            outline: 'none', transition: 'border-color 0.2s',
          }}
          onFocus={(e) => e.target.style.borderColor = 'var(--turquoise)'}
          onBlur={(e) => e.target.style.borderColor = 'rgba(0,229,212,0.3)'}
        />

        {/* Character select toggle */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          <button
            onClick={() => setCharacter('female')}
            style={{
              padding: '6px 16px', borderRadius: 6, fontSize: 13, fontWeight: 600,
              background: character === 'female' ? 'var(--turquoise)' : 'rgba(255,255,255,0.1)',
              color: character === 'female' ? 'var(--navy)' : '#fff',
              transition: 'all 0.2s',
            }}
          >
            Athlete A
          </button>
          <button
            onClick={() => setCharacter('male')}
            style={{
              padding: '6px 16px', borderRadius: 6, fontSize: 13, fontWeight: 600,
              background: character === 'male' ? 'var(--gold)' : 'rgba(255,255,255,0.1)',
              color: character === 'male' ? 'var(--navy)' : '#fff',
              transition: 'all 0.2s',
            }}
          >
            Athlete B
          </button>
        </div>

        {/* Menu Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: 'min(300px, 85vw)' }}>
          {/* Quick Play - Primary CTA */}
          <button onClick={handleQuickPlay} style={{
            padding: '14px 24px', borderRadius: 12, fontSize: 18, fontWeight: 900,
            fontFamily: 'var(--font-display)', letterSpacing: '0.08em',
            background: 'linear-gradient(135deg, var(--turquoise), #00c4b6)',
            color: 'var(--navy)', boxShadow: '0 4px 20px rgba(0,229,212,0.4)',
            transition: 'all 0.2s', animation: 'pulse 2s ease-in-out infinite',
          }}>
            QUICK PLAY
          </button>

          <button onClick={handleCameraPlay} style={{
            padding: '12px 24px', borderRadius: 12, fontSize: 15, fontWeight: 700,
            fontFamily: 'var(--font-display)', letterSpacing: '0.05em',
            background: 'linear-gradient(135deg, var(--coral), #e54e49)',
            color: '#fff', boxShadow: '0 4px 15px rgba(255,97,92,0.3)',
            transition: 'all 0.2s',
          }}>
            CAMERA PLAY
          </button>

          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setScreen('multiplayer-lobby')} style={{
              flex: 1, padding: '10px', borderRadius: 10, fontSize: 13, fontWeight: 600,
              background: 'rgba(23,105,255,0.2)', color: 'var(--royal-blue)',
              border: '1px solid rgba(23,105,255,0.4)', transition: 'all 0.2s',
            }}>
              Multiplayer
            </button>
            <button onClick={() => setScreen('leaderboard')} style={{
              flex: 1, padding: '10px', borderRadius: 10, fontSize: 13, fontWeight: 600,
              background: 'rgba(255,189,38,0.15)', color: 'var(--gold)',
              border: '1px solid rgba(255,189,38,0.3)', transition: 'all 0.2s',
            }}>
              Leaderboard
            </button>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setScreen('how-to-play')} style={{
              flex: 1, padding: '10px', borderRadius: 10, fontSize: 13, fontWeight: 600,
              background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)',
              border: '1px solid rgba(255,255,255,0.15)', transition: 'all 0.2s',
            }}>
              How to Play
            </button>
            <button onClick={() => setScreen('settings')} style={{
              flex: 1, padding: '10px', borderRadius: 10, fontSize: 13, fontWeight: 600,
              background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)',
              border: '1px solid rgba(255,255,255,0.15)', transition: 'all 0.2s',
            }}>
              Settings
            </button>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 4 }}>
            <button onClick={() => setMuted(!isMuted)} style={{
              padding: '8px 16px', borderRadius: 8, fontSize: 12, fontWeight: 500,
              background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.5)',
              transition: 'all 0.2s',
            }}>
              Sound {isMuted ? 'Off' : 'On'}
            </button>
            <button onClick={toggleFullscreen} style={{
              padding: '8px 16px', borderRadius: 8, fontSize: 12, fontWeight: 500,
              background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.5)',
              transition: 'all 0.2s',
            }}>
              Fullscreen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
