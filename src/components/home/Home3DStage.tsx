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

    // Base warm walnut tone
    ctx.fillStyle = "#6d4428";
    ctx.fillRect(0, 0, 512, 512);

    // Subtle organic wood grain fibers
    for (let y = 0; y < 512; y += 2) {
      const wave = Math.sin(y * 0.045) * 14 + Math.cos(y * 0.13) * 6;
      const alpha = 0.06 + ((Math.sin(y * 0.21) + 1) * 0.04);
      ctx.fillStyle = y % 6 === 0 ? `rgba(42, 23, 12, ${alpha})` : `rgba(138, 92, 56, ${alpha})`;
      ctx.fillRect(0, y + wave * 0.1, 512, 2);
    }

    // Subtle vertical plank seams & grain streaks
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

function Keycap3D({
  position,
  rotation = [0, 0, 0],
  color,
  textColor = "#111827",
  label,
  size = 0.9,
  cursor,
  floatSpeed = 1.4,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  textColor?: string;
  label: string;
  size?: number;
  cursor: React.MutableRefObject<CursorRef>;
  floatSpeed?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    ref.current.rotation.y = THREE.MathUtils.lerp(
      ref.current.rotation.y,
      rotation[1] + cursor.current.x * 0.14,
      0.06
    );
    ref.current.rotation.x = THREE.MathUtils.lerp(
      ref.current.rotation.x,
      rotation[0] - cursor.current.y * 0.1,
      0.06
    );
  });

  return (
    <Float speed={floatSpeed} rotationIntensity={0.12} floatIntensity={0.35}>
      <group ref={ref} position={position} rotation={rotation}>
        <RoundedBox
          castShadow
          receiveShadow
          args={[size, size * 0.56, size]}
          radius={0.14}
          smoothness={4}
        >
          <meshStandardMaterial color={color} roughness={0.38} metalness={0.08} />
        </RoundedBox>
        <RoundedBox
          castShadow
          position={[0, size * 0.28, 0]}
          args={[size * 0.78, size * 0.12, size * 0.78]}
          radius={0.08}
          smoothness={4}
        >
          <meshStandardMaterial color={color} roughness={0.32} metalness={0.05} />
        </RoundedBox>
        <Text
          position={[-size * 0.22, size * 0.35, -size * 0.18]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={size * 0.22}
          color={textColor}
          anchorX="center"
          anchorY="middle"
        >
          {label}
        </Text>
      </group>
    </Float>
  );
}

function HeroProps({ cursor }: { cursor: React.MutableRefObject<CursorRef> }) {
  return (
    <group>
      <group position={[0, -1.18, 0]}>
        <RoundedBox
          castShadow
          receiveShadow
          args={[1.85, 0.24, 1.75]}
          radius={0.1}
          smoothness={4}
        >
          <meshStandardMaterial color="#6d28d9" roughness={0.32} metalness={0.1} />
        </RoundedBox>
        <RoundedBox
          receiveShadow
          position={[0, 0.12, 0]}
          args={[1.55, 0.06, 1.45]}
          radius={0.04}
          smoothness={4}
        >
          <meshStandardMaterial color="#7c3aed" roughness={0.28} />
        </RoundedBox>
      </group>

      <Keycap3D
        position={[-1.75, 0.85, -0.7]}
        rotation={[0.35, 0.4, -0.25]}
        color="#18181b"
        textColor="#f8fafc"
        label="A"
        size={0.82}
        cursor={cursor}
      />
      <Keycap3D
        position={[-1.35, 1.55, -1.6]}
        rotation={[0.45, 0.25, 0.15]}
        color="#f3f0ea"
        textColor="#18181b"
        label="K"
        size={0.74}
        cursor={cursor}
        floatSpeed={1.7}
      />
      <Keycap3D
        position={[1.75, 0.72, -0.9]}
        rotation={[0.3, -0.42, 0.2]}
        color="#f3f0ea"
        textColor="#18181b"
        label="A"
        size={0.86}
        cursor={cursor}
        floatSpeed={1.2}
      />
      <Keycap3D
        position={[2.05, 1.55, -1.7]}
        rotation={[0.4, -0.28, -0.18]}
        color="#a3e635"
        textColor="#18181b"
        label="S"
        size={0.72}
        cursor={cursor}
        floatSpeed={1.9}
      />
      <Keycap3D
        position={[0.85, -0.55, -1.9]}
        rotation={[0.25, -0.2, 0.1]}
        color="#f3f0ea"
        textColor="#18181b"
        label="H"
        size={0.68}
        cursor={cursor}
        floatSpeed={1.5}
      />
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
        <meshStandardMaterial color="#18181b" emissive="#6d28d9" emissiveIntensity={0.25} />
      </mesh>
    </group>
  );
}

