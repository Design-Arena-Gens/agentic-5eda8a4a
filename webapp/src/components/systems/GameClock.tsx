'use client';

import { useFrame } from '@react-three/fiber';
import { useGameStore } from '../stores/useGameStore';

export function GameClock() {
  const tick = useGameStore((state) => state.tick);

  useFrame((_, delta) => {
    tick(delta);
  });

  return null;
}
