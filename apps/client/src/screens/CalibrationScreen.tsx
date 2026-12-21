import { useEffect, useRef, useState, useCallback } from 'react';
import { useGameStore } from '../stores/gameStore';
import { MotionTracker } from '../motion/MotionTracker';

type CalibrationStep = 'requesting' | 'positioning' | 'calibrating' | 'testing' | 'ready';

export function CalibrationScreen() {
  const setScreen = useGameStore((s) => s.setScreen);
  const startRace = useGameStore((s) => s.startRace);
  const setCameraEnabled = useGameStore((s) => s.setCameraEnabled);
  const setInputMode = useGameStore((s) => s.setInputMode);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const trackerRef = useRef<MotionTracker | null>(null);
  const [step, setStep] = useState<CalibrationStep>('requesting');
  const [error, setError] = useState<string>('');
  const [countdown, setCountdown] = useState(3);
  const [testResults, setTestResults] = useState({ lean: false, jump: false, squat: false });

  useEffect(() => {
    requestCamera();
    return () => {
      if (trackerRef.current) trackerRef.current.stop();
    };
  }, []);

  const requestCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setStep('positioning');

      trackerRef.current = new MotionTracker(videoRef.current!, (action) => {
        if (step === 'testing') {
          if (action === 'lean-left' || action === 'lean-right') {
            setTestResults((prev) => ({ ...prev, lean: true }));
          } else if (action === 'jump') {
            setTestResults((prev) => ({ ...prev, jump: true }));
          } else if (action === 'squat') {
            setTestResults((prev) => ({ ...prev, squat: true }));
          }
        }
      });
    } catch (err) {
      setError('Camera permission denied. You can still play with keyboard controls.');
    }
  };

  const startCalibration = useCallback(() => {
    setStep('calibrating');
    if (trackerRef.current) {
      trackerRef.current.calibrate();
    }
    setTimeout(() => setStep('testing'), 2000);
  }, []);

  const startGame = useCallback(() => {
    setStep('ready');
    let count = 3;
    setCountdown(count);
    const interval = setInterval(() => {
      count--;
      setCountdown(count);
      if (count <= 0) {
        clearInterval(interval);
        setCameraEnabled(true);
        startRace();
      }
    }, 1000);
  }, [setCameraEnabled, startRace]);

  const fallbackToKeyboard = useCallback(() => {
    setInputMode('keyboard');
    startRace();
  }, [setInputMode, startRace]);

  return (
    <div style={{
      width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', padding: 16,
      background: '#071A35',
    }}>
      <h2 style={{
        fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 900,
        color: 'var(--turquoise)', marginBottom: 16, letterSpacing: '0.08em',
      }}>
        CAMERA CALIBRATION
      </h2>

      {/* Video preview */}
      <div style={{
        width: 'min(400px, 85vw)', aspectRatio: '4/3',
        background: '#000', borderRadius: 12, overflow: 'hidden',
        border: '2px solid rgba(0,229,212,0.3)', position: 'relative', marginBottom: 16,
      }}>
        <video
          ref={videoRef}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
          autoPlay
          playsInline
          muted
        />
        <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />

        {/* Silhouette guide */}
        {step === 'positioning' && (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
            pointerEvents: 'none',
          }}>
            <div style={{
              width: '40%', height: '80%', border: '2px dashed rgba(0,229,212,0.4)',
              borderRadius: 12,
            }} />
          </div>
        )}

        {step === 'ready' && (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(7,26,53,0.7)',
          }}>
            <span style={{
              fontFamily: 'var(--font-display)', fontSize: 64, fontWeight: 900,
              color: countdown > 0 ? 'var(--turquoise)' : 'var(--gold)',
            }}>
              {countdown > 0 ? countdown : 'GO!'}
            </span>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div style={{
        fontSize: 14, color: 'rgba(255,255,255,0.7)', textAlign: 'center',
        fontFamily: 'var(--font-body)', marginBottom: 16, maxWidth: 360,
      }}>
        {step === 'requesting' && 'Requesting camera access...'}
        {step === 'positioning' && 'Stand back so your full upper body is visible. Keep good lighting.'}
        {step === 'calibrating' && 'Hold still... calibrating your neutral position.'}
        {step === 'testing' && 'Test your movements: lean left/right, jump, and squat.'}
        {step === 'ready' && 'Get ready!'}
      </div>

      {/* Test indicators */}
      {step === 'testing' && (
        <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
          {[
            { label: 'Lean', done: testResults.lean },
            { label: 'Jump', done: testResults.jump },
            { label: 'Squat', done: testResults.squat },
          ].map((t) => (
            <div key={t.label} style={{
              padding: '6px 16px', borderRadius: 8, fontSize: 13, fontWeight: 700,
              background: t.done ? 'var(--turquoise)' : 'rgba(255,255,255,0.1)',
              color: t.done ? 'var(--navy)' : 'rgba(255,255,255,0.5)',
              fontFamily: 'var(--font-display)',
            }}>
              {t.label} {t.done ? '✓' : ''}
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{
          fontSize: 13, color: 'var(--coral)', marginBottom: 12,
          fontFamily: 'var(--font-body)', textAlign: 'center',
        }}>
          {error}
        </div>
      )}

      {/* Buttons */}
      <div style={{ display: 'flex', gap: 10 }}>
        {step === 'positioning' && (
          <button onClick={startCalibration} style={{
            padding: '10px 24px', borderRadius: 10, fontSize: 14, fontWeight: 700,
            fontFamily: 'var(--font-display)',
            background: 'var(--turquoise)', color: 'var(--navy)',
          }}>
            CALIBRATE
          </button>
        )}
        {step === 'testing' && (
          <button onClick={startGame} style={{
            padding: '10px 24px', borderRadius: 10, fontSize: 14, fontWeight: 700,
            fontFamily: 'var(--font-display)',
            background: 'var(--turquoise)', color: 'var(--navy)',
          }}>
            START RACE
          </button>
        )}
        <button onClick={fallbackToKeyboard} style={{
          padding: '10px 24px', borderRadius: 10, fontSize: 14, fontWeight: 600,
          fontFamily: 'var(--font-display)',
          background: 'rgba(255,255,255,0.1)', color: '#fff',
          border: '1px solid rgba(255,255,255,0.2)',
        }}>
          USE KEYBOARD
        </button>
        <button onClick={() => setScreen('menu')} style={{
          padding: '10px 16px', borderRadius: 10, fontSize: 14, fontWeight: 600,
          fontFamily: 'var(--font-display)',
          background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.5)',
        }}>
          BACK
        </button>
      </div>
    </div>
  );
}
