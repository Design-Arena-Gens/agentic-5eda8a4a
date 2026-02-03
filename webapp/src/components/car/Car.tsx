'use client';

import { createRef, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, MathUtils, Mesh, Vector3 } from 'three';
import { useBox, useRaycastVehicle } from '@react-three/cannon';
import type { Triplet, WheelInfoOptions } from '@react-three/cannon';
import { Wheel } from './Wheel';
import { useKeyboardControls } from '../stores/useControlsStore';
import { useGameStore } from '../stores/useGameStore';
import { useVehicleStore } from '../stores/useVehicleStore';
import { startLinePosition, trackSamples } from '../scene/trackConfig';

const wheelBase = 3.4;
const halfTrackWidth = 1.42;
const wheelRadius = 0.48;

const startPosition = {
  x: startLinePosition.x + 6,
  y: 1.6,
  z: startLinePosition.z + 4,
};

export function Car() {
  const chassisSize: [number, number, number] = [1.8, 0.9, 4.4];
  const steeringAngle = useRef(0);
  const controls = useKeyboardControls();
  const updateSpeed = useGameStore((state) => state.updateSpeed);
  const updateProgress = useGameStore((state) => state.updateProgress);
  const setChassis = useVehicleStore((state) => state.setChassis);
  const speedRef = useRef(0);

  const [chassisRef, chassisApi] = useBox<Group>(() => ({
    mass: 1400,
    args: chassisSize,
    position: [startPosition.x, startPosition.y, startPosition.z],
    angularDamping: 0.6,
    linearDamping: 0.15,
    allowSleep: false,
  }));

  const wheelInfos = useMemo<WheelInfoOptions[]>(
    () => [
      {
        radius: wheelRadius,
        directionLocal: [0, -1, 0] as Triplet,
        axleLocal: [1, 0, 0] as Triplet,
        chassisConnectionPointLocal: [-halfTrackWidth, -0.45, wheelBase / 2] as Triplet,
        suspensionRestLength: 0.45,
        suspensionStiffness: 35,
        dampingCompression: 4.2,
        dampingRelaxation: 4.5,
        maxSuspensionForce: 120000,
        rollInfluence: 0.1,
        maxSuspensionTravel: 0.55,
        customSlidingRotationalSpeed: -30,
        useCustomSlidingRotationalSpeed: true,
        isFrontWheel: true,
      },
      {
        radius: wheelRadius,
        directionLocal: [0, -1, 0] as Triplet,
        axleLocal: [1, 0, 0] as Triplet,
        chassisConnectionPointLocal: [halfTrackWidth, -0.45, wheelBase / 2] as Triplet,
        suspensionRestLength: 0.45,
        suspensionStiffness: 35,
        dampingCompression: 4.2,
        dampingRelaxation: 4.5,
        maxSuspensionForce: 120000,
        rollInfluence: 0.1,
        maxSuspensionTravel: 0.55,
        customSlidingRotationalSpeed: -30,
        useCustomSlidingRotationalSpeed: true,
        isFrontWheel: true,
      },
      {
        radius: wheelRadius,
        directionLocal: [0, -1, 0] as Triplet,
        axleLocal: [1, 0, 0] as Triplet,
        chassisConnectionPointLocal: [-halfTrackWidth, -0.45, -wheelBase / 2] as Triplet,
        suspensionRestLength: 0.48,
        suspensionStiffness: 32,
        dampingCompression: 3.8,
        dampingRelaxation: 4.0,
        maxSuspensionForce: 120000,
        rollInfluence: 0.15,
        maxSuspensionTravel: 0.6,
        customSlidingRotationalSpeed: -30,
        useCustomSlidingRotationalSpeed: true,
        isFrontWheel: false,
      },
      {
        radius: wheelRadius,
        directionLocal: [0, -1, 0] as Triplet,
        axleLocal: [1, 0, 0] as Triplet,
        chassisConnectionPointLocal: [halfTrackWidth, -0.45, -wheelBase / 2] as Triplet,
        suspensionRestLength: 0.48,
        suspensionStiffness: 32,
        dampingCompression: 3.8,
        dampingRelaxation: 4.0,
        maxSuspensionForce: 120000,
        rollInfluence: 0.15,
        maxSuspensionTravel: 0.6,
        customSlidingRotationalSpeed: -30,
        useCustomSlidingRotationalSpeed: true,
        isFrontWheel: false,
      },
    ],
    [],
  );

  const wheels = useMemo(() => [createRef<Mesh>(), createRef<Mesh>(), createRef<Mesh>(), createRef<Mesh>()], []);

  const [vehicleRef, vehicleApi] = useRaycastVehicle(() => ({
    chassisBody: chassisRef,
    wheelInfos,
    wheels,
  }));

  useEffect(() => {
    const unsubscribe = chassisApi.velocity.subscribe((velocity) => {
      const speed =
        Math.sqrt(velocity[0] * velocity[0] + velocity[1] * velocity[1] + velocity[2] * velocity[2]) * 3.6;
      speedRef.current = speed;
      updateSpeed(speed);
    });

    return unsubscribe;
  }, [chassisApi.velocity, updateSpeed]);

  useEffect(() => {
    if (chassisRef.current) {
      setChassis(chassisRef.current);
    }
    return () => setChassis(null);
  }, [setChassis, chassisRef]);

  const tmpVec = useRef(new Vector3());

  useFrame((_, delta) => {
    const { forward, backward, left, right, brake, boost } = controls;

    const maxForce = boost ? 2600 : 1900;
    const reverseForce = 1200;
    const maxSteer = MathUtils.degToRad(32);
    const brakeForce = brake ? 45 : 0;

    const engineForce = forward ? maxForce : backward ? -reverseForce : 0;

    const targetSteer = left ? maxSteer : right ? -maxSteer : 0;
    steeringAngle.current = MathUtils.lerp(steeringAngle.current, targetSteer, 1 - Math.pow(0.0001, delta * 60));

    // Steering applied to front wheels
    vehicleApi.setSteeringValue(steeringAngle.current, 0);
    vehicleApi.setSteeringValue(steeringAngle.current, 1);

    // Engine force only on rear wheels
    vehicleApi.applyEngineForce(-engineForce, 2);
    vehicleApi.applyEngineForce(-engineForce, 3);

    // Reset braking forces
    for (let i = 0; i < 4; i++) {
      vehicleApi.setBrake(0, i);
    }

    // Adaptive braking / drag
    if (brake) {
      for (let i = 0; i < 4; i++) {
        vehicleApi.setBrake(brakeForce, i);
      }
    } else if (!forward && !backward) {
      const rollingDrag = Math.min(speedRef.current / 18, 6);
      vehicleApi.setBrake(rollingDrag, 2);
      vehicleApi.setBrake(rollingDrag, 3);
    }

    // Stabilize body roll
    const downforce = Math.min(speedRef.current * 1.8, 2200);
    chassisApi.applyLocalForce([0, -downforce, 0], [0, 0, 0]);

    if (chassisRef.current) {
      chassisRef.current.getWorldPosition(tmpVec.current);
    }

    // Track progress calculation
    let closestIndex = 0;
    let minDistance = Infinity;
    for (let i = 0; i < trackSamples.points.length; i++) {
      const dist = tmpVec.current.distanceTo(trackSamples.points[i]);
      if (dist < minDistance) {
        minDistance = dist;
        closestIndex = i;
      }
    }

    const progress = trackSamples.cumulative[closestIndex] / trackSamples.length;
    updateProgress(progress);
  });

  return (
    <group ref={vehicleRef}>
      <group ref={chassisRef}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={chassisSize} />
          <meshStandardMaterial color="#d23c3c" metalness={0.6} roughness={0.4} />
        </mesh>

        <mesh position={[0, 0.55, -0.15]}>
          <boxGeometry args={[1.7, 0.4, 2.2]} />
          <meshStandardMaterial color="#10151c" metalness={0.2} roughness={0.1} />
        </mesh>

        <mesh position={[0, -0.25, -2]}>
          <boxGeometry args={[1.2, 0.3, 0.6]} />
          <meshStandardMaterial color="#f4f1e9" emissive="#ffd166" emissiveIntensity={0.5} />
        </mesh>

        <mesh position={[0, -0.25, 2.1]}>
          <boxGeometry args={[1.3, 0.32, 0.6]} />
          <meshStandardMaterial color="#ff6161" emissive="#ff2a2a" emissiveIntensity={0.7} />
        </mesh>

        <mesh position={[0, 0.55, -2.2]}>
          <boxGeometry args={[0.8, 0.15, 0.8]} />
          <meshStandardMaterial color="#1f2734" metalness={0.5} roughness={0.2} />
        </mesh>
      </group>
      {wheels.map((wheelRef, index) => (
        <Wheel key={index} ref={wheelRef} />
      ))}
    </group>
  );
}
