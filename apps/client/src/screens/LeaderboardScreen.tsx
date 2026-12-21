import { useEffect } from 'react';
import { useGameStore } from '../stores/gameStore';

export function LeaderboardScreen() {
  const setScreen = useGameStore((s) => s.setScreen);
  const leaderboard = useGameStore((s) => s.leaderboard);
  const setLeaderboard = useGameStore((s) => s.setLeaderboard);
  const personalBest = useGameStore((s) => s.personalBest);

  useEffect(() => {
    fetch('/api/../leaderboard')
      .then((r) => r.json())
      .then((data) => setLeaderboard(data))
      .catch(() => {});
  }, []);

  return (
    <div style={{
      width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
      alignItems: 'center', padding: 16, paddingTop: 40,
      background: 'linear-gradient(180deg, #071A35, #0a2a5a)',
      overflow: 'auto',
    }}>
      <h1 style={{
        fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 900,
        color: 'var(--gold)', marginBottom: 8, letterSpacing: '0.08em',
      }}>
        LEADERBOARD
      </h1>

      {personalBest > 0 && (
        <div style={{
          fontSize: 14, color: 'var(--turquoise)', fontFamily: 'var(--font-display)',
          marginBottom: 20, fontWeight: 700,
        }}>
          Your Best: {personalBest.toLocaleString()}
        </div>
      )}

      <div style={{ width: 'min(400px, 90vw)' }}>
        {/* Header */}
        <div style={{
          display: 'flex', padding: '8px 12px', fontSize: 11, fontWeight: 700,
          color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em',
          fontFamily: 'var(--font-display)', borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}>
          <span style={{ width: 40 }}>#</span>
          <span style={{ flex: 1 }}>PLAYER</span>
          <span style={{ width: 80, textAlign: 'right' }}>SCORE</span>
        </div>

        {leaderboard.length === 0 && (
          <div style={{
            padding: 24, textAlign: 'center', color: 'rgba(255,255,255,0.3)',
            fontSize: 13, fontFamily: 'var(--font-body)',
          }}>
            No scores yet. Be the first to play!
          </div>
        )}

        {leaderboard.map((entry, i) => (
          <div key={i} style={{
            display: 'flex', padding: '10px 12px', alignItems: 'center',
            borderBottom: '1px solid rgba(255,255,255,0.04)',
            background: i < 3 ? 'rgba(255,189,38,0.05)' : 'transparent',
          }}>
            <span style={{
              width: 40, fontSize: 16, fontWeight: 900,
              fontFamily: 'var(--font-display)',
              color: i === 0 ? 'var(--gold)' : i === 1 ? '#c0c0c0' : i === 2 ? '#cd7f32' : 'rgba(255,255,255,0.4)',
            }}>
              {i + 1}
            </span>
            <span style={{
              flex: 1, fontSize: 14, fontWeight: 600,
              fontFamily: 'var(--font-body)',
            }}>
              {entry.name}
            </span>
            <span style={{
              width: 80, textAlign: 'right', fontSize: 16, fontWeight: 900,
              fontFamily: 'var(--font-display)', color: 'var(--gold)',
            }}>
              {entry.score.toLocaleString()}
            </span>
          </div>
        ))}
      </div>

      <button onClick={() => setScreen('menu')} style={{
        padding: '10px 24px', borderRadius: 10, fontSize: 14, fontWeight: 700,
        fontFamily: 'var(--font-display)',
        background: 'rgba(255,255,255,0.1)', color: '#fff',
        border: '1px solid rgba(255,255,255,0.2)', marginTop: 24,
      }}>
        BACK
      </button>
    </div>
  );
}
