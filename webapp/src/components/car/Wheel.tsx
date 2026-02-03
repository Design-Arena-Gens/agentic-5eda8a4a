'use client';

import { forwardRef } from 'react';
import type { Mesh } from 'three';

export const Wheel = forwardRef<Mesh>((_, ref) => {
  return (
    <mesh ref={ref} castShadow receiveShadow rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.45, 0.45, 0.32, 24]} />
      <meshStandardMaterial color="#080808" metalness={0.4} roughness={0.65} />
    </mesh>
  );
});

Wheel.displayName = 'Wheel';
