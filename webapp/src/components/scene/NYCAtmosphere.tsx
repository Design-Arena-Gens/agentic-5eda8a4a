'use client';

import { Environment } from '@react-three/drei';

export function NYCAtmosphere() {
  return (
    <>
      <fog attach="fog" args={['#050608', 80, 820]} />
      <Environment preset="city" />
    </>
  );
}
