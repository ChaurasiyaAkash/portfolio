"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float, Html, RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";
import { isWebGLAvailable } from "@/lib/three/webgl";
import { WebGLErrorBoundary } from "@/components/three/WebGLErrorBoundary";
import {
  DracoCustomAvatar,
  ScholarCharacter3D,
  useGlobalCursor,
  type AvatarActionName,
  type CharacterChapter,
  type CursorRef,
  type PushState,
} from "@/components/three/ScholarCharacter3D";

export type StudioAtmosphere = "day" | "dusk" | "night";

function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);
  return isMobile;
}

/**
 * Procedural warm walnut/oak wood-grain CanvasTexture for realistic bookshelf surfaces
 */
function useWoodTexture() {
  return useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#6d4428";
    ctx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 2) {
      const wave = Math.sin(y * 0.045) * 14 + Math.cos(y * 0.13) * 6;
      const alpha = 0.06 + (Math.sin(y * 0.21) + 1) * 0.04;
      ctx.fillStyle =
        y % 6 === 0
          ? `rgba(42, 23, 12, ${alpha})`
          : `rgba(138, 92, 56, ${alpha})`;
      ctx.fillRect(0, y + wave * 0.1, 512, 2);
    }

    for (let i = 0; i < 45; i++) {
      const x = (i * 73) % 512;
      const y = (i * 41) % 512;
      ctx.fillStyle = "rgba(38, 20, 10, 0.14)";
      ctx.fillRect(x, y, 2, 90 + (i % 60));
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);
}

function FloatingBook({
  position,
  rotation,
  coverColor,
  title,
  cursor,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  coverColor: string;
  title: string;
  cursor: React.MutableRefObject<CursorRef>;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    ref.current.rotation.y = THREE.MathUtils.lerp(
      ref.current.rotation.y,
      rotation[1] + cursor.current.x * 0.16,
      0.06
    );
    ref.current.rotation.x = THREE.MathUtils.lerp(
      ref.current.rotation.x,
      rotation[0] - cursor.current.y * 0.1,
      0.06
    );
  });

  return (
    <Float speed={1.5} rotationIntensity={0.12} floatIntensity={0.3}>
      <group ref={ref} position={position} rotation={rotation}>
        {/* Hardcover Front & Back */}
        <mesh castShadow position={[0, 0, 0.04]}>
          <boxGeometry args={[0.42, 0.56, 0.02]} />
          <meshStandardMaterial color={coverColor} roughness={0.45} />
        </mesh>
        <mesh castShadow position={[0, 0, -0.04]}>
          <boxGeometry args={[0.42, 0.56, 0.02]} />
          <meshStandardMaterial color={coverColor} roughness={0.45} />
        </mesh>
        {/* Spine */}
        <mesh castShadow position={[-0.2, 0, 0]}>
          <boxGeometry args={[0.03, 0.56, 0.1]} />
          <meshStandardMaterial color={coverColor} roughness={0.4} />
        </mesh>
        {/* Cream Page Block */}
        <mesh position={[0.01, 0, 0]}>
          <boxGeometry args={[0.38, 0.52, 0.065]} />
          <meshStandardMaterial color="#f5f0e6" roughness={0.9} />
        </mesh>
        <Text
          position={[0.01, 0.04, 0.055]}
          fontSize={0.058}
          maxWidth={0.34}
          textAlign="center"
          color="#f8fafc"
          anchorX="center"
          anchorY="middle"
        >
          {title}
        </Text>
      </group>
    </Float>
  );
}

