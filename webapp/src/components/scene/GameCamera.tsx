'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Quaternion, Vector3 } from 'three';
import { useVehicleStore } from '../stores/useVehicleStore';
import { useKeyboardControls } from '../stores/useControlsStore';

const TARGET_OFFSET = new Vector3(0, 1.6, 0);
const CAMERA_OFFSET = new Vector3(0, 3.6, -12);
const CAMERA_OFFSET_LOOKBACK = new Vector3(0, 3.6, 8);
const LOOK_AT_OFFSET = new Vector3(0, 1.5, 12);
const LOOK_AT_OFFSET_BACK = new Vector3(0, 1.5, -10);

export function GameCamera() {
  const chassis = useVehicleStore((state) => state.chassis);
  const { lookBack } = useKeyboardControls();
  const smoothedPosition = useRef(new Vector3());
  const tempPosition = useRef(new Vector3());
  const tempLookAt = useRef(new Vector3());
  const tempQuat = useRef(new Quaternion());

  useFrame((state, delta) => {
    if (!chassis) return;

    const offset = lookBack ? CAMERA_OFFSET_LOOKBACK : CAMERA_OFFSET;
    const lookOffset = lookBack ? LOOK_AT_OFFSET_BACK : LOOK_AT_OFFSET;

    chassis.getWorldPosition(tempPosition.current);
    chassis.getWorldQuaternion(tempQuat.current);

    const desired = offset.clone().applyQuaternion(tempQuat.current).add(tempPosition.current);
    const target = lookOffset.clone().applyQuaternion(tempQuat.current).add(tempPosition.current).add(TARGET_OFFSET);

    if (smoothedPosition.current.lengthSq() === 0) {
      smoothedPosition.current.copy(desired);
    }

    smoothedPosition.current.lerp(desired, 1 - Math.pow(0.02, delta * 60));
    state.camera.position.copy(smoothedPosition.current);
    tempLookAt.current.lerp(target, 1 - Math.pow(0.02, delta * 60));
    state.camera.lookAt(tempLookAt.current);
  });

  return null;
}
