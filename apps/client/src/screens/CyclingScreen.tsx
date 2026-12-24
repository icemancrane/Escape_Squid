import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../stores/gameStore';
import { CyclingHUD } from '../components/CyclingHUD';
import { ScorePopups } from '../components/ScorePopups';
import { CountdownOverlay } from '../components/CountdownOverlay';
import { useAudio } from '../audio/useAudio';
import { GAME_CONFIG } from '@escapesquid/shared';
import { EnvironmentLighting } from '../game/environments/EnvironmentLighting';
import { SkyDome } from '../game/environments/SkyDome';
import { WaterEffect } from '../game/environments/WaterEffect';
import { SingaporeSkyline } from '../game/environments/SingaporeSkyline';
import { PalmTree, FlowerBed } from '../game/environments/RunningTrack';
import { Html } from '@react-three/drei';

function CyclingKeyboardControls() {
  useEffect(() => {
    const pressed = new Set<string>();
    const handleDown = (e: KeyboardEvent) => {
      pressed.add(e.key);
      const { isRacing, lane, setLane, cyclingBrake, setPaused, isPaused } = useGameStore.getState();
      if (!isRacing) return;
      switch (e.key) {
        case 'a': case 'A': case 'ArrowLeft':
          setLane(lane - 1); break;
        case 'd': case 'D': case 'ArrowRight':
          setLane(lane + 1); break;
        case ' ':
          e.preventDefault();
          cyclingBrake(); break;
        case 'Escape':
          setPaused(!isPaused); break;
      }
    };
    const handleUp = (e: KeyboardEvent) => { pressed.delete(e.key); };

    const interval = setInterval(() => {
      const { isRacing, isPaused, setCyclingCadence } = useGameStore.getState();
      if (!isRacing || isPaused) return;
      if (pressed.has('w') || pressed.has('W') || pressed.has('ArrowUp')) {
        setCyclingCadence(5);
      }
      if (pressed.has('s') || pressed.has('S') || pressed.has('ArrowDown')) {
        setCyclingCadence(-3);
      }
    }, 100);

    window.addEventListener('keydown', handleDown);
    window.addEventListener('keyup', handleUp);
    return () => {
      window.removeEventListener('keydown', handleDown);
      window.removeEventListener('keyup', handleUp);
      clearInterval(interval);
    };
  }, []);
  return null;
}