function FloatingNetworkCluster({
  position,
  cursor,
}: {
  position: [number, number, number];
  cursor: React.MutableRefObject<CursorRef>;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y =
      state.clock.elapsedTime * 0.25 + cursor.current.x * 0.25;
    ref.current.rotation.x = cursor.current.y * 0.15;
  });

  const nodes: [number, number, number][] = [
    [0, 0, 0],
    [-0.26, 0.22, 0.08],
    [0.26, 0.18, -0.1],
    [0.14, -0.24, 0.14],
    [-0.2, -0.18, -0.12],
  ];

  return (
    <Float speed={1.7} floatIntensity={0.28}>
      <group ref={ref} position={position}>
        {nodes.map((pos, idx) => (
          <mesh key={idx} castShadow position={pos}>
            <sphereGeometry args={[idx === 0 ? 0.085 : 0.055, 16, 16]} />
            <meshStandardMaterial
              color={idx === 0 ? "#1e4d6b" : idx % 2 === 0 ? "#67b7dc" : "#b45309"}
              roughness={0.25}
              metalness={0.4}
            />
          </mesh>
        ))}
        {/* Connecting edges from core to outer nodes */}
        {nodes.slice(1).map((pos, idx) => {
          const v = new THREE.Vector3(...pos);
          const len = v.length();
          const mid = v.clone().multiplyScalar(0.5);
          const q = new THREE.Quaternion().setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            v.clone().normalize()
          );
          return (
            <mesh
              key={`e-${idx}`}
              position={[mid.x, mid.y, mid.z]}
              quaternion={q}
            >
              <cylinderGeometry args={[0.01, 0.01, len, 8]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.3} />
            </mesh>
          );
        })}
      </group>
    </Float>
  );
}

function FloatingCodeSlate({
  position,
  rotation,
  cursor,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  cursor: React.MutableRefObject<CursorRef>;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    ref.current.rotation.y = THREE.MathUtils.lerp(
      ref.current.rotation.y,
      rotation[1] + cursor.current.x * 0.14,
      0.06
    );
  });

  return (
    <Float speed={1.4} floatIntensity={0.25}>
      <group ref={ref} position={position} rotation={rotation}>
        <RoundedBox castShadow args={[0.64, 0.44, 0.04]} radius={0.04}>
          <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.4} />
        </RoundedBox>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[0.56, 0.36]} />
          <meshStandardMaterial
            color="#0f172a"
            emissive="#1e4d6b"
            emissiveIntensity={0.45}
          />
        </mesh>
        <Text
          position={[0, 0.05, 0.03]}
          fontSize={0.11}
          color="#67b7dc"
          anchorX="center"
          anchorY="middle"
        >
          {"</>"}
        </Text>
        <Text
          position={[0, -0.09, 0.03]}
          fontSize={0.048}
          color="#cbd5e1"
          anchorX="center"
          anchorY="middle"
        >
          AI · SYSTEMS
        </Text>
      </group>
    </Float>
  );
}

function HeroProps({ cursor }: { cursor: React.MutableRefObject<CursorRef> }) {
  return (
    <group>
      {/* Sleek Circular Observatory Plinth under Akash's Feet (No Sofa Shapes) */}
      <group position={[0, -1.07, 0]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[0.92, 0.98, 0.06, 48]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.035, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.9, 0.015, 10, 64]} />
          <meshStandardMaterial color="#67b7dc" metalness={0.6} roughness={0.25} />
        </mesh>
      </group>

      {/* Meaningful Domain Props Floating Around Akash */}
      <FloatingBook
        position={[-1.45, 0.65, -0.55]}
        rotation={[0.15, 0.45, -0.1]}
        coverColor="#1e3a8a"
        title={"ML &\nMATH"}
        cursor={cursor}
      />
      <FloatingBook
        position={[1.55, 0.15, -0.65]}
        rotation={[0.12, -0.45, 0.08]}
        coverColor="#7f1d1d"
        title={"AI\nSYSTEMS"}
        cursor={cursor}
      />
      <FloatingCodeSlate
        position={[-1.35, 1.38, -1.05]}
        rotation={[0.15, 0.35, 0]}
        cursor={cursor}
      />
      <FloatingNetworkCluster position={[1.42, 1.08, -0.75]} cursor={cursor} />
    </group>
  );
}

