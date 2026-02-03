'use client';

export function GameLights() {
  return (
    <group>
      <ambientLight intensity={0.35} />
      <directionalLight
        castShadow
        position={[60, 160, 80]}
        intensity={1.4}
        color="#ffd7a1"
        shadow-mapSize-width={4096}
        shadow-mapSize-height={4096}
      />
      <directionalLight position={[-80, 120, -140]} intensity={0.5} color="#8cc9ff" />
      <spotLight
        position={[0, 40, 0]}
        angle={0.7}
        penumbra={0.6}
        intensity={2}
        color="#ff8a3c"
        decay={1.5}
        distance={320}
        castShadow
      />
    </group>
  );
}