function Bicycle() {
  const groupRef = useRef<THREE.Group>(null);
  const frontWheelRef = useRef<THREE.Group>(null);
  const rearWheelRef = useRef<THREE.Group>(null);
  const pedalGroupRef = useRef<THREE.Group>(null);
  const riderLegsRef = useRef<THREE.Group>(null);
  const currentX = useRef(0);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const { lane, cyclingSpeed, distance, cyclingCadence } = useGameStore.getState();

    const targetX = GAME_CONFIG.lanes.positions[lane] || 0;
    const lerpSpeed = 1 - Math.pow(0.88, delta * 60);
    currentX.current += (targetX - currentX.current) * lerpSpeed;
    groupRef.current.position.set(currentX.current, 0, -distance);

    const wheelSpin = cyclingSpeed * delta * 2;
    if (frontWheelRef.current) frontWheelRef.current.rotation.x -= wheelSpin;
    if (rearWheelRef.current) rearWheelRef.current.rotation.x -= wheelSpin;

    const pedalRate = cyclingCadence * (Math.PI / 30) * delta;
    if (pedalGroupRef.current) pedalGroupRef.current.rotation.x -= pedalRate;
    if (riderLegsRef.current) {
      const phase = performance.now() * 0.001 * cyclingCadence * (Math.PI / 30);
      riderLegsRef.current.children.forEach((leg, i) => {
        const offset = i === 0 ? 0 : Math.PI;
        leg.rotation.x = Math.sin(phase + offset) * 0.6;
      });
    }
  });

  const character = useGameStore((s) => s.character);
  const jerseyColor = character === 'female' ? '#00E5D4' : '#FFBD26';

  return (
    <group ref={groupRef} scale={[1.2, 1.2, 1.2]} rotation={[0, Math.PI, 0]}>
      {/* Bicycle frame */}
      <group>
        {/* Frame tubes */}
        <mesh position={[0, 0.65, -0.15]} rotation={[0, 0, 0.3]}>
          <cylinderGeometry args={[0.025, 0.025, 0.9, 6]} />
          <meshStandardMaterial color="#333" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.55, 0.3]} rotation={[0.6, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.7, 6]} />
          <meshStandardMaterial color="#333" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.45, 0.05]}>
          <cylinderGeometry args={[0.02, 0.02, 0.6, 6]} />
          <meshStandardMaterial color="#333" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.65, 0.15]} rotation={[-0.3, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.6, 6]} />
          <meshStandardMaterial color="#333" metalness={0.9} roughness={0.2} />
        </mesh>

        {/* Seat */}
        <mesh position={[0, 0.95, -0.2]}>
          <boxGeometry args={[0.15, 0.04, 0.25]} />
          <meshStandardMaterial color="#222" roughness={0.8} />
        </mesh>
        {/* Seat post */}
        <mesh position={[0, 0.82, -0.2]}>
          <cylinderGeometry args={[0.015, 0.015, 0.25, 6]} />
          <meshStandardMaterial color="#555" metalness={0.8} roughness={0.3} />
        </mesh>

        {/* Handlebars */}
        <mesh position={[0, 0.9, 0.5]}>
          <boxGeometry args={[0.4, 0.03, 0.03]} />
          <meshStandardMaterial color="#555" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* Handlebar stem */}
        <mesh position={[0, 0.85, 0.45]} rotation={[0.3, 0, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.2, 6]} />
          <meshStandardMaterial color="#555" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* Grips */}
        {[-0.18, 0.18].map((x, i) => (
          <mesh key={i} position={[x, 0.9, 0.5]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.02, 0.02, 0.06, 6]} />
            <meshStandardMaterial color="#111" roughness={0.9} />
          </mesh>
        ))}

        {/* Rear wheel */}
        <group ref={rearWheelRef} position={[0, 0.35, -0.45]}>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.35, 0.025, 8, 24]} />
            <meshStandardMaterial color="#222" roughness={0.6} />
          </mesh>
          {Array.from({ length: 12 }).map((_, i) => (
            <mesh key={i} rotation={[i * Math.PI / 6, Math.PI / 2, 0]}>
              <cylinderGeometry args={[0.005, 0.005, 0.68, 3]} />
              <meshStandardMaterial color="#aaa" metalness={0.9} roughness={0.2} />
            </mesh>
          ))}
        </group>

        {/* Front wheel */}
        <group ref={frontWheelRef} position={[0, 0.35, 0.5]}>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.35, 0.025, 8, 24]} />
            <meshStandardMaterial color="#222" roughness={0.6} />
          </mesh>
          {Array.from({ length: 12 }).map((_, i) => (
            <mesh key={i} rotation={[i * Math.PI / 6, Math.PI / 2, 0]}>
              <cylinderGeometry args={[0.005, 0.005, 0.68, 3]} />
              <meshStandardMaterial color="#aaa" metalness={0.9} roughness={0.2} />
            </mesh>
          ))}
        </group>

        {/* Pedals / crank */}
        <group ref={pedalGroupRef} position={[0, 0.4, 0.05]}>
          <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 0.2, 6]} /><meshStandardMaterial color="#555" metalness={0.8} roughness={0.3} /></mesh>
          {[-0.12, 0.12].map((x, i) => (
            <group key={i}>
              <mesh position={[x, 0, 0]} rotation={[0, 0, (i === 0 ? 0 : Math.PI)]}>
                <cylinderGeometry args={[0.01, 0.01, 0.15, 4]} />
                <meshStandardMaterial color="#666" metalness={0.7} roughness={0.4} />
              </mesh>
              <mesh position={[x, i === 0 ? 0.08 : -0.08, 0]}>
                <boxGeometry args={[0.08, 0.01, 0.04]} />
                <meshStandardMaterial color="#222" roughness={0.8} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Chain */}
        <mesh position={[0, 0.4, -0.2]} rotation={[0.4, 0, 0]}>
          <torusGeometry args={[0.12, 0.008, 4, 16, Math.PI]} />
          <meshStandardMaterial color="#666" metalness={0.7} roughness={0.4} />
        </mesh>
      </group>

      {/* Rider */}
      <group position={[0, 0, 0]}>
        {/* Torso - leaned forward */}
        <mesh position={[0, 1.2, 0.1]} rotation={[0.3, 0, 0]} castShadow>
          <capsuleGeometry args={[0.16, 0.4, 8, 16]} />
          <meshStandardMaterial color={jerseyColor} roughness={0.5} metalness={0.25} />
        </mesh>

        {/* Head */}
        <mesh position={[0, 1.6, 0.25]} castShadow>
          <sphereGeometry args={[0.16, 12, 10]} />
          <meshStandardMaterial color="#d4a07a" roughness={0.75} />
        </mesh>
        {/* Helmet */}
        <mesh position={[0, 1.68, 0.22]}>
          <sphereGeometry args={[0.17, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
          <meshStandardMaterial color={jerseyColor} roughness={0.4} metalness={0.3} />
        </mesh>

        {/* Arms reaching to handlebars */}
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh position={[side * 0.2, 1.15, 0.3]} rotation={[0.8, 0, side * -0.2]} castShadow>
              <capsuleGeometry args={[0.04, 0.3, 4, 8]} />
              <meshStandardMaterial color={jerseyColor} roughness={0.5} />
            </mesh>
            <mesh position={[side * 0.18, 0.95, 0.48]}>
              <sphereGeometry args={[0.035, 6, 6]} />
              <meshStandardMaterial color="#d4a07a" roughness={0.75} />
            </mesh>
          </group>
        ))}

        {/* Legs */}
        <group ref={riderLegsRef} position={[0, 0.7, 0]}>
          {[0, 1].map((i) => (
            <group key={i} position={[i === 0 ? -0.1 : 0.1, 0, 0]}>
              <mesh castShadow>
                <capsuleGeometry args={[0.06, 0.35, 4, 8]} />
                <meshStandardMaterial color="#1a1a2a" roughness={0.7} />
              </mesh>
              <mesh position={[0, -0.25, 0]}>
                <boxGeometry args={[0.1, 0.06, 0.18]} />
                <meshStandardMaterial color="#f0f0f0" roughness={0.4} metalness={0.1} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}

function CyclingChaseCamera() {
  useFrame(({ camera }, delta) => {
    const { distance, lane, cyclingSpeed } = useGameStore.getState();
    const targetX = GAME_CONFIG.lanes.positions[lane] || 0;
    const speedFov = 60 + cyclingSpeed * 0.15;
    const k = 1 - Math.pow(0.95, Math.min(delta, 0.1) * 60);
    // Offset to one side for a three-quarter view so the bike's profile reads clearly.
    camera.position.x += (targetX * 0.5 + 1.6 - camera.position.x) * k;
    camera.position.y += (2.6 - camera.position.y) * k;
    camera.position.z = -distance + 5.5;
    camera.lookAt(targetX * 0.3, 1.2, -distance - 5);
    (camera as THREE.PerspectiveCamera).fov += (speedFov - (camera as THREE.PerspectiveCamera).fov) * 0.05;
    (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  });
  return null;
}

function CyclingGround() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (ref.current) ref.current.position.z = -useGameStore.getState().distance - 150;
  });
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
      <planeGeometry args={[28, 400]} />
      <meshStandardMaterial color="#5c8a4a" roughness={0.95} />
    </mesh>
  );
}

