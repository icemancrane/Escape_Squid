import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../stores/gameStore';
import { GAME_CONFIG } from '@escapesquid/shared';

const targetPos = new THREE.Vector3();
const currentPos = new THREE.Vector3();
const lookTarget = new THREE.Vector3();

export function ChaseCamera() {
  const { camera } = useThree();
  const smoothing = GAME_CONFIG.camera.smoothing;

  useFrame(() => {
    const { lane, distance, speed, isRacing, playerY } = useGameStore.getState();
    const laneX = GAME_CONFIG.lanes.positions[lane] || 0;

    targetPos.set(
      laneX * 0.4,
      3.2 + playerY * 0.2,
      -distance + 6.5
    );

    currentPos.copy(camera.position);
    currentPos.lerp(targetPos, smoothing);
    camera.position.copy(currentPos);

    lookTarget.set(
      laneX * 0.5,
      1.2 + playerY * 0.3,
      -distance - 10.0
    );
    camera.lookAt(lookTarget);

    const fovTarget = GAME_CONFIG.camera.fov + (speed > 8 ? GAME_CONFIG.camera.sprintFovBoost : 0);
    (camera as THREE.PerspectiveCamera).fov += (fovTarget - (camera as THREE.PerspectiveCamera).fov) * 0.05;
    (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  });

  return null;
}