function AboutDeskProps() {
  return (
    <group position={[-0.75, -0.98, -0.15]} rotation={[0, 0.45, 0]}>
      <mesh castShadow receiveShadow position={[-0.65, 0.72, 0.35]}>
        <boxGeometry args={[2.1, 0.06, 1.05]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.45} />
      </mesh>
      <mesh castShadow position={[-1.6, 0.35, -0.1]}>
        <boxGeometry args={[0.06, 0.72, 0.06]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
      <mesh castShadow position={[0.3, 0.35, -0.1]}>
        <boxGeometry args={[0.06, 0.72, 0.06]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>

      <group position={[-0.68, 1.15, 0.06]}>
        <mesh castShadow position={[0, -0.26, 0]}>
          <boxGeometry args={[0.12, 0.3, 0.08]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh castShadow>
          <boxGeometry args={[1.22, 0.58, 0.04]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[1.14, 0.5]} />
          <meshStandardMaterial
            color="#111827"
            emissive="#1e1b4b"
            emissiveIntensity={0.55}
          />
        </mesh>
        <mesh position={[-0.25, 0.08, 0.028]}>
          <planeGeometry args={[0.48, 0.04]} />
          <meshBasicMaterial color="#a78bfa" />
        </mesh>
        <mesh position={[-0.18, -0.02, 0.028]}>
          <planeGeometry args={[0.62, 0.04]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
        <mesh position={[-0.3, -0.12, 0.028]}>
          <planeGeometry args={[0.38, 0.04]} />
          <meshBasicMaterial color="#a3e635" />
        </mesh>
      </group>

      <mesh castShadow position={[-1.42, 0.83, 0.48]}>
        <cylinderGeometry args={[0.055, 0.05, 0.14, 16]} />
        <meshStandardMaterial color="#dc2626" roughness={0.3} />
      </mesh>

      <mesh position={[-0.65, 0.755, 0.56]}>
        <boxGeometry args={[0.85, 0.01, 0.34]} />
        <meshStandardMaterial
          color="#18181b"
          emissive="#6d28d9"
          emissiveIntensity={0.25}
        />
      </mesh>
    </group>
  );
}

function CraftsProps({ cursor }: { cursor: React.MutableRefObject<CursorRef> }) {
  return (
    <group>
      <FloatingCodeSlate
        position={[-1.05, 0.58, 0.12]}
        rotation={[0.08, 0.32, 0]}
        cursor={cursor}
      />
      <FloatingNetworkCluster position={[0.82, 0.86, -0.2]} cursor={cursor} />
      <FloatingBook
        position={[0.78, 0.05, 0.1]}
        rotation={[0.1, -0.35, 0.06]}
        coverColor="#0f766e"
        title={"EKTA\nNOTES"}
        cursor={cursor}
      />
    </group>
  );
}

function HorizonProps() {
  return (
    <group position={[0, -1.0, 0]}>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.5, 0.1]} />
        <meshStandardMaterial
          color="#1e4d6b"
          emissive="#67b7dc"
          emissiveIntensity={0.35}
        />
      </mesh>
      {/* Horizon Gate Arch ahead */}
      <group position={[1.85, 0.75, -0.4]} rotation={[0, -0.4, 0]}>
        <mesh castShadow>
          <torusGeometry args={[0.68, 0.04, 14, 48, Math.PI]} />
          <meshStandardMaterial color="#b45309" metalness={0.6} roughness={0.3} />
        </mesh>
        <Text position={[0, 0.82, 0]} fontSize={0.12} color="#1e4d6b">
          PHD 2027
        </Text>
      </group>
    </group>
  );
}

function ContactProps({ cursor }: { cursor: React.MutableRefObject<CursorRef> }) {
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ringRef.current) return;
    ringRef.current.rotation.z = state.clock.elapsedTime * 0.35;
    ringRef.current.rotation.y = cursor.current.x * 0.18;
  });
  return (
    <group position={[0, -1.07, 0]}>
      <mesh receiveShadow>
        <cylinderGeometry args={[0.92, 0.98, 0.06, 48]} />
        <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.3} />
      </mesh>
      <mesh ref={ringRef} position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.9, 0.018, 10, 64]} />
        <meshStandardMaterial color="#a3e635" metalness={0.5} roughness={0.25} />
      </mesh>
    </group>
  );
}

