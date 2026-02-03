'use client';

import { useMemo } from 'react';
import { useBox, usePlane } from '@react-three/cannon';
import { ExtrudeGeometry, MeshStandardMaterial, Shape, Color } from 'three';
import { Line, Billboard, Text, MeshReflectorMaterial } from '@react-three/drei';
import { startLinePosition, trackCurve } from './trackConfig';

const ROAD_WIDTH = 16;
const ROAD_THICKNESS = 0.45;

export function Track() {
  const [groundRef] = usePlane(() => ({
    rotation: [-Math.PI / 2, 0, 0],
    position: [0, 0, 0],
  }));

  const roadGeometry = useMemo(() => {
    const shape = new Shape();
    shape.moveTo(-ROAD_WIDTH / 2, 0);
    shape.lineTo(ROAD_WIDTH / 2, 0);
    shape.lineTo(ROAD_WIDTH / 2, -ROAD_THICKNESS);
    shape.lineTo(-ROAD_WIDTH / 2, -ROAD_THICKNESS);
    shape.closePath();

    return new ExtrudeGeometry(shape, {
      steps: 900,
      bevelEnabled: false,
      extrudePath: trackCurve,
    });
  }, []);

  const linePoints = useMemo(() => trackCurve.getPoints(420), []);

  const roadMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        color: new Color('#1b1d1f'),
        metalness: 0.2,
        roughness: 0.9,
      }),
    [],
  );

  const barrierMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        color: '#2f3640',
        metalness: 0.4,
        roughness: 0.5,
        emissive: '#090c10',
        emissiveIntensity: 0.2,
      }),
    [],
  );

  const barrierDefinitions: { position: [number, number, number]; rotation: [number, number, number]; args: [number, number, number] }[] =
    [
      { position: [0, 2, 220], rotation: [0, 0, 0], args: [520, 4, 10] },
      { position: [0, 2, -240], rotation: [0, 0, 0], args: [520, 4, 10] },
      { position: [240, 2, 0], rotation: [0, Math.PI / 2, 0], args: [520, 4, 10] },
      { position: [-240, 2, 0], rotation: [0, Math.PI / 2, 0], args: [520, 4, 10] },
    ];

  return (
    <group>
      <mesh ref={groundRef} receiveShadow>
        <planeGeometry args={[1400, 1400]} />
        <MeshReflectorMaterial
          blur={[300, 100]}
          resolution={4096}
          mixBlur={1}
          mixStrength={10}
          depthScale={0.5}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.2}
          color="#0a0b0d"
          metalness={0.6}
          roughness={0.8}
        />
      </mesh>

      <mesh geometry={roadGeometry} material={roadMaterial} castShadow receiveShadow />

      <Line
        points={linePoints.map((point) => point.clone().setY(point.y + 0.02))}
        color="#e2e2e2"
        linewidth={2}
        dashed
        dashSize={3}
        gapSize={1.5}
      />

      <group position={[startLinePosition.x, 0.1, startLinePosition.z]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[ROAD_WIDTH, 4]} />
          <meshStandardMaterial color="#f4f4f4" metalness={0.1} roughness={0.6} />
        </mesh>
        <mesh position={[0, 7, 0]}>
          <boxGeometry args={[ROAD_WIDTH + 4, 1.5, 0.8]} />
          <meshStandardMaterial
            color="#2f3542"
            emissive="#10151b"
            emissiveIntensity={0.6}
            roughness={0.4}
          />
        </mesh>
        <Billboard position={[0, 7.1, 0.6]}>
          <Text fontSize={1.2} color="#f8f8f8" anchorX="center" anchorY="middle">
            Midtown Sprint
          </Text>
        </Billboard>
      </group>

      {barrierDefinitions.map((definition, index) => (
        <Barrier
          key={`barrier-${index}`}
          position={definition.position}
          rotation={definition.rotation}
          args={definition.args}
          material={barrierMaterial}
        />
      ))}
    </group>
  );
}

type BarrierProps = {
  position: [number, number, number];
  rotation: [number, number, number];
  args: [number, number, number];
  material: MeshStandardMaterial;
};

function Barrier({ position, rotation, args, material }: BarrierProps) {
  const [ref] = useBox(() => ({
    type: 'Static',
    args,
    position,
    rotation,
  }));

  return (
    <mesh ref={ref} position={position} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={args} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}
