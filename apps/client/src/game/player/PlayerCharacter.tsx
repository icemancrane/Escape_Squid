import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../stores/gameStore';
import { GAME_CONFIG } from '@escapesquid/shared';

const lerpFactor = 0.12;

export function PlayerCharacter() {
  const groupRef = useRef<THREE.Group>(null);
  const currentX = useRef(0);
  const currentY = useRef(0);
  const limbPhase = useRef(0);
  const bodyRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const { lane, distance, isJumping, isSliding, isInvincible, speed } = useGameStore.getState();

    const targetX = GAME_CONFIG.lanes.positions[lane] || 0;
    currentX.current += (targetX - currentX.current) * lerpFactor;

    if (isJumping) {
      const jumpT = (Date.now() % (GAME_CONFIG.player.jumpDuration * 1000)) / (GAME_CONFIG.player.jumpDuration * 1000);
      currentY.current = Math.sin(jumpT * Math.PI) * GAME_CONFIG.player.jumpHeight;
    } else {
      currentY.current += (0 - currentY.current) * 0.15;
    }

    groupRef.current.position.set(currentX.current, currentY.current, -distance);
    limbPhase.current += delta * speed * 2;

    if (bodyRef.current) {
      bodyRef.current.visible = isInvincible ? Math.sin(Date.now() * 0.02) > 0 : true;
    }

    if (isSliding && bodyRef.current) {
      bodyRef.current.scale.set(1.2, 0.5, 1);
      bodyRef.current.position.y = -0.4;
    } else if (bodyRef.current) {
      bodyRef.current.scale.lerp(new THREE.Vector3(1, 1, 1), 0.15);
      bodyRef.current.position.y += (0 - bodyRef.current.position.y) * 0.15;
    }
  });

  const character = useGameStore((s) => s.character);
  const jerseyColor = character === 'female' ? '#00E5D4' : '#FFBD26';
  const pantsColor = '#1a1a2a';
  const skinColor = '#d4a07a';

  return (
    <group ref={groupRef} scale={[1.4, 1.4, 1.4]}>
      <group ref={bodyRef}>
        {/* Shadow */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <circleGeometry args={[0.6, 16]} />
          <meshBasicMaterial color="#000" transparent opacity={0.35} />
        </mesh>

        {/* Torso */}
        <mesh position={[0, 1.05, 0]} castShadow>
          <capsuleGeometry args={[0.2, 0.55, 8, 16]} />
          <meshStandardMaterial color={jerseyColor} roughness={0.5} metalness={0.25} />
        </mesh>

        {/* Jersey stripe */}
        <mesh position={[0, 1.1, 0.21]}>
          <boxGeometry args={[0.3, 0.12, 0.01]} />
          <meshStandardMaterial color="#ffffff" roughness={0.5} />
        </mesh>

        {/* Shorts */}
        <mesh position={[0, 0.65, 0]} castShadow>
          <capsuleGeometry args={[0.18, 0.15, 6, 12]} />
          <meshStandardMaterial color={pantsColor} roughness={0.7} />
        </mesh>

        {/* Head */}
        <mesh position={[0, 1.72, 0]} castShadow>
          <sphereGeometry args={[0.19, 16, 12]} />
          <meshStandardMaterial color={skinColor} roughness={0.75} />
        </mesh>

        {/* Eyes - simple dots */}
        <mesh position={[-0.06, 1.74, 0.17]}>
          <sphereGeometry args={[0.025, 6, 6]} />
          <meshBasicMaterial color="#1a1a1a" />
        </mesh>
        <mesh position={[0.06, 1.74, 0.17]}>
          <sphereGeometry args={[0.025, 6, 6]} />
          <meshBasicMaterial color="#1a1a1a" />
        </mesh>

        {/* Hair */}
        {character === 'female' ? (
          <>
            <mesh position={[0, 1.84, -0.04]}>
              <sphereGeometry args={[0.18, 12, 8]} />
              <meshStandardMaterial color="#2a1a0a" roughness={0.9} />
            </mesh>
            <mesh position={[0, 1.6, -0.2]} rotation={[0.5, 0, 0]}>
              <capsuleGeometry args={[0.04, 0.35, 4, 8]} />
              <meshStandardMaterial color="#2a1a0a" roughness={0.9} />
            </mesh>
          </>
        ) : (
          <mesh position={[0, 1.86, 0]}>
            <sphereGeometry args={[0.18, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
          </mesh>
        )}

        {/* Headband */}
        <mesh position={[0, 1.82, 0]}>
          <torusGeometry args={[0.185, 0.02, 8, 16]} />
          <meshStandardMaterial color={jerseyColor} emissive={jerseyColor} emissiveIntensity={0.3} roughness={0.5} />
        </mesh>

        {/* Arms */}
        <AnimatedLimb side={-1} isArm limbPhaseRef={limbPhase} color={jerseyColor} skinColor={skinColor} />
        <AnimatedLimb side={1} isArm limbPhaseRef={limbPhase} color={jerseyColor} skinColor={skinColor} />

        {/* Legs */}
        <AnimatedLimb side={-1} isArm={false} limbPhaseRef={limbPhase} color={pantsColor} skinColor={skinColor} />
        <AnimatedLimb side={1} isArm={false} limbPhaseRef={limbPhase} color={pantsColor} skinColor={skinColor} />

        {/* Shoes */}
        <AnimatedShoe side={-1} limbPhaseRef={limbPhase} />
        <AnimatedShoe side={1} limbPhaseRef={limbPhase} />
      </group>
    </group>
  );
}

function AnimatedLimb({ side, isArm, limbPhaseRef, color, skinColor }: {
  side: number; isArm: boolean;
  limbPhaseRef: React.MutableRefObject<number>;
  color: string; skinColor: string;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!ref.current) return;
    const phase = limbPhaseRef.current;
    const swing = Math.sin(phase + (side * (isArm ? Math.PI : 0))) * 0.4;

    if (isArm) {
      ref.current.position.set(side * 0.33, 1.1, swing * 0.3);
      ref.current.rotation.x = swing;
    } else {
      ref.current.position.set(side * 0.12, 0.38, swing * 0.25);
      ref.current.rotation.x = -swing;
    }
  });

  return (
    <group ref={ref}>
      <mesh castShadow>
        <capsuleGeometry args={[isArm ? 0.055 : 0.07, isArm ? 0.3 : 0.35, 4, 8]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      {isArm && (
        <mesh position={[0, -(isArm ? 0.25 : 0.3), 0]} castShadow>
          <sphereGeometry args={[0.045, 6, 6]} />
          <meshStandardMaterial color={skinColor} roughness={0.75} />
        </mesh>
      )}
    </group>
  );
}

function AnimatedShoe({ side, limbPhaseRef }: {
  side: number; limbPhaseRef: React.MutableRefObject<number>;
}) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (!ref.current) return;
    const phase = limbPhaseRef.current;
    const swing = Math.sin(phase + side * Math.PI) * 0.25;
    ref.current.position.set(side * 0.12, 0.08, swing * 0.3 + 0.06);
  });

  return (
    <mesh ref={ref} castShadow>
      <boxGeometry args={[0.13, 0.08, 0.22]} />
      <meshStandardMaterial color="#f0f0f0" roughness={0.4} metalness={0.1} />
    </mesh>
  );
}
