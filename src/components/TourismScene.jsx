import { Canvas } from "@react-three/fiber";
import { Float, OrbitControls } from "@react-three/drei";

function TourismGlobe() {
  return (
    <Float
      speed={2}
      rotationIntensity={0.6}
      floatIntensity={1.5}
    >
      {/* Main globe */}
      <mesh>
        <sphereGeometry args={[1.5, 64, 64]} />

        <meshStandardMaterial
          color="#087f8c"
          roughness={0.25}
          metalness={0.6}
        />
      </mesh>

      {/* First orbital ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2, 0.025, 16, 100]} />

        <meshStandardMaterial
          color="#90e0ef"
          emissive="#168aad"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Second orbital ring */}
      <mesh rotation={[0.8, 0.4, 0.5]}>
        <torusGeometry args={[2.2, 0.015, 16, 100]} />

        <meshStandardMaterial color="#caf0f8" />
      </mesh>
    </Float>
  );
}

export default function TourismScene() {
  return (
    <div className="tourism-scene">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 45 }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={1.5} />

        <directionalLight
          position={[5, 5, 5]}
          intensity={2}
        />

        <pointLight
          position={[-4, -2, -3]}
          intensity={2}
          color="#00b4d8"
        />

        <TourismGlobe />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={1}
        />
      </Canvas>
    </div>
  );
}