function CyclingTrack() {
  const SEGMENT_LENGTH = 40;
  const VISIBLE = 8;
  const TRACK_WIDTH = 10;

  function Segment({ index }: { index: number }) {
    const ref = useRef<THREE.Group>(null);
    useFrame(() => {
      if (!ref.current) return;
      const dist = useGameStore.getState().distance;
      const start = Math.floor(dist / SEGMENT_LENGTH) - 1;
      const slot = start + ((((index - start) % VISIBLE) + VISIBLE) % VISIBLE);
      ref.current.position.z = -slot * SEGMENT_LENGTH;
    });

    return (
      <group ref={ref}>
        {/* Road surface */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -SEGMENT_LENGTH / 2]} receiveShadow>
          <planeGeometry args={[TRACK_WIDTH, SEGMENT_LENGTH]} />
          <meshStandardMaterial color="#7a7f86" roughness={0.85} metalness={0.02} />
        </mesh>
        {/* Roadside palms and planters */}
        {[-1, 1].map((side) => (
          <group key={`deco${side}`}>
            <group position={[side * (TRACK_WIDTH / 2 + 2.2), 0.15, -8 - (index % 2) * 10]}><PalmTree /></group>
            <group position={[side * (TRACK_WIDTH / 2 + 2.2), 0.15, -28 - (index % 2) * 6]}><PalmTree /></group>
            <group position={[side * (TRACK_WIDTH / 2 + 3.6), 0.15, -18]} rotation={[0, Math.PI / 2, 0]}><FlowerBed /></group>
          </group>
        ))}
        {/* Center line */}
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -i * 5 - 1]}>
            <planeGeometry args={[0.15, 3]} />
            <meshBasicMaterial color="#fff" transparent opacity={0.4} />
          </mesh>
        ))}
        {/* Bike lane markings */}
        {[-1, 1].map((side) => (
          <mesh key={side} rotation={[-Math.PI / 2, 0, 0]}
            position={[side * (TRACK_WIDTH / 2 - 0.5), 0.02, -SEGMENT_LENGTH / 2]}>
            <planeGeometry args={[0.08, SEGMENT_LENGTH]} />
            <meshBasicMaterial color="#00E5D4" transparent opacity={0.5} />
          </mesh>
        ))}
        {/* Curbs */}
        {[-1, 1].map((side) => (
          <mesh key={`curb${side}`} position={[side * (TRACK_WIDTH / 2 + 0.15), 0.1, -SEGMENT_LENGTH / 2]}>
            <boxGeometry args={[0.3, 0.2, SEGMENT_LENGTH]} />
            <meshStandardMaterial color="#888" roughness={0.7} />
          </mesh>
        ))}
        {/* Sidewalk */}
        {[-1, 1].map((side) => (
          <mesh key={`walk${side}`} rotation={[-Math.PI / 2, 0, 0]}
            position={[side * (TRACK_WIDTH / 2 + 3), 0.15, -SEGMENT_LENGTH / 2]} receiveShadow>
            <planeGeometry args={[5, SEGMENT_LENGTH]} />
            <meshStandardMaterial color="#d2c8b6" roughness={0.85} />
          </mesh>
        ))}
      </group>
    );
  }

  return (
    <group>
      {Array.from({ length: VISIBLE }, (_, i) => <Segment key={i} index={i} />)}
      <CyclingGround />
    </group>
  );
}

