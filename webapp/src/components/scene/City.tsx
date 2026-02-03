'use client';

import { useMemo } from 'react';
import { Billboard, Text } from '@react-three/drei';
import { Color } from 'three';

type Building = {
  position: [number, number, number];
  scale: [number, number, number];
  color: string;
  emissive?: string;
};

const palette = ['#2e3138', '#1f2329', '#3a3f47', '#252932', '#2a303a'];

export function City() {
  const noise = (seed: number) => {
    const x = Math.sin(seed) * 43758.5453123;
    return x - Math.floor(x);
  };

  const buildings = useMemo<Building[]>(() => {
    const generated: Building[] = [];

    for (let i = 0; i < 140; i++) {
      const angle = (i / 140) * Math.PI * 2;
      const radius = 220 + (i % 2 === 0 ? 60 : 25);
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const baseSeed = i * 16.91;
      const footprint = 12 + noise(baseSeed + 1.1) * 18;
      const height = 24 + noise(baseSeed + 2.7) * 160;
      const emissiveSwitch = noise(baseSeed + 5.3) > 0.85;

      generated.push({
        position: [x, height / 2, z],
        scale: [footprint, height, footprint],
        color: palette[i % palette.length],
        emissive: emissiveSwitch ? '#0b1f47' : '#05070b',
      });
    }

    // Iconic skyline anchors
    generated.push(
      {
        position: [90, 230 / 2, -40],
        scale: [28, 230, 28],
        color: '#1f2734',
        emissive: '#0d1d36',
      },
      {
        position: [-60, 180 / 2, 120],
        scale: [36, 180, 36],
        color: '#28303d',
        emissive: '#11223a',
      },
      {
        position: [140, 150 / 2, 140],
        scale: [50, 150, 50],
        color: '#1f2632',
        emissive: '#101a2b',
      },
      {
        position: [-150, 210 / 2, -110],
        scale: [32, 210, 32],
        color: '#202935',
        emissive: '#0c1931',
      },
    );

    return generated;
  }, []);

  const billboardPositions: [number, number, number][] = [
    [24, 14, 80],
    [-18, 16, -90],
    [80, 18, -20],
  ];

  return (
    <group>
      {buildings.map((building, index) => (
        <mesh
          key={index}
          position={building.position}
          scale={building.scale}
          castShadow
          receiveShadow
        >
          <boxGeometry />
          <meshStandardMaterial
            color={new Color(building.color)}
            metalness={0.3}
            roughness={0.65}
            emissive={building.emissive ?? '#05070a'}
            emissiveIntensity={0.35}
          />
        </mesh>
      ))}

      {billboardPositions.map((position, index) => (
        <group key={`billboard-${index}`} position={position}>
          <mesh position={[0, 0, -0.35]}>
            <boxGeometry args={[0.7, 16, 0.7]} />
            <meshStandardMaterial color="#2d3436" metalness={0.6} roughness={0.4} />
          </mesh>
          <Billboard position={[0, 9, 0]} follow={false}>
            <mesh>
              <planeGeometry args={[14, 9]} />
              <meshStandardMaterial color="#1f1f29" emissive="#0a1f4a" emissiveIntensity={1} />
            </mesh>
            <Text fontSize={1.7} maxWidth={12} lineHeight={1.1} color="#f2f7ff">
              Times Square Rally
            </Text>
          </Billboard>
        </group>
      ))}
    </group>
  );
}
