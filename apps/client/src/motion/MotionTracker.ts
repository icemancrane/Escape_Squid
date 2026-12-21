import { useGameStore } from '../stores/gameStore';
import { GAME_CONFIG } from '@escapesquid/shared';

type MotionAction = 'lean-left' | 'lean-right' | 'neutral' | 'jump' | 'squat';

interface NeutralPose {
  shoulderY: number;
  hipY: number;
  shoulderCenterX: number;
  bodyHeight: number;
}

export class MotionTracker {
  private video: HTMLVideoElement;
  private callback: (action: MotionAction) => void;
  private running = false;
  private neutralPose: NeutralPose | null = null;
  private lastAction: MotionAction = 'neutral';
  private cooldownUntil = 0;
  private smoothedLean = 0;
  private smoothedHeight = 0;
  private poseLandmarker: any = null;

  constructor(video: HTMLVideoElement, callback: (action: MotionAction) => void) {
    this.video = video;
    this.callback = callback;
    this.initMediaPipe();
  }

  private async initMediaPipe() {
    try {
      const { PoseLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision');
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.8/wasm'
      );
      this.poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numPoses: 1,
      });
      this.running = true;
      this.processFrame();
    } catch (err) {
      console.warn('MediaPipe initialization failed, using fallback:', err);
      this.initFallback();
    }
  }

  private initFallback() {
    this.running = true;
    this.processFrameFallback();
  }

  private processFrame() {
    if (!this.running || !this.poseLandmarker) return;

    try {
      const result = this.poseLandmarker.detectForVideo(this.video, performance.now());
      if (result.landmarks && result.landmarks.length > 0) {
        const landmarks = result.landmarks[0];
        this.processLandmarks(landmarks);
      }
    } catch {}

    requestAnimationFrame(() => this.processFrame());
  }

  private processFrameFallback() {
    if (!this.running) return;
    requestAnimationFrame(() => this.processFrameFallback());
  }

  private processLandmarks(landmarks: any[]) {
    const leftShoulder = landmarks[11];
    const rightShoulder = landmarks[12];
    const leftHip = landmarks[23];
    const rightHip = landmarks[24];
    const leftKnee = landmarks[25];
    const rightKnee = landmarks[26];

    if (!leftShoulder || !rightShoulder || !leftHip || !rightHip) return;

    const confidence = Math.min(
      leftShoulder.visibility || 0,
      rightShoulder.visibility || 0,
      leftHip.visibility || 0,
      rightHip.visibility || 0
    );

    if (confidence < GAME_CONFIG.motion.confidenceThreshold) return;

    const shoulderCenterX = (leftShoulder.x + rightShoulder.x) / 2;
    const shoulderCenterY = (leftShoulder.y + rightShoulder.y) / 2;
    const hipCenterY = (leftHip.y + rightHip.y) / 2;
    const bodyHeight = Math.abs(hipCenterY - shoulderCenterY);

    if (!this.neutralPose) return;

    const now = Date.now();
    if (now < this.cooldownUntil) return;

    // Lean detection
    const leanOffset = shoulderCenterX - this.neutralPose.shoulderCenterX;
    this.smoothedLean += (leanOffset - this.smoothedLean) * GAME_CONFIG.motion.smoothingFactor;

    // Height detection (jump / squat)
    const heightRatio = bodyHeight / this.neutralPose.bodyHeight;
    this.smoothedHeight += (heightRatio - this.smoothedHeight) * GAME_CONFIG.motion.smoothingFactor;

    const store = useGameStore.getState();
    let action: MotionAction = 'neutral';

    if (this.smoothedLean < -GAME_CONFIG.motion.leanThreshold) {
      action = 'lean-right'; // Mirrored camera
    } else if (this.smoothedLean > GAME_CONFIG.motion.leanThreshold) {
      action = 'lean-left'; // Mirrored camera
    }

    if (this.smoothedHeight < 1 - GAME_CONFIG.motion.jumpThreshold && shoulderCenterY < this.neutralPose.shoulderY - 0.05) {
      action = 'jump';
    } else if (this.smoothedHeight > 1 + GAME_CONFIG.motion.squatThreshold) {
      action = 'squat';
    }

    if (action !== this.lastAction) {
      this.lastAction = action;
      this.cooldownUntil = now + GAME_CONFIG.motion.cooldownMs;
      this.callback(action);

      if (store.isRacing) {
        if (action === 'lean-left') store.setLane(store.lane - 1);
        else if (action === 'lean-right') store.setLane(store.lane + 1);
        else if (action === 'jump') store.jump();
        else if (action === 'squat') store.slide();
      }
    }
  }

  calibrate() {
    if (!this.poseLandmarker) {
      this.neutralPose = {
        shoulderY: 0.3,
        hipY: 0.6,
        shoulderCenterX: 0.5,
        bodyHeight: 0.3,
      };
      return;
    }

    try {
      const result = this.poseLandmarker.detectForVideo(this.video, performance.now());
      if (result.landmarks && result.landmarks.length > 0) {
        const landmarks = result.landmarks[0];
        const leftShoulder = landmarks[11];
        const rightShoulder = landmarks[12];
        const leftHip = landmarks[23];
        const rightHip = landmarks[24];

        this.neutralPose = {
          shoulderY: (leftShoulder.y + rightShoulder.y) / 2,
          hipY: (leftHip.y + rightHip.y) / 2,
          shoulderCenterX: (leftShoulder.x + rightShoulder.x) / 2,
          bodyHeight: Math.abs((leftHip.y + rightHip.y) / 2 - (leftShoulder.y + rightShoulder.y) / 2),
        };
      }
    } catch {
      this.neutralPose = {
        shoulderY: 0.3,
        hipY: 0.6,
        shoulderCenterX: 0.5,
        bodyHeight: 0.3,
      };
    }
  }

  stop() {
    this.running = false;
    if (this.poseLandmarker) {
      this.poseLandmarker.close();
    }
  }
}
