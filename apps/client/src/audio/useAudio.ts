import { useEffect, useRef } from 'react';
import { useGameStore } from '../stores/gameStore';

class AudioManager {
  private ctx: AudioContext | null = null;
  private initialized = false;

  init() {
    if (this.initialized) return;
    this.ctx = new AudioContext();
    this.initialized = true;
  }

  private getCtx(): AudioContext {
    if (!this.ctx) this.init();
    return this.ctx!;
  }

  playTone(frequency: number, duration: number, type: OscillatorType = 'sine', volume = 0.1) {
    const { isMuted, masterVolume, sfxVolume } = useGameStore.getState();
    if (isMuted) return;

    try {
      const ctx = this.getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = frequency;
      gain.gain.value = volume * masterVolume * sfxVolume;
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {}
  }

  playCoin() {
    this.playTone(880, 0.1, 'sine', 0.08);
    setTimeout(() => this.playTone(1100, 0.1, 'sine', 0.06), 50);
  }

  playJump() {
    const ctx = this.getCtx();
    const { isMuted, masterVolume, sfxVolume } = useGameStore.getState();
    if (isMuted) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.15);
      gain.gain.value = 0.08 * masterVolume * sfxVolume;
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } catch {}
  }

  playCollision() {
    this.playTone(150, 0.3, 'sawtooth', 0.1);
    this.playTone(100, 0.4, 'square', 0.05);
  }

  playCombo() {
    this.playTone(660, 0.08, 'sine', 0.07);
    setTimeout(() => this.playTone(880, 0.08, 'sine', 0.07), 60);
    setTimeout(() => this.playTone(1100, 0.1, 'sine', 0.06), 120);
  }

  playCountdown() {
    this.playTone(440, 0.2, 'sine', 0.12);
  }

  playStart() {
    this.playTone(660, 0.15, 'sine', 0.12);
    setTimeout(() => this.playTone(880, 0.2, 'sine', 0.12), 100);
  }

  playOrchid() {
    [660, 880, 1100, 1320].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.15, 'sine', 0.08), i * 80);
    });
  }

  playFinish() {
    [523, 659, 784, 1047].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.3, 'sine', 0.1), i * 150);
    });
  }

  playClick() {
    this.playTone(600, 0.05, 'sine', 0.05);
  }

  playLaneSwitch() {
    this.playTone(400, 0.06, 'sine', 0.04);
  }

  playSlide() {
    const ctx = this.getCtx();
    const { isMuted, masterVolume, sfxVolume } = useGameStore.getState();
    if (isMuted) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(500, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.2);
      gain.gain.value = 0.06 * masterVolume * sfxVolume;
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch {}
  }
}

export const audioManager = new AudioManager();

export function useAudio() {
  const prevScore = useRef(0);
  const prevCombo = useRef(0);
  const prevLane = useRef(1);
  const prevIsJumping = useRef(false);
  const prevIsSliding = useRef(false);

  useEffect(() => {
    const initAudio = () => {
      audioManager.init();
      window.removeEventListener('click', initAudio);
      window.removeEventListener('keydown', initAudio);
      window.removeEventListener('touchstart', initAudio);
    };
    window.addEventListener('click', initAudio);
    window.addEventListener('keydown', initAudio);
    window.addEventListener('touchstart', initAudio);
    return () => {
      window.removeEventListener('click', initAudio);
      window.removeEventListener('keydown', initAudio);
      window.removeEventListener('touchstart', initAudio);
    };
  }, []);

  useEffect(() => {
    const unsub = useGameStore.subscribe((state) => {
      if (state.score > prevScore.current && state.combo > 0) {
        audioManager.playCoin();
      }
      if (state.score < prevScore.current) {
        audioManager.playCollision();
      }
      if (state.combo > prevCombo.current && state.combo === 5) {
        audioManager.playCombo();
      }
      if (state.combo > prevCombo.current && state.combo === 10) {
        audioManager.playCombo();
      }
      if (state.lane !== prevLane.current) {
        audioManager.playLaneSwitch();
      }
      if (state.isJumping && !prevIsJumping.current) {
        audioManager.playJump();
      }
      if (state.isSliding && !prevIsSliding.current) {
        audioManager.playSlide();
      }

      prevScore.current = state.score;
      prevCombo.current = state.combo;
      prevLane.current = state.lane;
      prevIsJumping.current = state.isJumping;
      prevIsSliding.current = state.isSliding;
    });
    return unsub;
  }, []);
}
