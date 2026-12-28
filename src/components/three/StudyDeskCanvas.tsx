"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import type * as THREE from "three";
import { isWebGLAvailable } from "@/lib/three/webgl";
import { WebGLErrorBoundary } from "@/components/three/WebGLErrorBoundary";

function DeskScene({
  selectedId,
  onSelect,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const globeRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "auto";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered]);

  useFrame((_, delta) => {
    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.35;
    }
  });

  const isSelected = (id: string) => selectedId === id;
  const isHot = (id: string) => hovered === id || selectedId === id;

  return (
    <group position={[0, -0.45, 0]}>
      {/* Study Desk Surface */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[5.4, 0.16, 2.4]} />
        <meshStandardMaterial color="#8c6d4f" roughness={0.65} metalness={0.05} />
      </mesh>

      {/* Chalkboard (Back) */}
      <group
        position={[0, 1.15, -0.95]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("chalkboard");
        }}
        onPointerOver={() => setHovered("chalkboard")}
        onPointerOut={() => setHovered(null)}
      >
        <mesh>
          <boxGeometry args={[2.9, 1.35, 0.08]} />
          <meshStandardMaterial
            color={isHot("chalkboard") ? "#1b4332" : "#1f2d27"}
            roughness={0.85}
          />
        </mesh>
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[3.04, 1.48, 0.05]} />
          <meshStandardMaterial
            color={isSelected("chalkboard") ? "#67b7dc" : "#5c4033"}
          />
        </mesh>
        <Html position={[0, 0.85, 0]} center distanceFactor={8}>
          <span className="rounded bg-surface/90 px-2 py-0.5 font-mono text-[10px] font-semibold text-ink shadow">
            Chalkboard
          </span>
        </Html>
      </group>

      {/* Books Stack (Left) */}
      <group
        position={[-1.75, 0.12, 0.25]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("books");
        }}
        onPointerOver={() => setHovered("books")}
        onPointerOut={() => setHovered(null)}
      >
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.78, 0.16, 0.56]} />
          <meshStandardMaterial color={isHot("books") ? "#2a6f97" : "#1e4d6b"} />
        </mesh>
        <mesh position={[0.04, 0.16, -0.02]} rotation={[0, 0.14, 0]}>
          <boxGeometry args={[0.72, 0.14, 0.52]} />
          <meshStandardMaterial color={isHot("books") ? "#d97706" : "#b45309"} />
        </mesh>
        <mesh position={[-0.03, 0.29, 0.01]} rotation={[0, -0.1, 0]}>
          <boxGeometry args={[0.66, 0.12, 0.48]} />
          <meshStandardMaterial color="#e5dfd5" />
        </mesh>
        <Html position={[0, 0.58, 0]} center distanceFactor={8}>
          <span className="rounded bg-surface/90 px-2 py-0.5 font-mono text-[10px] font-semibold text-ink shadow">
            Books
          </span>
        </Html>
      </group>

      {/* Monitor (Center) */}
      <group
        position={[-0.1, 0.52, 0.12]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("monitor");
        }}
        onPointerOver={() => setHovered("monitor")}
        onPointerOut={() => setHovered(null)}
      >
        <mesh position={[0, -0.35, -0.04]}>
          <cylinderGeometry args={[0.06, 0.14, 0.35, 16]} />
          <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh>
          <boxGeometry args={[1.45, 0.85, 0.07]} />
          <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[1.34, 0.74]} />
          <meshStandardMaterial
            color={isHot("monitor") ? "#38bdf8" : "#0f172a"}
            emissive={isHot("monitor") ? "#1e4d6b" : "#0c2d48"}
            emissiveIntensity={isHot("monitor") ? 0.9 : 0.45}
          />
        </mesh>
        <Html position={[0, 0.62, 0]} center distanceFactor={8}>
          <span className="rounded bg-surface/90 px-2 py-0.5 font-mono text-[10px] font-semibold text-ink shadow">
            Monitor
          </span>
        </Html>
      </group>

      {/* Globe (Right) */}
      <group
        position={[1.7, 0.35, 0.25]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("globe");
        }}
        onPointerOver={() => setHovered("globe")}
        onPointerOut={() => setHovered(null)}
      >
        <mesh position={[0, -0.28, 0]}>
          <cylinderGeometry args={[0.07, 0.22, 0.22, 16]} />
          <meshStandardMaterial color="#b45309" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh ref={globeRef} position={[0, 0.12, 0]}>
          <sphereGeometry args={[0.36, 24, 24]} />
          <meshStandardMaterial
            color={isHot("globe") ? "#67b7dc" : "#1e4d6b"}
            roughness={0.35}
            metalness={0.2}
          />
        </mesh>
        <mesh position={[0, 0.12, 0]} rotation={[0.4, 0, 0.3]}>
          <torusGeometry args={[0.42, 0.02, 12, 48]} />
          <meshStandardMaterial color="#b45309" metalness={0.8} roughness={0.25} />
        </mesh>
        <Html position={[0, 0.68, 0]} center distanceFactor={8}>
          <span className="rounded bg-surface/90 px-2 py-0.5 font-mono text-[10px] font-semibold text-ink shadow">
            Globe
          </span>
        </Html>
      </group>
    </group>
  );
}

export function StudyDeskCanvas({
  selectedId,
  onSelect,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const [webglOk, setWebglOk] = useState<boolean | null>(null);

  useEffect(() => {
    setWebglOk(isWebGLAvailable());
  }, []);

  const fallback = (
    <div className="flex h-full w-full flex-wrap items-center justify-center gap-3 p-6">
      {["books", "monitor", "chalkboard", "globe"].map((id) => (
        <button
          key={id}
          type="button"
          onClick={() => onSelect(id)}
          className={`rounded-xl border px-4 py-2 text-xs font-semibold capitalize ${
            selectedId === id
              ? "border-accent bg-accent text-white dark:text-slate-950"
              : "border-border bg-surface text-ink"
          }`}
        >
          {id}
        </button>
      ))}
    </div>
  );

  if (webglOk === false) return fallback;

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <Canvas dpr={[1, 1.75]} camera={{ position: [0, 1.65, 4.8], fov: 42 }}>
        <ambientLight intensity={0.85} />
        <directionalLight position={[4, 6, 4]} intensity={1.25} />
        <pointLight position={[-3, 2, 3]} intensity={0.5} color="#67b7dc" />
        <DeskScene selectedId={selectedId} onSelect={onSelect} />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minAzimuthAngle={-Math.PI / 5}
          maxAzimuthAngle={Math.PI / 5}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 2.1}
        />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
