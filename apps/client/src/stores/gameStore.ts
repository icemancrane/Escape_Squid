import { create } from 'zustand';
import { GAME_CONFIG } from '@escapesquid/shared';
import type { RaceResults, LeaderboardEntry } from '@escapesquid/shared';

export type Screen = 'menu' | 'how-to-play' | 'calibration' | 'game' | 'results' | 'multiplayer-lobby' | 'leaderboard' | 'settings';
export type InputMode = 'keyboard' | 'camera' | 'touch';
export type CharacterType = 'female' | 'male';

interface ScorePopup {
  id: number;
  text: string;
  x: number;
  y: number;
}

interface GameState {
  screen: Screen;
  inputMode: InputMode;
  character: CharacterType;
  playerName: string;

  // Race state
  isRacing: boolean;
  isPaused: boolean;
  timeRemaining: number;
  currentLevel: number;
  currentLevelName: string;
  speed: number;
  distance: number;

  // Player state
  lane: number;
  targetLane: number;
  isJumping: boolean;
  isSliding: boolean;
  jumpProgress: number;
  playerY: number;
  isInvincible: boolean;

  // Scoring
  score: number;
  combo: number;
  bestCombo: number;
  coins: number;
  obstaclesAvoided: number;
  comboMultiplier: number;
  scorePopups: ScorePopup[];

  // Audio
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  isMuted: boolean;

  // Multiplayer
  isMultiplayer: boolean;
  roomCode: string;
  opponentName: string;
  opponentScore: number;
  opponentLane: number;
  opponentIsJumping: boolean;
  opponentIsSliding: boolean;

  // Results
  raceResults: RaceResults | null;
  personalBest: number;

  // Leaderboard
  leaderboard: LeaderboardEntry[];

  // Settings
  cameraEnabled: boolean;
  reducedMotion: boolean;
  graphicsQuality: 'low' | 'medium' | 'high';
  showWebcamPreview: boolean;
  fullscreen: boolean;

  // Actions
  setScreen: (screen: Screen) => void;
  setInputMode: (mode: InputMode) => void;
  setCharacter: (c: CharacterType) => void;
  setPlayerName: (name: string) => void;
  startRace: () => void;
  endRace: () => void;
  updateTime: (dt: number) => void;
  setLane: (lane: number) => void;
  jump: () => void;
  slide: () => void;
  addScore: (type: string, points: number) => void;
  collision: () => void;
  setMuted: (m: boolean) => void;
  setVolume: (type: 'master' | 'music' | 'sfx', v: number) => void;
  setRaceResults: (r: RaceResults | null) => void;
  setLeaderboard: (l: LeaderboardEntry[]) => void;
  toggleFullscreen: () => void;
  setGraphicsQuality: (q: 'low' | 'medium' | 'high') => void;
  setShowWebcamPreview: (show: boolean) => void;
  setReducedMotion: (r: boolean) => void;
  setCameraEnabled: (enabled: boolean) => void;
  setMultiplayer: (mp: boolean) => void;
  setRoomCode: (code: string) => void;
  updateOpponent: (data: Partial<{name: string; score: number; lane: number; isJumping: boolean; isSliding: boolean}>) => void;
  setPaused: (p: boolean) => void;
  reset: () => void;
}

let popupIdCounter = 0;

