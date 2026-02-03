'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader } from '@react-three/drei';
import { Physics } from '@react-three/cannon';
import { HUD } from './ui/HUD';
import { ControlsHint } from './ui/ControlsHint';
import { Car } from './car/Car';
import { Track } from './scene/Track';
import { City } from './scene/City';
import { GameCamera } from './scene/GameCamera';
import { GameLights } from './scene/GameLights';
import { NYCAtmosphere } from './scene/NYCAtmosphere';
import { GameClock } from './systems/GameClock';
import { StreetLights } from './scene/StreetLights';

export default function Game() {
  return (
    <div className="relative h-screen w-screen">
      <Canvas shadows camera={{ position: [0, 4, 12], fov: 55 }}>
        <color attach="background" args={['#050608']} />
        <Suspense fallback={null}>
          <NYCAtmosphere />
          <GameLights />
          <Physics broadphase="SAP" gravity={[0, -9.81, 0]} allowSleep>
            <GameClock />
            <Track />
            <City />
            <StreetLights />
            <Car />
            <GameCamera />
          </Physics>
        </Suspense>
      </Canvas>
      <HUD />
      <ControlsHint />
      <Loader />
    </div>
  );
}
