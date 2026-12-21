import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../stores/gameStore';
import { GAME_CONFIG } from '@escapesquid/shared';

const SEGMENT_LENGTH = 40;
const VISIBLE_SEGMENTS = 8;
const TRACK_WIDTH = GAME_CONFIG.lanes.width * GAME_CONFIG.lanes.count + 2;

const levelTrackColors = [
  // Marina Bay - warm red track, blue edges
  { surface: '#d4453e', edge: '#1769FF', promenade: '#3a5a5a', edgeGlow: '#00e5d4' },
  // Gardens - purple-toned track
  { surface: '#c03a50', edge: '#6a30aa', promenade: '#2a3a4a', edgeGlow: '#c060ff' },
  // Singapore Zoo - earthy red track, wooden borders
  { surface: '#c04830', edge: '#6a4020', promenade: '#3a4a2a', edgeGlow: '#a08030' },
  // OCBC Arena - bright red track, white/blue arena edges
  { surface: '#d04040', edge: '#4060c0', promenade: '#8a7050', edgeGlow: '#00e0d0' },
  // Sentosa - night track with neon
  { surface: '#a03060', edge: '#2040a0', promenade: '#1a2a3a', edgeGlow: '#ff40a0' },
];

function TrackSegment({ index }: { index: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const surfaceRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (!groupRef.current) return;
    const dist = useGameStore.getState().distance;
    const level = useGameStore.getState().currentLevel;
    const baseZ = -index * SEGMENT_LENGTH;
    const segZ = baseZ - (dist % SEGMENT_LENGTH);
    if (segZ > SEGMENT_LENGTH) {
      groupRef.current.position.z = segZ - VISIBLE_SEGMENTS * SEGMENT_LENGTH;
    } else {
      groupRef.current.position.z = segZ;
    }

    const colors = levelTrackColors[level] || levelTrackColors[0];
    if (surfaceRef.current) {
      const mat = surfaceRef.current.material as THREE.MeshStandardMaterial;
      mat.color.lerp(new THREE.Color(colors.surface), 0.03);
    }
  });

  const decorations = useMemo(() => {
    const decs: { x: number; z: number; type: string }[] = [];
    const seed = index * 137;
    for (let i = 0; i < 12; i++) {
      const rng = Math.sin(seed + i * 73) * 10000;
      const side = (rng % 2 > 1) ? 1 : -1;
      const dist = TRACK_WIDTH / 2 + 2 + (Math.abs(rng) % 6);
      const typeVal = Math.abs(rng) % 8;
      decs.push({
        x: side * dist,
        z: -i * (SEGMENT_LENGTH / 12),
        type: typeVal < 1.5 ? 'palm' : typeVal < 2.5 ? 'lamp' :
              typeVal < 4 ? 'flower' : typeVal < 5 ? 'bench' :
              typeVal < 6.5 ? 'bush' : 'orchid',
      });
    }
    return decs;
  }, [index]);

  return (
    <group ref={groupRef}>
      <mesh ref={surfaceRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -SEGMENT_LENGTH / 2]} receiveShadow>
        <planeGeometry args={[TRACK_WIDTH, SEGMENT_LENGTH]} />
        <meshStandardMaterial color="#d4453e" roughness={0.7} metalness={0.08} />
      </mesh>

      {[-1, 0, 1].map((offset) => (
        <mesh key={offset} rotation={[-Math.PI / 2, 0, 0]}
          position={[offset * GAME_CONFIG.lanes.width, 0.025, -SEGMENT_LENGTH / 2]}>
          <planeGeometry args={[0.1, SEGMENT_LENGTH]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.6} />
        </mesh>
      ))}

      {Array.from({ length: 4 }).map((_, i) => (
        <mesh key={`dash${i}`} rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.025, -i * (SEGMENT_LENGTH / 4) - 2]}>
          <planeGeometry args={[0.08, 2]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.3} />
        </mesh>
      ))}

      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * (TRACK_WIDTH / 2 + 0.2), 0.25, -SEGMENT_LENGTH / 2]}>
            <boxGeometry args={[0.4, 0.5, SEGMENT_LENGTH]} />
            <meshStandardMaterial color="#1769FF" metalness={0.6} roughness={0.4} emissive="#1769FF" emissiveIntensity={0.08} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}
            position={[side * (TRACK_WIDTH / 2 + 0.2), 0.51, -SEGMENT_LENGTH / 2]}>
            <planeGeometry args={[0.4, SEGMENT_LENGTH]} />
            <meshStandardMaterial color="#00e5d4" emissive="#00e5d4" emissiveIntensity={0.3} transparent opacity={0.5} />
          </mesh>
        </group>
      ))}

      {[-1, 1].map((side) => (
        <mesh key={`promenade${side}`} rotation={[-Math.PI / 2, 0, 0]}
          position={[side * (TRACK_WIDTH / 2 + 5), -0.02, -SEGMENT_LENGTH / 2]} receiveShadow>
          <planeGeometry args={[10, SEGMENT_LENGTH]} />
          <meshStandardMaterial color="#3a5a5a" roughness={0.85} metalness={0.05} />
        </mesh>
      ))}

      {decorations.map((dec, i) => (
        <group key={i} position={[dec.x, 0, dec.z]}>
          {dec.type === 'palm' && <PalmTree />}
          {dec.type === 'lamp' && <StreetLamp />}
          {dec.type === 'flower' && <FlowerBed />}
          {dec.type === 'bench' && <Bench />}
          {dec.type === 'bush' && <Bush />}
          {dec.type === 'orchid' && <OrchidPlant />}
        </group>
      ))}
    </group>
  );
}

