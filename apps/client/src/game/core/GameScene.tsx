import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../stores/gameStore';
import { PlayerCharacter } from '../player/PlayerCharacter';
import { ChaseCamera } from '../camera/ChaseCamera';
import { RunningTrack } from '../environments/RunningTrack';
import { ObstacleManager } from '../obstacles/ObstacleManager';
import { CoinManager } from '../collectibles/CoinManager';
import { EnvironmentLighting } from '../environments/EnvironmentLighting';
import { SkyDome } from '../environments/SkyDome';
import { SingaporeSkyline } from '../environments/SingaporeSkyline';
import { WaterEffect } from '../environments/WaterEffect';
import { ParticleEffects, SpeedLines, Fireworks } from '../environments/ParticleEffects';

const fogColors = ['#b08050', '#6a3060', '#5a7040', '#4a4060', '#0a1a30'];
const fogDensities: [number, number][] = [
  [60, 200], [50, 180], [40, 150], [50, 160], [40, 160],
];

function AdaptiveFog() {
  const { scene } = useThree();

  useFrame(() => {
    const level = useGameStore.getState().currentLevel;
    const targetColor = new THREE.Color(fogColors[level] || fogColors[0]);
    const fogDensity = fogDensities[level] || fogDensities[0];

    if (!scene.fog) {
      scene.fog = new THREE.Fog(targetColor, fogDensity[0], fogDensity[1]);
    } else {
      const fog = scene.fog as THREE.Fog;
      fog.color.lerp(targetColor, 0.02);
      fog.near += (fogDensity[0] - fog.near) * 0.02;
      fog.far += (fogDensity[1] - fog.far) * 0.02;
    }
  });

  return null;
}

export function GameScene() {
  const clockRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    clockRef.current += dt;
    useGameStore.getState().updateTime(dt);
  });

  return (
    <>
      <EnvironmentLighting />
      <ChaseCamera />
      <SkyDome />
      <SingaporeSkyline />
      <WaterEffect />
      <RunningTrack />
      <PlayerCharacter />
      <ObstacleManager />
      <CoinManager />
      <ParticleEffects />
      <SpeedLines />
      <Fireworks />
      <AdaptiveFog />
    </>
  );
}
