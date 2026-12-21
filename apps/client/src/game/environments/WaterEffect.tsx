import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../stores/gameStore';

const WATER_LENGTH = 400;

const waterColors = [
  // Marina Bay - bright turquoise/teal
  { base: [0.1, 0.55, 0.6], highlight: [0.3, 0.8, 0.75], emissive: '#10806a', emissiveIntensity: 0.4 },
  // Gardens - purple-tinted water
  { base: [0.12, 0.2, 0.45], highlight: [0.25, 0.3, 0.6], emissive: '#1a2060', emissiveIntensity: 0.3 },
  // Singapore Zoo - warm green/brown river
  { base: [0.08, 0.35, 0.3], highlight: [0.2, 0.55, 0.4], emissive: '#105a40', emissiveIntensity: 0.35 },
  // OCBC Arena - no visible water (indoor), subtle floor reflection
  { base: [0.15, 0.12, 0.08], highlight: [0.3, 0.25, 0.15], emissive: '#302010', emissiveIntensity: 0.15 },
  // Sentosa - warm dark reflective
  { base: [0.06, 0.12, 0.3], highlight: [0.15, 0.25, 0.45], emissive: '#0a1a40', emissiveIntensity: 0.25 },
];

function WaterPlane() {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(200, WATER_LENGTH, 80, 80);
    const colors = new Float32Array(g.attributes.position.count * 3);
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return g;
  }, []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const dist = useGameStore.getState().distance;
    const level = useGameStore.getState().currentLevel;
    meshRef.current.position.z = -dist + 50;

    const positions = meshRef.current.geometry.attributes.position;
    const colors = meshRef.current.geometry.attributes.color;
    const t = clock.elapsedTime;

    const wc = waterColors[level] || waterColors[0];

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);

      const wave1 = Math.sin(x * 0.06 + t * 0.5) * 0.18;
      const wave2 = Math.cos(y * 0.04 + t * 0.35) * 0.12;
      const wave3 = Math.sin((x * 0.8 + y * 0.5) * 0.08 + t * 0.7) * 0.06;
      positions.setZ(i, wave1 + wave2 + wave3);

      const sparkle = Math.max(0, Math.sin(x * 0.3 + y * 0.2 + t * 2)) * 0.4;
      const sunGlint = Math.max(0, Math.sin(x * 1.2 + y * 0.8 + t * 3.5)) * 0.15;
      colors.setXYZ(i,
        wc.base[0] + (wc.highlight[0] - wc.base[0]) * sparkle + sunGlint,
        wc.base[1] + (wc.highlight[1] - wc.base[1]) * sparkle + sunGlint,
        wc.base[2] + (wc.highlight[2] - wc.base[2]) * sparkle + sunGlint * 0.5,
      );
    }
    positions.needsUpdate = true;
    colors.needsUpdate = true;
    meshRef.current.geometry.computeVertexNormals();

    if (matRef.current) {
      const targetEmissive = new THREE.Color(wc.emissive);
      matRef.current.emissive.lerp(targetEmissive, 0.03);
      matRef.current.emissiveIntensity += (wc.emissiveIntensity - matRef.current.emissiveIntensity) * 0.03;
    }
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]} geometry={geo}>
      <meshStandardMaterial
        ref={matRef}
        vertexColors
        metalness={0.5}
        roughness={0.35}
        transparent
        opacity={0.88}
        emissive="#10806a"
        emissiveIntensity={0.4}
      />
    </mesh>
  );
}

export function WaterEffect() {
  return <WaterPlane />;
}