function PalmTree() {
  const leavesRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (leavesRef.current) {
      leavesRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.5) * 0.05;
    }
  });

  return (
    <group>
      <mesh position={[0, 2.5, 0]}>
        <cylinderGeometry args={[0.08, 0.16, 5, 8]} />
        <meshStandardMaterial color="#5a3a1a" roughness={0.9} />
      </mesh>
      <group ref={leavesRef} position={[0, 5, 0]}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const angle = i * Math.PI / 3;
          return (
            <mesh key={i}
              position={[Math.cos(angle) * 0.8, 0.2, Math.sin(angle) * 0.8]}
              rotation={[Math.cos(angle) * 0.6, angle, Math.sin(angle) * 0.4]}>
              <boxGeometry args={[0.08, 1.4, 0.03]} />
              <meshStandardMaterial color="#2d7a3a" roughness={0.8} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function StreetLamp() {
  return (
    <group>
      <mesh position={[0, 2.5, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 5, 6]} />
        <meshStandardMaterial color="#555" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 5.2, 0]}>
        <sphereGeometry args={[0.25, 10, 10]} />
        <meshStandardMaterial color="#ffe8b0" emissive="#ffe8b0" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0, 5, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, 0.8, 4]} />
        <meshStandardMaterial color="#555" metalness={0.8} roughness={0.3} />
      </mesh>
      <pointLight position={[0, 5, 0]} color="#ffe8b0" intensity={2} distance={15} decay={2} />
    </group>
  );
}

function FlowerBed() {
  return (
    <group>
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[1.4, 0.4, 0.8]} />
        <meshStandardMaterial color="#2a1a0a" roughness={0.95} />
      </mesh>
      {[-0.4, -0.1, 0.2, 0.5].map((x, i) => (
        <mesh key={i} position={[x, 0.55, (i % 2) * 0.15 - 0.07]}>
          <sphereGeometry args={[0.1, 8, 6]} />
          <meshStandardMaterial
            color={['#ff4080', '#ff80c0', '#ffbd26', '#ff6040'][i]}
            emissive={['#ff4080', '#ff80c0', '#ffbd26', '#ff6040'][i]}
            emissiveIntensity={0.15}
            roughness={0.7}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[1.2, 0.1, 0.6]} />
        <meshStandardMaterial color="#1a4a2a" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Bench() {
  return (
    <group>
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[1.0, 0.06, 0.35]} />
        <meshStandardMaterial color="#6a4020" roughness={0.8} metalness={0.1} />
      </mesh>
      {[-0.4, 0.4].map((x, i) => (
        <mesh key={i} position={[x, 0.17, 0]}>
          <boxGeometry args={[0.06, 0.34, 0.3]} />
          <meshStandardMaterial color="#444" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 0.55, -0.15]} rotation={[0.15, 0, 0]}>
        <boxGeometry args={[1.0, 0.35, 0.05]} />
        <meshStandardMaterial color="#6a4020" roughness={0.8} metalness={0.1} />
      </mesh>
    </group>
  );
}

function Bush() {
  return (
    <group>
      {[[-0.2, 0, 0], [0.2, 0, 0.1], [0, 0, -0.1]].map(([x, _, z], i) => (
        <mesh key={i} position={[x, 0.3 + i * 0.05, z]}>
          <sphereGeometry args={[0.3 + i * 0.05, 8, 6]} />
          <meshStandardMaterial
            color={`hsl(${120 + i * 10}, 50%, ${20 + i * 5}%)`}
            roughness={0.9}
          />
        </mesh>
      ))}
    </group>
  );
}

function OrchidPlant() {
  return (
    <group>
      {/* Stem */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.02, 0.03, 0.8, 4]} />
        <meshStandardMaterial color="#2a6a2a" roughness={0.8} />
      </mesh>
      {/* Orchid blooms - Singapore's national flower */}
      {[0.5, 0.65, 0.8].map((h, i) => {
        const colors = ['#c040a0', '#d060c0', '#e080d0'];
        return (
          <group key={i} position={[(i - 1) * 0.12, h, 0]}>
            {[0, 1, 2, 3, 4].map((p) => (
              <mesh key={p} position={[Math.cos(p * 1.26) * 0.08, 0, Math.sin(p * 1.26) * 0.08]}
                rotation={[Math.cos(p * 1.26) * 0.3, 0, Math.sin(p * 1.26) * 0.3]}>
                <sphereGeometry args={[0.05, 6, 4]} />
                <meshStandardMaterial color={colors[i]} emissive={colors[i]}
                  emissiveIntensity={0.2} roughness={0.5} />
              </mesh>
            ))}
          </group>
        );
      })}
      {/* Leaves */}
      {[-0.15, 0.15].map((x, i) => (
        <mesh key={i} position={[x, 0.2, 0]} rotation={[0, 0, x * 2]}>
          <boxGeometry args={[0.2, 0.04, 0.06]} />
          <meshStandardMaterial color="#1a5a2a" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function GroundPlane() {
  const leftRef = useRef<THREE.Mesh>(null);
  const rightRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const dist = useGameStore.getState().distance;
    if (leftRef.current) leftRef.current.position.z = -dist;
    if (rightRef.current) rightRef.current.position.z = -dist;
  });

  return (
    <>
      {[-1, 1].map((side) => (
        <mesh key={side} ref={side === -1 ? leftRef : rightRef}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[side * (TRACK_WIDTH / 2 + 7), -0.08, 0]} receiveShadow>
          <planeGeometry args={[14, 500]} />
          <meshStandardMaterial color="#2a4a4a" roughness={0.85} metalness={0.1} />
        </mesh>
      ))}
    </>
  );
}

export function RunningTrack() {
  return (
    <group>
      <GroundPlane />
      {Array.from({ length: VISIBLE_SEGMENTS }, (_, i) => (
        <TrackSegment key={i} index={i} />
      ))}
    </group>
  );
}