export const useGameStore = create<GameState>((set, get) => ({
  screen: 'menu',
  inputMode: 'keyboard',
  character: 'female',
  playerName: '',

  isRacing: false,
  isPaused: false,
  timeRemaining: 60,
  currentLevel: 0,
  currentLevelName: 'Marina Bay',
  speed: GAME_CONFIG.player.baseSpeed,
  distance: 0,

  lane: 1,
  targetLane: 1,
  isJumping: false,
  isSliding: false,
  jumpProgress: 0,
  playerY: 0,
  isInvincible: false,

  score: 0,
  combo: 0,
  bestCombo: 0,
  coins: 0,
  obstaclesAvoided: 0,
  comboMultiplier: 1,
  scorePopups: [],

  masterVolume: 0.7,
  musicVolume: 0.5,
  sfxVolume: 0.7,
  isMuted: false,

  isMultiplayer: false,
  roomCode: '',
  opponentName: '',
  opponentScore: 0,
  opponentLane: 1,
  opponentIsJumping: false,
  opponentIsSliding: false,

  raceResults: null,
  personalBest: parseInt(localStorage.getItem('escapesquid_pb') || '0', 10),

  leaderboard: [],

  cameraEnabled: false,
  reducedMotion: false,
  graphicsQuality: 'high',
  showWebcamPreview: true,
  fullscreen: false,

  setScreen: (screen) => set({ screen }),
  setInputMode: (inputMode) => set({ inputMode }),
  setCharacter: (character) => set({ character }),
  setPlayerName: (playerName) => set({ playerName }),

  startRace: () => set({
    isRacing: true,
    isPaused: false,
    timeRemaining: 60,
    currentLevel: 0,
    currentLevelName: 'Marina Bay',
    speed: GAME_CONFIG.levels[0].speed,
    distance: 0,
    lane: 1,
    targetLane: 1,
    isJumping: false,
    isSliding: false,
    jumpProgress: 0,
    playerY: 0,
    isInvincible: false,
    score: 0,
    combo: 0,
    bestCombo: 0,
    coins: 0,
    obstaclesAvoided: 0,
    comboMultiplier: 1,
    scorePopups: [],
    raceResults: null,
    screen: 'game',
  }),

  endRace: () => {
    const state = get();
    if (state.score > state.personalBest) {
      localStorage.setItem('escapesquid_pb', String(state.score));
    }
    set({
      isRacing: false,
      personalBest: Math.max(state.score, state.personalBest),
    });
  },

  updateTime: (dt) => {
    const state = get();
    if (!state.isRacing || state.isPaused) return;

    const newTime = Math.max(0, state.timeRemaining - dt);
    const elapsed = 60 - newTime;

    let levelIdx = 0;
    for (let i = GAME_CONFIG.levels.length - 1; i >= 0; i--) {
      if (elapsed >= GAME_CONFIG.levels[i].startTime) {
        levelIdx = i;
        break;
      }
    }

    const level = GAME_CONFIG.levels[levelIdx];

    set({
      timeRemaining: newTime,
      currentLevel: levelIdx,
      currentLevelName: level.name,
      speed: level.speed,
      distance: state.distance + state.speed * dt,
    });

    if (newTime <= 0) {
      state.endRace();
      set({ screen: 'results' });
    }
  },

  setLane: (lane) => {
    const clamped = Math.max(0, Math.min(2, lane));
    set({ lane: clamped, targetLane: clamped });
  },

  jump: () => {
    const state = get();
    if (state.isJumping || state.isSliding) return;
    set({ isJumping: true, jumpProgress: 0 });
    setTimeout(() => set({ isJumping: false, jumpProgress: 0, playerY: 0 }), GAME_CONFIG.player.jumpDuration * 1000);
  },

  slide: () => {
    const state = get();
    if (state.isJumping || state.isSliding) return;
    set({ isSliding: true });
    setTimeout(() => set({ isSliding: false }), GAME_CONFIG.player.slideDuration * 1000);
  },

  addScore: (type, points) => {
    const state = get();
    const newCombo = state.combo + 1;
    let multiplier = 1;
    if (newCombo >= 20) multiplier = 3;
    else if (newCombo >= 10) multiplier = 2;
    else if (newCombo >= 5) multiplier = 1.5;

    const finalPoints = Math.round(points * multiplier);
    const id = ++popupIdCounter;
    let text = `+${finalPoints}`;
    if (type === 'perfect-jump') text = `PERFECT! +${finalPoints}`;
    if (type === 'golden-orchid') text = `ORCHID! +${finalPoints}`;
    if (multiplier > 1) text += ` ${multiplier}x`;

    const popup: ScorePopup = { id, text, x: 0.5, y: 0.4 };

    set({
      score: state.score + finalPoints,
      combo: newCombo,
      bestCombo: Math.max(state.bestCombo, newCombo),
      comboMultiplier: multiplier,
      coins: type === 'coin' ? state.coins + 1 : state.coins,
      obstaclesAvoided: (type === 'obstacle-avoid' || type === 'perfect-jump') ? state.obstaclesAvoided + 1 : state.obstaclesAvoided,
      scorePopups: [...state.scorePopups.slice(-4), popup],
    });

    setTimeout(() => {
      set((s) => ({ scorePopups: s.scorePopups.filter((p) => p.id !== id) }));
    }, 1200);
  },

  collision: () => {
    const state = get();
    if (state.isInvincible) return;

    set({
      combo: 0,
      comboMultiplier: 1,
      score: Math.max(0, state.score - 50),
      isInvincible: true,
    });

    setTimeout(() => set({ isInvincible: false }), GAME_CONFIG.player.invincibilityDuration * 1000);
  },

  setMuted: (isMuted) => set({ isMuted }),
  setVolume: (type, v) => {
    if (type === 'master') set({ masterVolume: v });
    else if (type === 'music') set({ musicVolume: v });
    else set({ sfxVolume: v });
  },

  setRaceResults: (raceResults) => set({ raceResults }),
  setLeaderboard: (leaderboard) => set({ leaderboard }),

  toggleFullscreen: () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
      set({ fullscreen: false });
    } else {
      document.documentElement.requestFullscreen();
      set({ fullscreen: true });
    }
  },

  setGraphicsQuality: (graphicsQuality) => set({ graphicsQuality }),
  setShowWebcamPreview: (showWebcamPreview) => set({ showWebcamPreview }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setCameraEnabled: (cameraEnabled) => set({ cameraEnabled }),
  setMultiplayer: (isMultiplayer) => set({ isMultiplayer }),
  setRoomCode: (roomCode) => set({ roomCode }),
  updateOpponent: (data) => set((s) => ({
    opponentName: data.name ?? s.opponentName,
    opponentScore: data.score ?? s.opponentScore,
    opponentLane: data.lane ?? s.opponentLane,
    opponentIsJumping: data.isJumping ?? s.opponentIsJumping,
    opponentIsSliding: data.isSliding ?? s.opponentIsSliding,
  })),
  setPaused: (isPaused) => set({ isPaused }),

  reset: () => set({
    isRacing: false,
    isPaused: false,
    timeRemaining: 60,
    currentLevel: 0,
    currentLevelName: 'Marina Bay',
    speed: GAME_CONFIG.player.baseSpeed,
    distance: 0,
    lane: 1,
    targetLane: 1,
    isJumping: false,
    isSliding: false,
    jumpProgress: 0,
    playerY: 0,
    isInvincible: false,
    score: 0,
    combo: 0,
    bestCombo: 0,
    coins: 0,
    obstaclesAvoided: 0,
    comboMultiplier: 1,
    scorePopups: [],
    raceResults: null,
    screen: 'menu',
    isMultiplayer: false,
  }),
}));