function CraftsProps({ cursor }: { cursor: React.MutableRefObject<CursorRef> }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!group.current) return;
    group.current.position.y = Math.sin(state.clock.elapsedTime * 1.4) * 0.08;
    group.current.rotation.y = cursor.current.x * 0.15;
  });

  return (
    <group ref={group}>
      <Float speed={1.8} floatIntensity={0.4}>
        <group position={[-1.05, 0.55, 0.15]}>
          <RoundedBox castShadow args={[0.62, 0.44, 0.1]} radius={0.08}>
            <meshStandardMaterial color="#6d28d9" roughness={0.3} />
          </RoundedBox>
          <Text position={[0, 0, 0.06]} fontSize={0.18} color="#ffffff">
            {"</>"}
          </Text>
        </group>
      </Float>
      <Float speed={2.1} floatIntensity={0.45}>
        <mesh castShadow position={[0.75, 0.9, -0.25]}>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial color="#a3e635" roughness={0.25} metalness={0.2} />
        </mesh>
      </Float>
      <Float speed={1.5} floatIntensity={0.35}>
        <mesh castShadow position={[0.58, 0.25, 0.25]} rotation={[0, -0.4, 0.2]}>
          <torusGeometry args={[0.18, 0.055, 14, 32]} />
          <meshStandardMaterial color="#ec4899" roughness={0.3} />
        </mesh>
      </Float>
    </group>
  );
}

function ResearchProps({ cursor }: { cursor: React.MutableRefObject<CursorRef> }) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!group.current) return;
    group.current.rotation.y = THREE.MathUtils.lerp(
      group.current.rotation.y,
      cursor.current.x * 0.18,
      0.08
    );
  });

  return (
    <group ref={group}>
      <Float speed={1.6} floatIntensity={0.35}>
        <mesh castShadow position={[-0.95, 0.85, 0.1]}>
          <icosahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.25} metalness={0.3} />
        </mesh>
      </Float>
      <Float speed={2.0} floatIntensity={0.4}>
        <mesh castShadow position={[-0.55, 1.35, -0.2]}>
          <sphereGeometry args={[0.16, 20, 20]} />
          <meshStandardMaterial color="#8b5cf6" roughness={0.3} />
        </mesh>
      </Float>
      <Float speed={1.8} floatIntensity={0.45}>
        <RoundedBox castShadow position={[0.85, 0.72, 0.05]} args={[0.36, 0.36, 0.36]} radius={0.08}>
          <meshStandardMaterial color="#10b981" roughness={0.3} />
        </RoundedBox>
      </Float>
      <Float speed={1.5} floatIntensity={0.3}>
        <mesh castShadow position={[0.45, 1.3, -0.25]}>
          <coneGeometry args={[0.18, 0.38, 16]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.35} />
        </mesh>
      </Float>
    </group>
  );
}

