import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../stores/gameStore';

const levelColors = {
  // Marina Bay - bright golden sunset daylight
  0: {
    ambient: '#c0a080', ambientIntensity: 0.9,
    sun: '#ffd090', sunIntensity: 3.0, sunPos: [20, 30, 10] as [number, number, number],
    fill: '#40d0c0', fillIntensity: 1.5,
    rim: '#ffa060', rimIntensity: 1.2,
    hemiSky: '#a0c0ff', hemiGround: '#604830', hemiIntensity: 0.7,
  },
  // Gardens by the Bay - purple/pink twilight
  1: {
    ambient: '#8060b0', ambientIntensity: 0.65,
    sun: '#ff6080', sunIntensity: 2.0, sunPos: [12, 18, 8] as [number, number, number],
    fill: '#d070ff', fillIntensity: 2.0,
    rim: '#ff5090', rimIntensity: 1.4,
    hemiSky: '#6040a0', hemiGround: '#2a2040', hemiIntensity: 0.5,
  },
  // Singapore Zoo - warm jungle sunset
  2: {
    ambient: '#a09060', ambientIntensity: 0.8,
    sun: '#ffb060', sunIntensity: 2.5, sunPos: [15, 20, 10] as [number, number, number],
    fill: '#60c040', fillIntensity: 1.8,
    rim: '#ffa040', rimIntensity: 1.0,
    hemiSky: '#80a060', hemiGround: '#3a4020', hemiIntensity: 0.6,
  },
  // OCBC Arena - indoor stadium bright lights
  3: {
    ambient: '#c0c0d0', ambientIntensity: 1.0,
    sun: '#f0f0ff', sunIntensity: 2.8, sunPos: [0, 30, 0] as [number, number, number],
    fill: '#00e0d0', fillIntensity: 2.0,
    rim: '#c080ff', rimIntensity: 1.5,
    hemiSky: '#a0a0c0', hemiGround: '#604020', hemiIntensity: 0.7,
  },
  // Sentosa - warm tropical night with colorful accents
  4: {
    ambient: '#304070', ambientIntensity: 0.4,
    sun: '#6080c0', sunIntensity: 1.2, sunPos: [-5, 20, 10] as [number, number, number],
    fill: '#ff4080', fillIntensity: 2.2,
    rim: '#00ffa0', rimIntensity: 1.5,
    hemiSky: '#202050', hemiGround: '#101030', hemiIntensity: 0.35,
  },
};

export function EnvironmentLighting() {
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const fillRef = useRef<THREE.PointLight>(null);
  const rimRef = useRef<THREE.PointLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);

  const targetAmbient = useRef(new THREE.Color());
  const targetSun = useRef(new THREE.Color());
  const targetFill = useRef(new THREE.Color());
  const targetRim = useRef(new THREE.Color());

  useFrame(() => {
    const level = useGameStore.getState().currentLevel;
    const dist = useGameStore.getState().distance;
    const config = levelColors[level as keyof typeof levelColors] || levelColors[0];

    targetAmbient.current.set(config.ambient);
    targetSun.current.set(config.sun);
    targetFill.current.set(config.fill);
    targetRim.current.set(config.rim);

    if (ambientRef.current) {
      ambientRef.current.color.lerp(targetAmbient.current, 0.03);
      ambientRef.current.intensity += (config.ambientIntensity - ambientRef.current.intensity) * 0.03;
    }
    if (sunRef.current) {
      sunRef.current.color.lerp(targetSun.current, 0.03);
      sunRef.current.intensity += (config.sunIntensity - sunRef.current.intensity) * 0.03;
      sunRef.current.position.set(
        config.sunPos[0],
        config.sunPos[1],
        -dist + config.sunPos[2]
      );
      sunRef.current.target.position.set(0, 0, -dist - 10);
      sunRef.current.target.updateMatrixWorld();
    }
    if (fillRef.current) {
      fillRef.current.color.lerp(targetFill.current, 0.03);
      fillRef.current.intensity += (config.fillIntensity - fillRef.current.intensity) * 0.03;
      fillRef.current.position.set(-12, 6, -dist - 15);
    }
    if (rimRef.current) {
      rimRef.current.color.lerp(targetRim.current, 0.03);
      rimRef.current.intensity += (config.rimIntensity - rimRef.current.intensity) * 0.03;
      rimRef.current.position.set(8, 4, -dist - 25);
    }
    if (hemiRef.current) {
      const skyC = new THREE.Color(config.hemiSky);
      const gndC = new THREE.Color(config.hemiGround);
      hemiRef.current.color.lerp(skyC, 0.03);
      hemiRef.current.groundColor.lerp(gndC, 0.03);
      hemiRef.current.intensity += (config.hemiIntensity - hemiRef.current.intensity) * 0.03;
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.9} color="#c0a080" />
      <directionalLight
        ref={sunRef}
        position={[20, 30, 10]}
        intensity={3.0}
        color="#ffd090"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={100}
        shadow-camera-left={-25}
        shadow-camera-right={25}
        shadow-camera-top={25}
        shadow-camera-bottom={-25}
        shadow-bias={-0.001}
      >
        <object3D />
      </directionalLight>
      <pointLight ref={fillRef} position={[-12, 6, -15]} intensity={1.5} color="#40d0c0" distance={60} />
      <pointLight ref={rimRef} position={[8, 4, -25]} intensity={1.2} color="#ffa060" distance={50} />
      <hemisphereLight ref={hemiRef} args={['#a0c0ff', '#604830', 0.7]} />
    </>
  );
}
