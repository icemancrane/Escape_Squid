import { useEffect, useState } from 'react';
import { useGameStore } from '../stores/gameStore';
import { SquidLogo } from '../components/SquidLogo';
import { PassportStamp } from '../components/PassportStamp';
import { audioManager } from '../audio/useAudio';

export function ResultsScreen() {
  const score = useGameStore((s) => s.score);
  const coins = useGameStore((s) => s.coins);
  const bestCombo = useGameStore((s) => s.bestCombo);
  const obstaclesAvoided = useGameStore((s) => s.obstaclesAvoided);
  const personalBest = useGameStore((s) => s.personalBest);
  const startRace = useGameStore((s) => s.startRace);
  const setScreen = useGameStore((s) => s.setScreen);
  const reset = useGameStore((s) => s.reset);

  const [displayScore, setDisplayScore] = useState(0);
  const [showStamp, setShowStamp] = useState(false);

  useEffect(() => {
    audioManager.playFinish();

    // Animate score counting
    const duration = 1500;
    const startTime = Date.now();
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.floor(score * eased));
      if (progress < 1) requestAnimationFrame(animate);
    };
    animate();

    setTimeout(() => setShowStamp(true), 2000);
  }, [score]);

  const isNewBest = score >= personalBest && score > 0;

  return (
    <div style={{
      width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', padding: 16,
      background: 'linear-gradient(180deg, #071A35 0%, #0a2a5a 50%, #071A35 100%)',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Confetti effect */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        {Array.from({ length: 30 }).map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            left: `${Math.random() * 100}%`,
            top: `${-10 - Math.random() * 20}%`,
            width: 8, height: 8,
            background: ['var(--turquoise)', 'var(--coral)', 'var(--gold)', 'var(--royal-blue)'][i % 4],
            borderRadius: i % 3 === 0 ? '50%' : '2px',
            animation: `confettiFall ${2 + Math.random() * 3}s ease-in ${Math.random() * 2}s infinite`,
            transform: `rotate(${Math.random() * 360}deg)`,
          }} />
        ))}
      </div>

      <style>{`
        @keyframes confettiFall {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
        }
      `}</style>

      {/* Title */}
      <div style={{ textAlign: 'center', marginBottom: 24, animation: 'slideUp 0.6s ease-out' }}>
        <SquidLogo size={48} />
        <h1 style={{
          fontFamily: 'var(--font-display)', fontSize: 'clamp(24px, 4vw, 40px)',
          fontWeight: 900, color: 'var(--turquoise)', marginTop: 8,
          letterSpacing: '0.08em',
        }}>
          RACE COMPLETE!
        </h1>
        {isNewBest && (
          <div style={{
            fontSize: 14, fontWeight: 700, color: 'var(--gold)',
            fontFamily: 'var(--font-display)', marginTop: 4,
            animation: 'pulse 1s ease-in-out infinite',
          }}>
            NEW PERSONAL BEST!
          </div>
        )}
      </div>

      {/* Score */}
      <div style={{
        fontSize: 'clamp(40px, 8vw, 72px)', fontWeight: 900,
        fontFamily: 'var(--font-display)', color: 'var(--gold)',
        textShadow: '0 4px 20px rgba(255,189,38,0.5)',
        marginBottom: 20,
      }}>
        {displayScore.toLocaleString()}
      </div>

      {/* Stats */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12,
        width: 'min(320px, 85vw)', marginBottom: 24,
      }}>
        {[
          { label: 'Coins', value: coins, color: 'var(--gold)' },
          { label: 'Obstacles Dodged', value: obstaclesAvoided, color: 'var(--turquoise)' },
          { label: 'Best Combo', value: `${bestCombo}x`, color: 'var(--coral)' },
          { label: 'Levels', value: '3 / 3', color: 'var(--royal-blue)' },
        ].map((stat) => (
          <div key={stat.label} style={{
            background: 'rgba(255,255,255,0.05)', borderRadius: 10, padding: '12px 16px',
            border: '1px solid rgba(255,255,255,0.08)',
          }}>
            <div style={{
              fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.5)',
              fontFamily: 'var(--font-body)', letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}>
              {stat.label}
            </div>
            <div style={{
              fontSize: 22, fontWeight: 900, color: stat.color,
              fontFamily: 'var(--font-display)', marginTop: 2,
            }}>
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Passport Stamp */}
      {showStamp && <PassportStamp />}

      {/* Buttons */}
      <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
        <button onClick={startRace} style={{
          padding: '12px 24px', borderRadius: 10, fontSize: 15, fontWeight: 900,
          fontFamily: 'var(--font-display)', letterSpacing: '0.05em',
          background: 'linear-gradient(135deg, var(--turquoise), #00c4b6)',
          color: 'var(--navy)', boxShadow: '0 4px 15px rgba(0,229,212,0.3)',
        }}>
          PLAY AGAIN
        </button>
        <button onClick={reset} style={{
          padding: '12px 24px', borderRadius: 10, fontSize: 15, fontWeight: 700,
          fontFamily: 'var(--font-display)', letterSpacing: '0.05em',
          background: 'rgba(255,255,255,0.1)', color: '#fff',
          border: '1px solid rgba(255,255,255,0.2)',
        }}>
          MENU
        </button>
      </div>
    </div>
  );
}
