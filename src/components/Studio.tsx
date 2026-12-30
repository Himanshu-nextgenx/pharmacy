"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  RoundedBox,
  ContactShadows,
  OrbitControls,
  Environment,
  Lightformer,
} from "@react-three/drei";
import { useMemo, useRef, useEffect } from "react";
import { CanvasTexture, SRGBColorSpace, type Group } from "three";
import { pharmacy as p } from "@/config/pharmacy";
function Label({
  green = false,
  jar = false,
}: {
  green?: boolean;
  jar?: boolean;
}) {
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 800;
    const c = canvas.getContext("2d")!;
    c.fillStyle = green ? p.brand.forest : p.brand.ivory;
    c.fillRect(0, 0, 512, 800);
    c.fillStyle = c.strokeStyle = green ? p.brand.ivory : p.brand.emerald;
    if (jar) {
      c.translate(111, 0);
      c.scale(0.57, 1.35);
    }
    c.font = "110px Georgia";
    c.textAlign = "center";
    c.fillText(p.name, 256, 200, 430);
    c.fillRect(235, 260, 42, 120);
    c.fillRect(196, 299, 120, 42);
    c.resetTransform();
    for (let i = 0; i < 25; i++) {
      c.beginPath();
      c.arc(235, 865, 100 + i * 13, 0, Math.PI * 2);
      c.lineWidth = 4;
      c.stroke();
    }
    const tex = new CanvasTexture(canvas);
    tex.colorSpace = SRGBColorSpace;
    return tex;
  }, [green, jar]);
  useEffect(() => () => map.dispose(), [map]);
  return <meshStandardMaterial map={map} roughness={0.68} />;
}
function Jar({ amber = false }: { amber?: boolean }) {
  return (
    <group>
      <mesh position-y={0.73} castShadow>
        <cylinderGeometry args={[0.57, 0.57, 1.45, 64]} />
        <meshPhysicalMaterial
          color={amber ? "#75300d" : "#ffefd8"}
          metalness={amber ? 0.34 : 0}
          roughness={0.22}
          clearcoat={1}
        />
      </mesh>
      <mesh position-y={0.71} rotation-y={Math.PI}>
        <cylinderGeometry args={[0.58, 0.58, 0.94, 64, 1, true, 1.93, 2.42]} />
        <Label jar />
      </mesh>
      <mesh position-y={1.51}>
        <cylinderGeometry args={[0.52, 0.52, 0.32, 64]} />
        <meshStandardMaterial color="#fff7e5" />
      </mesh>
      {Array.from({ length: 72 }, (_, i) => (
        <mesh
          key={i}
          rotation-y={(i * Math.PI) / 36}
          position={[
            0.52 * Math.sin((i * Math.PI) / 36),
            1.51,
            0.52 * Math.cos((i * Math.PI) / 36),
          ]}
        >
          <boxGeometry args={[0.016, 0.27, 0.018]} />
          <meshStandardMaterial color="#fcf7ed" />
        </mesh>
      ))}
    </group>
  );
}
function Products() {
  const ref = useRef<Group>(null);
  const requestFrame = useThree((s) => s.invalidate);
  const intro = useRef(0);
  useFrame(({ pointer, invalidate }, delta) => {
    if (intro.current < 1 && ref.current) {
      intro.current = matchMedia("(prefers-reduced-motion:reduce)").matches
        ? 1
        : Math.min(1, intro.current + Math.min(delta, 0.04) * 1.25);
      const v = intro.current;
      ref.current.children.slice(3).forEach((child, i) => {
        const phase = Math.max(0, 1 - (v - i * 0.075) / 0.68);
        child.position.y = [2.84, 2.12, 0.25, 0, 0.7][i] + 0.45 * phase ** 3;
        child.rotation.y = [-0.33, 0.25, 0, 0, -0.18][i] + phase ** 2 * 0.3;
      });
      invalidate();
    }
    if (
      ref.current &&
      Math.abs(pointer.x * 0.15 - ref.current.rotation.y) > 0.0005
    )
      invalidate();
    if (ref.current)
      ref.current.rotation.y +=
        (pointer.x * 0.15 - ref.current.rotation.y) * 0.1;
  });
  return (
    <group onPointerMove={() => requestFrame()} ref={ref} position-y={-1.68}>
      {[
        [-0.5, 0.6, 1, 1.42],
        [0.91, 0.93, 1.4, 1.13],
        [-1.37, 1.57, 0.25, 0.95],
      ].map(([x, z, h, r], i) => (
        <mesh key={i} position={[x, h / 2, z]} receiveShadow>
          <cylinderGeometry args={[r, r, h, 64]} />
          <meshStandardMaterial color={i === 0 ? "#a9b091" : "#174335"} />
        </mesh>
      ))}
      <mesh position={[0.96, 2.84, 0.85]} rotation-y={-0.33} castShadow>
        <boxGeometry args={[1.46, 2.88, 0.86]} />
        <Label />
      </mesh>
      <mesh position={[-0.58, 2.12, 0.48]} rotation-y={0.25} castShadow>
        <boxGeometry args={[1.14, 2.24, 0.83]} />
        <Label green />
      </mesh>
      <group position={[-1.4, 0.25, 1.68]}>
        <Jar amber />
      </group>
      <group position={[1.36, 0, 2.25]} scale={0.86}>
        <Jar />
      </group>
      <group position={[0.04, 0.7, 2.32]} rotation={[-0.51, -0.18, 0.22]}>
        <RoundedBox args={[0.81, 1.61, 0.04]} radius={0.018}>
          <meshStandardMaterial metalness={0.8} color="#ccc" />
        </RoundedBox>
        {Array.from({ length: 10 }, (_, i) => (
          <RoundedBox
            key={i}
            position={[
              i % 2 ? 0.19 : -0.19,
              Math.floor(i / 2) * 0.3 - 0.6,
              0.06,
            ]}
            args={[0.29, 0.19, 0.12]}
            radius={0.058}
          >
            <meshStandardMaterial color="#fff9ee" />
          </RoundedBox>
        ))}
      </group>
    </group>
  );
}
export default function Studio() {
  return (
    <div className="studio" aria-hidden>
      <Canvas
        frameloop="demand"
        dpr={[1, 1.5]}
        camera={{ position: [0, 2.3, 10], fov: 42 }}
        shadows
      >
        <ambientLight intensity={0.6} />
        <directionalLight castShadow intensity={3} position={[-4, 7, 4]} />
        <Environment resolution={128}>
          <Lightformer intensity={5} position={[3, 3, 4]} scale={[3, 6, 1]} />
          <Lightformer intensity={4} position={[-4, 4, -3]} scale={[6, 5, 1]} />
        </Environment>
        <Products />
        <ContactShadows
          position-y={-1.91}
          scale={10}
          blur={2}
          far={4}
          frames={1}
        />
        {
          <OrbitControls
            enablePan={false}
            enableZoom={false}
            minPolarAngle={0.9}
            maxPolarAngle={1.54}
            minAzimuthAngle={-0.75}
            maxAzimuthAngle={0.75}
          />
        }
      </Canvas>
    </div>
  );
}
