import { useGameStore } from '../stores/gameStore';
import { GAME_CONFIG } from '@escapesquid/shared';

export function GameHUD() {
  const score = useGameStore((s) => s.score);
  const timeRemaining = useGameStore((s) => s.timeRemaining);
  const currentLevel = useGameStore((s) => s.currentLevel);
  const currentLevelName = useGameStore((s) => s.currentLevelName);
  const combo = useGameStore((s) => s.combo);
  const comboMultiplier = useGameStore((s) => s.comboMultiplier);
  const coins = useGameStore((s) => s.coins);
  const isMuted = useGameStore((s) => s.isMuted);
  const setMuted = useGameStore((s) => s.setMuted);
  const inputMode = useGameStore((s) => s.inputMode);
  const isMultiplayer = useGameStore((s) => s.isMultiplayer);
  const opponentName = useGameStore((s) => s.opponentName);
  const opponentScore = useGameStore((s) => s.opponentScore);

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = Math.floor(timeRemaining % 60);
  const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
  const isUrgent = timeRemaining <= 10;

  return (
    <div style={{
      position: 'absolute', inset: 0, pointerEvents: 'none', padding: 16,
      fontFamily: 'var(--font-display)',
    }}>
      {/* Top Left - Level Info */}
      <div style={{
        position: 'absolute', top: 16, left: 16,
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <div style={{
          width: 28, height: 28, borderRadius: '50%',
          background: 'var(--turquoise)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14, fontWeight: 900, color: 'var(--navy)',
        }}>
          {currentLevel + 1}
        </div>
        <div>
          <div style={{
            fontSize: 13, fontWeight: 700, color: 'var(--turquoise)',
            letterSpacing: '0.08em',
          }}>
            {currentLevel + 1} / {GAME_CONFIG.levels.length}
          </div>
          <div style={{
            fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.7)',
            letterSpacing: '0.1em', textTransform: 'uppercase',
          }}>
            {currentLevelName}
          </div>
        </div>
      </div>

      {/* Top Center - Progress Bar */}
      <div style={{
        position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)',
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        {GAME_CONFIG.levels.map((level, i) => (
          <div key={level.id} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{
              width: 10, height: 10, borderRadius: '50%',
              background: i <= currentLevel ? 'var(--turquoise)' : 'rgba(255,255,255,0.2)',
              boxShadow: i === currentLevel ? '0 0 8px var(--turquoise)' : 'none',
              transition: 'all 0.5s',
            }} />
            {i < GAME_CONFIG.levels.length - 1 && (
              <div style={{
                width: 20, height: 2,
                background: i < currentLevel ? 'var(--turquoise)' : 'rgba(255,255,255,0.15)',
                transition: 'all 0.5s',
              }} />
            )}
          </div>
        ))}
      </div>

      {/* Top Right - Score and Timer */}
      <div style={{
        position: 'absolute', top: 16, right: 16,
        textAlign: 'right',
      }}>
        <div style={{
          fontSize: 'clamp(20px, 3vw, 32px)', fontWeight: 900,
          color: 'var(--gold)', letterSpacing: '0.05em',
          textShadow: '0 2px 10px rgba(255,189,38,0.5)',
        }}>
          {score.toLocaleString()}
        </div>
        <div style={{
          fontSize: 'clamp(18px, 2.5vw, 28px)', fontWeight: 700,
          color: isUrgent ? 'var(--coral)' : 'var(--white)',
          letterSpacing: '0.05em',
          animation: isUrgent ? 'pulse 0.5s ease-in-out infinite' : 'none',
        }}>
          {timeStr}
        </div>
        <button
          onClick={() => setMuted(!isMuted)}
          style={{
            pointerEvents: 'auto', background: 'rgba(255,255,255,0.1)',
            border: 'none', borderRadius: 6, padding: '4px 8px',
            color: 'rgba(255,255,255,0.6)', fontSize: 10, fontWeight: 600,
            cursor: 'pointer', marginTop: 4, fontFamily: 'var(--font-body)',
          }}
        >
          {isMuted ? 'UNMUTE' : 'MUTE'}
        </button>
      </div>

      {/* Combo display */}
      {combo >= 5 && (
        <div style={{
          position: 'absolute', top: 70, right: 16, textAlign: 'right',
          animation: 'pulse 1s ease-in-out infinite',
        }}>
          <div style={{
            fontSize: 16, fontWeight: 900,
            color: comboMultiplier >= 3 ? 'var(--coral)' : comboMultiplier >= 2 ? 'var(--gold)' : 'var(--turquoise)',
            letterSpacing: '0.05em',
          }}>
            {comboMultiplier}x COMBO
          </div>
          <div style={{
            fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.5)',
          }}>
            {combo} streak
          </div>
        </div>
      )}

      {/* Left side - Multiplayer */}
      {isMultiplayer && (
        <div style={{
          position: 'absolute', top: '50%', left: 16, transform: 'translateY(-50%)',
        }}>
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', marginBottom: 4, fontFamily: 'var(--font-body)' }}>
            VS
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--coral)' }}>
            {opponentName}
          </div>
          <div style={{ fontSize: 16, fontWeight: 900, color: 'var(--coral)' }}>
            {opponentScore.toLocaleString()}
          </div>
        </div>
      )}

      {/* Bottom Left - Movement instruction */}
      <div style={{
        position: 'absolute', bottom: 16, left: 16,
      }}>
        <div style={{
          fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.4)',
          letterSpacing: '0.1em', fontFamily: 'var(--font-body)',
        }}>
          {inputMode === 'keyboard' ? 'A/D = MOVE  SPACE = JUMP  S = SLIDE' :
           inputMode === 'camera' ? 'LEAN TO MOVE • JUMP • SQUAT' :
           'SWIPE TO CONTROL'}
        </div>
      </div>

      {/* Bottom Center - Coins */}
      <div style={{
        position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)',
        display: 'flex', alignItems: 'center', gap: 6,
      }}>
        <div style={{
          width: 16, height: 16, borderRadius: '50%',
          background: 'var(--gold)', border: '2px solid #d4a020',
        }} />
        <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--gold)' }}>
          {coins}
        </span>
      </div>
    </div>
  );
}
