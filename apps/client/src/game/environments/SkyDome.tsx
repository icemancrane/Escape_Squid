import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../stores/gameStore';

const levelSkyColors = [
  // Marina Bay - golden sunset with blue sky
  { top: '#1a4080', mid: '#4a80c0', low: '#e0a060', horizon: '#ff8040', starOpacity: 0.15 },
  // Gardens - purple/pink twilight
  { top: '#1a1050', mid: '#5a2080', low: '#c04080', horizon: '#ff6080', starOpacity: 0.5 },
  // Singapore Zoo - warm golden sunset through jungle canopy
  { top: '#2a5a30', mid: '#6a9050', low: '#d0a040', horizon: '#ff9030', starOpacity: 0.1 },
  // OCBC Arena - indoor (purple twilight through windows)
  { top: '#1a1030', mid: '#302050', low: '#5a4070', horizon: '#8060a0', starOpacity: 0.3 },
  // Sentosa - warm tropical night
  { top: '#050818', mid: '#0a1a40', low: '#1a2a5a', horizon: '#402050', starOpacity: 0.9 },
];

export function SkyDome() {
  const meshRef = useRef<THREE.Mesh>(null);
  const starsRef = useRef<THREE.Points>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const currentStarOpacity = useRef(0.15);

  const skyGeo = useMemo(() => {
    const geo = new THREE.SphereGeometry(180, 48, 32);
    const colors = new Float32Array(geo.attributes.position.count * 3);
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);

  const starGeo = useMemo(() => {
    const count = 600;
    const positions = new Float32Array(count * 3);
    const baseSizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 0.65 + 0.35);
      const r = 170;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      baseSizes[i] = 0.4 + Math.random() * 1.8;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(baseSizes, 1));
    return geo;
  }, []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const level = useGameStore.getState().currentLevel;
    const dist = useGameStore.getState().distance;
    const sky = levelSkyColors[level] || levelSkyColors[0];

    meshRef.current.position.z = -dist;

    const positions = meshRef.current.geometry.attributes.position;
    const colors = meshRef.current.geometry.attributes.color;

    const topCol = new THREE.Color(sky.top);
    const midCol = new THREE.Color(sky.mid);
    const lowCol = new THREE.Color(sky.low);
    const horizonCol = new THREE.Color(sky.horizon);

    for (let i = 0; i < positions.count; i++) {
      const y = positions.getY(i);
      const t = (y + 180) / 360;

      let col: THREE.Color;
      if (t > 0.75) {
        col = midCol.clone().lerp(topCol, (t - 0.75) / 0.25);
      } else if (t > 0.58) {
        col = lowCol.clone().lerp(midCol, (t - 0.58) / 0.17);
      } else if (t > 0.48) {
        col = horizonCol.clone().lerp(lowCol, (t - 0.48) / 0.1);
      } else {
        col = horizonCol.clone();
        col.multiplyScalar(0.7 + 0.3 * Math.max(0, t / 0.48));
      }
      colors.setXYZ(i, col.r, col.g, col.b);
    }
    colors.needsUpdate = true;

    currentStarOpacity.current += (sky.starOpacity - currentStarOpacity.current) * 0.02;

    if (starsRef.current) {
      starsRef.current.position.z = -dist;
      const mat = starsRef.current.material as THREE.PointsMaterial;
      mat.opacity = currentStarOpacity.current;

      const t = clock.elapsedTime;
      const starSizes = starsRef.current.geometry.attributes.size;
      for (let i = 0; i < starSizes.count; i++) {
        const flicker = 0.6 + 0.4 * Math.sin(t * 2 + i * 1.1);
        starSizes.array[i] = (0.4 + ((i * 137) % 100) / 100 * 1.8) * flicker;
      }
      starSizes.needsUpdate = true;
    }

    if (glowRef.current) {
      glowRef.current.position.z = -dist - 100;
      const mat = glowRef.current.material as THREE.MeshBasicMaterial;
      mat.color.lerp(horizonCol, 0.03);
      mat.opacity += ((level === 0 ? 0.25 : level === 1 ? 0.2 : 0.08) - mat.opacity) * 0.03;
    }
  });

  return (
    <>
      <mesh ref={meshRef} geometry={skyGeo}>
        <meshBasicMaterial vertexColors side={THREE.BackSide} />
      </mesh>
      <points ref={starsRef} geometry={starGeo}>
        <pointsMaterial color="#ffffff" size={1.5} sizeAttenuation transparent opacity={0.15} />
      </points>
      <mesh ref={glowRef} position={[0, 5, -100]}>
        <planeGeometry args={[400, 50]} />
        <meshBasicMaterial color="#ff8040" transparent opacity={0.25} side={THREE.DoubleSide} />
      </mesh>
    </>
  );
}