interface BookSpec {
  title: string;
  color: string;
  w: number;
  h: number;
  tilt?: number;
}

const CS_MATH_SHELVES: BookSpec[][] = [
  [
    { title: "LINEAR ALG", color: "#1e3a8a", w: 0.11, h: 0.31 },
    { title: "PROBABILITY", color: "#7f1d1d", w: 0.1, h: 0.29 },
    { title: "CALCULUS", color: "#14532d", w: 0.12, h: 0.32 },
    { title: "DISCRETE", color: "#92400e", w: 0.095, h: 0.27 },
    { title: "GRAPH THY", color: "#312e81", w: 0.105, h: 0.3 },
    { title: "OPTIMIZ.", color: "#3f3f46", w: 0.11, h: 0.28, tilt: -0.1 },
  ],
  [
    { title: "DEEP LEARN", color: "#4c1d95", w: 0.125, h: 0.32 },
    { title: "TRANSFORM", color: "#0f766e", w: 0.11, h: 0.3 },
    { title: "ALGORITHMS", color: "#991b1b", w: 0.13, h: 0.33 },
    { title: "FEDERATED", color: "#1e40af", w: 0.1, h: 0.28 },
    { title: "DISTRIB.SYS", color: "#365314", w: 0.115, h: 0.29, tilt: -0.08 },
  ],
  [
    { title: "COMP.VISION", color: "#155e75", w: 0.11, h: 0.31 },
    { title: "DATABASES", color: "#7c2d12", w: 0.12, h: 0.3 },
    { title: "OS DESIGN", color: "#1f2937", w: 0.11, h: 0.29 },
    { title: "SCIENTOMET", color: "#581c87", w: 0.105, h: 0.28 },
    { title: "COMPILERS", color: "#b45309", w: 0.1, h: 0.27, tilt: -0.12 },
  ],
];

