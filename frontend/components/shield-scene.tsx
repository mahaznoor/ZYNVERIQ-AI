import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Shape, type Group } from "three";
function ShieldModel({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<Group>(null);
  const shieldShape = useMemo(() => {
    const shape = new Shape();
    shape.moveTo(0, 1.12);
    shape.lineTo(0.82, 0.78);
    shape.lineTo(0.72, 0.02);
    shape.quadraticCurveTo(0.6, -0.7, 0, -1.12);
    shape.quadraticCurveTo(-0.6, -0.7, -0.72, 0.02);
    shape.lineTo(-0.82, 0.78);
    shape.closePath();
    return shape;
  }, []);

  useFrame(({ clock }) => {
    if (!group.current || reducedMotion) return;
    group.current.rotation.y = Math.sin(clock.elapsedTime * 0.42) * 0.24;
    group.current.rotation.x = Math.sin(clock.elapsedTime * 0.3) * 0.045;
    group.current.position.y = Math.sin(clock.elapsedTime * 0.65) * 0.045;
  });

  return (
    <group ref={group} rotation={[0.02, -0.16, -0.02]}>
      <mesh position={[0, 0, -0.11]}>
        <extrudeGeometry
          args={[
            shieldShape,
            {
              depth: 0.17,
              bevelEnabled: true,
              bevelSegments: 3,
              steps: 1,
              bevelSize: 0.055,
              bevelThickness: 0.055,
            },
          ]}
        />
        <meshStandardMaterial
          color="#102d4a"
          metalness={0.78}
          roughness={0.24}
          emissive="#073c57"
          emissiveIntensity={0.7}
          transparent
          opacity={0.92}
        />
      </mesh>
      <mesh position={[0, 0, 0.08]} scale={0.77}>
        <shapeGeometry args={[shieldShape]} />
        <meshStandardMaterial
          color="#0b1829"
          metalness={0.5}
          roughness={0.28}
          emissive="#062c43"
          emissiveIntensity={0.58}
        />
      </mesh>
      <mesh position={[0, 0, 0.105]}>
        <torusGeometry args={[0.43, 0.012, 8, 64]} />
        <meshBasicMaterial color="#22d3ee" />
      </mesh>
      <mesh position={[0, -0.01, 0.125]}>
        <sphereGeometry args={[0.24, 20, 20]} />
        <meshBasicMaterial color="#132c43" />
      </mesh>
      <mesh position={[0, -0.01, 0.155]}>
        <torusGeometry args={[0.22, 0.008, 8, 48]} />
        <meshBasicMaterial color="#76efff" />
      </mesh>
      <mesh position={[0, -0.015, 0.18]}>
        <sphereGeometry args={[0.065, 16, 16]} />
        <meshBasicMaterial color="#a6f5ff" />
      </mesh>
    </group>
  );
}

function ParticleField() {
  const positions = useMemo(() => {
    const points = new Float32Array(84 * 3);
    for (let index = 0; index < 84; index += 1) {
      const angle = index * 2.4;
      const radius = 1.25 + ((index * 17) % 70) / 100;
      points[index * 3] = Math.cos(angle) * radius;
      points[index * 3 + 1] = Math.sin(angle * 0.83) * radius;
      points[index * 3 + 2] = ((index * 13) % 70) / 100 - 0.35;
    }
    return points;
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={positions.length / 3}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#58cfee"
        size={0.018}
        transparent
        opacity={0.64}
        sizeAttenuation
      />
    </points>
  );
}


export default function ShieldScene({prefersReducedMotion}:{prefersReducedMotion:boolean}){
  return (
            <Canvas
              dpr={[1, 1.25]}
              camera={{ position: [0, 0, 4.4], fov: 36 }}
              gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
              frameloop={prefersReducedMotion ? "demand" : "always"}
            >
              <ambientLight intensity={0.65} />
              <pointLight position={[3, 2, 4]} intensity={3.2} color="#65e9ff" />
              <pointLight position={[-3, -1, 2]} intensity={2} color="#286bff" />
              <ShieldModel reducedMotion={Boolean(prefersReducedMotion)} />
              <ParticleField />
            </Canvas>
  );
}
