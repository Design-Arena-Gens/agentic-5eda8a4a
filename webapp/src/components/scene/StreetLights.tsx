'use client';

import { useMemo } from 'react';
import { trackCurve } from './trackConfig';

const LIGHT_INTERVAL = 32;

export function StreetLights() {
  const lights = useMemo(() => {
    const spaced = trackCurve.getSpacedPoints(36);
    return spaced
      .filter((_, index) => index % 2 === 0)
      .map((point, index) => ({
        position: [point.x, 4.5, point.z] as [number, number, number],
        rotation: [0, (index % 2 === 0 ? 1 : -1) * Math.PI * 0.35, 0] as [number, number, number],
      }));
  }, []);

  return (
    <group>
      {lights.map((light, index) => (
        <group key={`street-light-${index}`} position={light.position} rotation={light.rotation}>
          <mesh castShadow>
            <cylinderGeometry args={[0.2, 0.25, 5.5, 12]} />
            <meshStandardMaterial color="#2c3038" metalness={0.3} roughness={0.6} />
          </mesh>
          <mesh position={[0, 2.9, 1.2]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.08, 0.08, LIGHT_INTERVAL / 4, 8]} />
            <meshStandardMaterial color="#444" metalness={0.2} roughness={0.7} />
          </mesh>
          <mesh position={[0, 4.5, 2.6]}>
            <sphereGeometry args={[0.4, 16, 16]} />
            <meshStandardMaterial color="#ffc857" emissive="#ffb347" emissiveIntensity={1.2} />
          </mesh>
          <pointLight
            position={[0, 4.5, 2.6]}
            intensity={2.5}
            distance={35}
            color="#ffdf99"
            castShadow
          />
        </group>
      ))}
    </group>
  );
}