function PushedBookshelf({
  pushStateRef,
  active,
}: {
  pushStateRef: React.MutableRefObject<PushState>;
  active: boolean;
}) {
  const shelfRef = useRef<THREE.Group>(null);
  const woodTex = useWoodTexture();
  const pushDirX = Math.sin(0.55);
  const pushDirZ = Math.cos(0.55);

  useFrame((_, delta) => {
    if (!active || !shelfRef.current) return;
    const p = pushStateRef.current.progress;
    const hm = pushStateRef.current.handMid;
    const forwardDist = 0.5 + p * 0.55;
    const targetX = hm.x + pushDirX * forwardDist;
    const targetZ = hm.z + pushDirZ * forwardDist;
    const k = 1 - Math.exp(-10 * delta);

    shelfRef.current.position.x = THREE.MathUtils.lerp(
      shelfRef.current.position.x,
      targetX,
      k
    );
    shelfRef.current.position.z = THREE.MathUtils.lerp(
      shelfRef.current.position.z,
      targetZ,
      k
    );
  });

  if (!active) return null;

  const woodColor = woodTex ? "#b88a64" : "#6d4428";

  return (
    <group
      ref={shelfRef}
      position={[0.45, -0.34, 0.68]}
      rotation={[0, 0.55 - Math.PI / 2, 0]}
    >
      <mesh castShadow receiveShadow position={[0, 0.04, -0.19]}>
        <boxGeometry args={[1.08, 1.44, 0.04]} />
        <meshStandardMaterial
          map={woodTex ?? undefined}
          color={woodColor}
          roughness={0.72}
          metalness={0.04}
        />
      </mesh>
      <mesh castShadow receiveShadow position={[-0.52, 0.04, 0]}>
        <boxGeometry args={[0.05, 1.44, 0.42]} />
        <meshStandardMaterial
          map={woodTex ?? undefined}
          color={woodColor}
          roughness={0.68}
          metalness={0.05}
        />
      </mesh>
      <mesh castShadow receiveShadow position={[0.52, 0.04, 0]}>
        <boxGeometry args={[0.05, 1.44, 0.42]} />
        <meshStandardMaterial
          map={woodTex ?? undefined}
          color={woodColor}
          roughness={0.68}
          metalness={0.05}
        />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 0.74, 0]}>
        <boxGeometry args={[1.14, 0.06, 0.46]} />
        <meshStandardMaterial
          map={woodTex ?? undefined}
          color={woodColor}
          roughness={0.62}
          metalness={0.06}
        />
      </mesh>
      {[-0.64, -0.38, 0.04, 0.36].map((yPos, idx) => (
        <mesh key={idx} castShadow receiveShadow position={[0, yPos, 0]}>
          <boxGeometry args={[1.04, idx === 0 ? 0.08 : 0.036, 0.4]} />
          <meshStandardMaterial
            map={woodTex ?? undefined}
            color={woodColor}
            roughness={0.66}
            metalness={0.05}
          />
        </mesh>
      ))}

      {CS_MATH_SHELVES.map((bay, bayIdx) => {
        const baseY = bayIdx === 0 ? 0.38 : bayIdx === 1 ? 0.06 : -0.36;
        let cursorX = -0.44;
        return bay.map((book) => {
          const x = cursorX + book.w / 2;
          cursorX += book.w + 0.018;
          return (
            <group
              key={book.title}
              position={[x, baseY + book.h / 2, 0.02]}
              rotation={[0, 0, book.tilt ?? 0]}
            >
              <RoundedBox castShadow args={[book.w, book.h, 0.28]} radius={0.012}>
                <meshStandardMaterial color={book.color} roughness={0.55} />
              </RoundedBox>
              <mesh position={[0, book.h / 2 - 0.004, 0]}>
                <boxGeometry args={[book.w * 0.78, 0.01, 0.26]} />
                <meshStandardMaterial color="#f5f0e6" roughness={0.9} />
              </mesh>
              <Text
                position={[0, 0, 0.145]}
                rotation={[0, 0, Math.PI / 2]}
                fontSize={0.034}
                color="#f8fafc"
                anchorX="center"
                anchorY="middle"
              >
                {book.title}
              </Text>
            </group>
          );
        });
      })}
    </group>
  );
}