function PathProps() {
  return (
    <group position={[0, -1.0, 0]}>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 0.12]} />
        <meshStandardMaterial color="#6d28d9" emissive="#6d28d9" emissiveIntensity={0.35} />
      </mesh>
      {[-2.2, -0.7, 0.8, 2.3].map((x, idx) => (
        <group key={x} position={[x, 0.45, -0.6]}>
          <mesh castShadow rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.35, 0.35, 0.08]} />
            <meshStandardMaterial
              color={idx === 3 ? "#a3e635" : idx === 2 ? "#ec4899" : "#6d28d9"}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[0, -0.28, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.36, 10]} />
            <meshStandardMaterial color="#94a3b8" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function ContactProps({ cursor }: { cursor: React.MutableRefObject<CursorRef> }) {
  const seatRef = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!seatRef.current) return;
    seatRef.current.rotation.y = THREE.MathUtils.lerp(
      seatRef.current.rotation.y,
      cursor.current.x * 0.12,
      0.06
    );
  });
  return (
    <group ref={seatRef} position={[0, -1.18, 0]}>
      <RoundedBox castShadow receiveShadow args={[1.85, 0.24, 1.65]} radius={0.1}>
        <meshStandardMaterial color="#a3e635" roughness={0.35} />
      </RoundedBox>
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
  // Top shelf: Mathematics & Foundations
  [
    { title: "LINEAR ALG", color: "#1e3a8a", w: 0.11, h: 0.31 },
    { title: "PROBABILITY", color: "#7f1d1d", w: 0.1, h: 0.29 },
    { title: "CALCULUS", color: "#14532d", w: 0.12, h: 0.32 },
    { title: "DISCRETE", color: "#92400e", w: 0.095, h: 0.27 },
    { title: "GRAPH THY", color: "#312e81", w: 0.105, h: 0.3 },
    { title: "OPTIMIZ.", color: "#3f3f46", w: 0.11, h: 0.28, tilt: -0.1 },
  ],
  // Middle shelf: AI, ML & Systems
  [
    { title: "DEEP LEARN", color: "#4c1d95", w: 0.125, h: 0.32 },
    { title: "TRANSFORM", color: "#0f766e", w: 0.11, h: 0.3 },
    { title: "ALGORITHMS", color: "#991b1b", w: 0.13, h: 0.33 },
    { title: "FEDERATED", color: "#1e40af", w: 0.1, h: 0.28 },
    { title: "DISTRIB.SYS", color: "#365314", w: 0.115, h: 0.29, tilt: -0.08 },
  ],
  // Bottom shelf: Vision, DB & Scientometrics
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
    // Bookshelf sits directly in front of Akash's palms and slides forward as he pushes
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
      {/* Back Panel */}
      <mesh castShadow receiveShadow position={[0, 0.04, -0.19]}>
        <boxGeometry args={[1.08, 1.44, 0.04]} />
        <meshStandardMaterial
          map={woodTex ?? undefined}
          color={woodColor}
          roughness={0.72}
          metalness={0.04}
        />
      </mesh>
      {/* Left Side Wall */}
      <mesh castShadow receiveShadow position={[-0.52, 0.04, 0]}>
        <boxGeometry args={[0.05, 1.44, 0.42]} />
        <meshStandardMaterial
          map={woodTex ?? undefined}
          color={woodColor}
          roughness={0.68}
          metalness={0.05}
        />
      </mesh>
      {/* Right Side Wall */}
      <mesh castShadow receiveShadow position={[0.52, 0.04, 0]}>
        <boxGeometry args={[0.05, 1.44, 0.42]} />
        <meshStandardMaterial
          map={woodTex ?? undefined}
          color={woodColor}
          roughness={0.68}
          metalness={0.05}
        />
      </mesh>
      {/* Top Crown Shelf */}
      <mesh castShadow receiveShadow position={[0, 0.74, 0]}>
        <boxGeometry args={[1.14, 0.06, 0.46]} />
        <meshStandardMaterial
          map={woodTex ?? undefined}
          color={woodColor}
          roughness={0.62}
          metalness={0.06}
        />
      </mesh>
      {/* Bottom Plinth & Inner Shelf Planks */}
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

      {/* CS & Mathematics Books on All 3 Bays */}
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
              {/* Book Cover */}
              <RoundedBox castShadow args={[book.w, book.h, 0.28]} radius={0.012}>
                <meshStandardMaterial color={book.color} roughness={0.55} />
              </RoundedBox>
              {/* Paper Pages Edge (Top & Front Inset) */}
              <mesh position={[0, book.h / 2 - 0.004, 0]}>
                <boxGeometry args={[book.w * 0.78, 0.01, 0.26]} />
                <meshStandardMaterial color="#f5f0e6" roughness={0.9} />
              </mesh>
              {/* Spine Gold/Cream Title */}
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
    // Responsive framing: center cleanly in upper half on mobile, left-balanced split on desktop
    const targetCharX = isMobile
      ? chapter === "work"
        ? -0.35
        : 0
      : chapter === "hero"
      ? -0.35
      : chapter === "about"
      ? -0.95
      : chapter === "crafts" || chapter === "research"
      ? -0.95
      : chapter === "work"
      ? -1.3
      : chapter === "path"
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
      {chapter === "research" && <ResearchProps cursor={cursor} />}
      <PushedBookshelf pushStateRef={pushStateRef} active={isPushActive} />
      {chapter === "path" && <PathProps />}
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