const COIN_SPACING = 6;
const coinLane = (slot: number) => Math.floor(slot / 6) % 3;

function CyclingCoinTrail() {
  const coinsRef = useRef<THREE.InstancedMesh>(null);
  const COUNT = 30;
  const dummy = useRef(new THREE.Object3D());
  const collected = useRef(new Set<number>());

  useFrame(({ clock }) => {
    if (!coinsRef.current) return;
    const { distance: dist, lane, addScore } = useGameStore.getState();
    const t = clock.elapsedTime;
    const firstSlot = Math.max(3, Math.floor(dist / COIN_SPACING));

    const playerSlot = Math.round(dist / COIN_SPACING);
    if (playerSlot >= 3 && !collected.current.has(playerSlot)
      && Math.abs(playerSlot * COIN_SPACING - dist) < 1.2 && coinLane(playerSlot) === lane) {
      collected.current.add(playerSlot);
      addScore('coin', GAME_CONFIG.scoring.coin);
    }

    for (let i = 0; i < COUNT; i++) {
      const slot = firstSlot + i;
      const x = GAME_CONFIG.lanes.positions[coinLane(slot)] || 0;
      dummy.current.position.set(x, 1 + Math.sin(t * 2 + slot) * 0.15, -slot * COIN_SPACING);
      dummy.current.rotation.set(Math.PI / 2, 0, t * 2 + slot);
      dummy.current.scale.setScalar(collected.current.has(slot) ? 0 : 0.3);
      dummy.current.updateMatrix();
      coinsRef.current.setMatrixAt(i, dummy.current.matrix);
    }
    coinsRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={coinsRef} args={[undefined, undefined, COUNT]} castShadow>
      <cylinderGeometry args={[0.5, 0.5, 0.1, 12]} />
      <meshStandardMaterial color="#FFBD26" metalness={0.8} roughness={0.2}
        emissive="#FFBD26" emissiveIntensity={0.3} />
    </instancedMesh>
  );
}

const CHECKPOINT_LANDMARKS = ['Marina Barrage', 'Gardens by the Bay', 'Merlion Park', 'ArtScience Museum', 'Marina Bay Sands', 'Esplanade', 'Singapore Flyer'];

function CheckpointGate() {
  const checkpoints = useGameStore((s) => s.cyclingCheckpoints);
  const next = checkpoints + 1;
  const z = -next * GAME_CONFIG.cycling.checkpointInterval * 1000;
  const label = CHECKPOINT_LANDMARKS[(next - 1) % CHECKPOINT_LANDMARKS.length];
  return (
    <group position={[0, 0, z]}>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 5.4, 2.6, 0]}>
          <boxGeometry args={[0.5, 5.2, 0.5]} />
          <meshStandardMaterial color="#071A35" />
        </mesh>
      ))}
      <mesh position={[0, 5.4, 0]}>
        <boxGeometry args={[11.4, 1.1, 0.4]} />
        <meshStandardMaterial color="#FF615C" emissive="#FF615C" emissiveIntensity={0.3} />
      </mesh>
      <Html position={[0, 5.4, 0.3]} center transform distanceFactor={8} zIndexRange={[5, 0]}>
        <div style={{ color: '#fff', fontWeight: 900, fontSize: 28, fontFamily: 'Orbitron, sans-serif', whiteSpace: 'nowrap', pointerEvents: 'none' }}>
          CHECKPOINT {next} · {label.toUpperCase()}
        </div>
      </Html>
    </group>
  );
}