function StageRig({
  chapter,
  avatarGlbUrl,
  actionOverride,
  isScrolling,
  isMobile,
  cursor,
}: {
  chapter: CharacterChapter;
  avatarGlbUrl: string | null;
  actionOverride?: AvatarActionName | null;
  isScrolling: boolean;
  isMobile: boolean;
  cursor: React.MutableRefObject<CursorRef>;
}) {
  const stageGroup = useRef<THREE.Group>(null);
  const pushStateRef = useRef<PushState>({
    active: false,
    progress: 0,
    handMid: new THREE.Vector3(0.18, -0.05, 0.35),
  });
  const isPushActive =
    actionOverride === "push" || (!actionOverride && chapter === "work");

  useFrame((state) => {
    const targetCharX = isMobile
      ? chapter === "work"
        ? -0.35
        : 0
      : chapter === "hero"
      ? -0.25
      : chapter === "about"
      ? -0.95
      : chapter === "crafts"
      ? -0.95
      : chapter === "work"
      ? -1.3
      : chapter === "horizon"
      ? -1.05
      : 1.05;

    if (stageGroup.current) {
      stageGroup.current.position.x = THREE.MathUtils.lerp(
        stageGroup.current.position.x,
        targetCharX,
        0.08
      );
    }

    const baseCamY = isMobile ? 0.35 : 0.42;
    const baseCamZ = isMobile ? 5.65 : 4.45;
    const lookY = isMobile ? -0.68 : 0.02;

    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      cursor.current.x * 0.18,
      0.05
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      baseCamY + cursor.current.y * 0.12,
      0.05
    );
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      baseCamZ,
      0.08
    );
    state.camera.lookAt(0, lookY, 0);
  });

  return (
    <group ref={stageGroup}>
      <Suspense
        fallback={
          <Html center>
            <span className="font-mono text-xs text-ink-muted">Loading 3D Akash...</span>
          </Html>
        }
      >
        {avatarGlbUrl ? (
          <DracoCustomAvatar
            url={avatarGlbUrl}
            cursor={cursor}
            chapter={chapter}
            actionOverride={actionOverride}
            isScrolling={isScrolling}
            pushStateRef={pushStateRef}
          />
        ) : (
          <ScholarCharacter3D chapter={chapter} cursor={cursor} />
        )}
      </Suspense>

      {chapter === "hero" && <HeroProps cursor={cursor} />}
      {chapter === "about" && <AboutDeskProps />}
      {chapter === "crafts" && <CraftsProps cursor={cursor} />}
      <PushedBookshelf pushStateRef={pushStateRef} active={isPushActive} />
      {chapter === "horizon" && <HorizonProps />}
      {chapter === "contact" && <ContactProps cursor={cursor} />}
    </group>
  );
}

export function Home3DStage({
  chapter,
  avatarGlbUrl,
  avatarFallbackUrl,
  actionOverride,
  isScrolling = false,
  atmosphere,
}: {
  chapter: CharacterChapter;
  avatarGlbUrl: string | null;
  avatarFallbackUrl?: string | null;
  actionOverride?: AvatarActionName | null;
  isScrolling?: boolean;
  atmosphere: StudioAtmosphere;
}) {
  const cursor = useGlobalCursor();
  const isMobile = useIsMobileViewport();
  const [webglOk, setWebglOk] = useState<boolean | null>(null);

  useEffect(() => {
    setWebglOk(isWebGLAvailable());
  }, []);

  const bgColor =
    atmosphere === "night"
      ? "#0c0f14"
      : atmosphere === "dusk"
      ? "#e4dfd7"
      : "#f3f2ee";

  const fallback = (
    <div className="flex h-full w-full items-center justify-center">
      {avatarFallbackUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatarFallbackUrl}
          alt="Akash Chaurasia"
          className="h-36 w-36 rounded-full border-2 border-accent/40 object-cover shadow-lg"
        />
      ) : (
        <div className="flex h-28 w-28 items-center justify-center rounded-full border border-accent/30 bg-accent-soft font-editorial text-3xl font-semibold text-accent">
          AC
        </div>
      )}
    </div>
  );

  if (webglOk === false) return fallback;

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.42, 4.45], fov: 40 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={[bgColor]} />
        <ambientLight intensity={atmosphere === "night" ? 0.68 : 0.96} />
        <directionalLight
          castShadow
          position={[4, 6, 4]}
          intensity={atmosphere === "night" ? 1.1 : 1.45}
          shadow-mapSize={[1024, 1024]}
        />
        <pointLight
          position={[-4, 2, 3]}
          intensity={0.55}
          color={atmosphere === "night" ? "#67b7dc" : "#a78bfa"}
        />

        <StageRig
          chapter={chapter}
          avatarGlbUrl={avatarGlbUrl}
          actionOverride={actionOverride}
          isScrolling={isScrolling}
          isMobile={isMobile}
          cursor={cursor}
        />

        <ContactShadows
          position={[0, -1.04, 0]}
          opacity={atmosphere === "night" ? 0.45 : 0.25}
          scale={10}
          blur={2.4}
          far={4}
        />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
