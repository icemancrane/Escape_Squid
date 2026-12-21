import { useGameStore } from '../stores/gameStore';

export function HowToPlay() {
  const setScreen = useGameStore((s) => s.setScreen);

  return (
    <div style={{
      width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', padding: 16,
      background: 'linear-gradient(180deg, #071A35, #0a2a5a)',
      overflow: 'auto',
    }}>
      <h1 style={{
        fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 900,
        color: 'var(--turquoise)', marginBottom: 24, letterSpacing: '0.08em',
      }}>
        HOW TO PLAY
      </h1>

      <div style={{ maxWidth: 400, width: '100%' }}>
        {[
          { title: 'Keyboard Controls', items: [
            'A / Left Arrow — Move left',
            'D / Right Arrow — Move right',
            'Space / Up Arrow — Jump',
            'S / Down Arrow — Slide',
            'M — Toggle sound',
            'F — Toggle fullscreen',
          ]},
          { title: 'Camera Controls', items: [
            'Lean left — Move left lane',
            'Lean right — Move right lane',
            'Jump — Jump over hurdles',
            'Squat — Slide under gates',
            'Stand neutral — Center lane',
          ]},
          { title: 'Touch Controls', items: [
            'Swipe left — Move left',
            'Swipe right — Move right',
            'Swipe up — Jump',
            'Swipe down — Slide',
          ]},
          { title: 'Scoring', items: [
            'Coins: +10 pts',
            'Avoid obstacle: +25 pts',
            'Perfect jump: +40 pts',
            'Golden Orchid: +100 pts',
            '5+ combo: 1.5x multiplier',
            '10+ combo: 2x multiplier',
            '20+ combo: 3x multiplier',
          ]},
        ].map((section) => (
          <div key={section.title} style={{ marginBottom: 20 }}>
            <h3 style={{
              fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700,
              color: 'var(--gold)', letterSpacing: '0.1em', marginBottom: 8,
            }}>
              {section.title}
            </h3>
            {section.items.map((item) => (
              <div key={item} style={{
                fontSize: 13, color: 'rgba(255,255,255,0.7)', padding: '3px 0',
                fontFamily: 'var(--font-body)', lineHeight: 1.5,
              }}>
                {item}
              </div>
            ))}
          </div>
        ))}
      </div>

      <button onClick={() => setScreen('menu')} style={{
        padding: '10px 24px', borderRadius: 10, fontSize: 14, fontWeight: 700,
        fontFamily: 'var(--font-display)',
        background: 'rgba(255,255,255,0.1)', color: '#fff',
        border: '1px solid rgba(255,255,255,0.2)', marginTop: 16,
      }}>
        BACK
      </button>
    </div>
  );
}