function CyclingScene() {
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    useGameStore.getState().updateCycling(dt);
  });

  return (
    <>
      <EnvironmentLighting />
      <CyclingChaseCamera />
      <SkyDome />
      <SingaporeSkyline />
      <WaterEffect />
      <CyclingTrack />
      <Bicycle />
      <CyclingCoinTrail />
      <CheckpointGate />
      <fog attach="fog" args={['#d4e8f2', 70, 220]} />
    </>
  );
}

export function CyclingScreen() {
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const startCycling = useGameStore((s) => s.startCycling);
  const isRacing = useGameStore((s) => s.isRacing);

  useAudio();

  useEffect(() => {
    if (!isRacing) startCycling();
  }, []);

  const dpr: [number, number] = graphicsQuality === 'low' ? [1, 1] :
    graphicsQuality === 'medium' ? [1, 1.5] : [1, 2];

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', touchAction: 'none' }}>
      <CyclingKeyboardControls />
      <Canvas
        gl={{ antialias: graphicsQuality !== 'low', alpha: false, powerPreference: 'high-performance' }}
        dpr={dpr}
        shadows={graphicsQuality === 'high'}
      >
        <Suspense fallback={null}>
          <CyclingScene />
        </Suspense>
      </Canvas>
      <CyclingHUD />
      <ScorePopups />
      <CountdownOverlay />
    </div>
  );
}
