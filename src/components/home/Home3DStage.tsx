"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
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
  type PullState,
} from "@/components/three/ScholarCharacter3D";

export type StudioAtmosphere = "day" | "dusk" | "night";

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
        {/* Keycap Base */}
        <RoundedBox
          castShadow
          receiveShadow
          args={[size, size * 0.56, size]}
          radius={0.14}
          smoothness={4}
        >
          <meshStandardMaterial color={color} roughness={0.38} metalness={0.08} />
        </RoundedBox>
        {/* Keycap Top Dish */}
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
      {/* Low Studio Keycap Platform under Character Feet */}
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

      {/* Floating Mechanical Keycaps */}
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
    <group position={[-0.7, -0.98, -0.15]} rotation={[0, 0.45, 0]}>
      {/* Desk Top */}
      <mesh castShadow receiveShadow position={[-0.65, 0.72, 0.35]}>
        <boxGeometry args={[2.1, 0.06, 1.05]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.45} />
      </mesh>
      {/* Desk Legs */}
      <mesh castShadow position={[-1.6, 0.35, -0.1]}>
        <boxGeometry args={[0.06, 0.72, 0.06]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
      <mesh castShadow position={[0.3, 0.35, -0.1]}>
        <boxGeometry args={[0.06, 0.72, 0.06]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>

      {/* Ultrawide Monitor */}
      <group position={[-0.68, 1.15, 0.06]}>
        <mesh castShadow position={[0, -0.26, 0]}>
          <boxGeometry args={[0.12, 0.3, 0.08]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh castShadow>
          <boxGeometry args={[1.22, 0.58, 0.04]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} />
        </mesh>
        {/* Code Screen */}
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

      {/* Red Coffee Mug */}
      <mesh castShadow position={[-1.42, 0.83, 0.48]}>
        <cylinderGeometry args={[0.055, 0.05, 0.14, 16]} />
        <meshStandardMaterial color="#dc2626" roughness={0.3} />
      </mesh>

      {/* RGB Desk Mat */}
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
      {/* Code Emblem </> */}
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

      {/* AI / Science Node */}
      <Float speed={2.1} floatIntensity={0.45}>
        <mesh castShadow position={[0.75, 0.9, -0.25]}>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial color="#a3e635" roughness={0.25} metalness={0.2} />
        </mesh>
      </Float>

      {/* Motion Play Badge */}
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
      {/* Glowing Purple Path Ribbon */}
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

const PROFILE_CARDS = [
  {
    tag: "NIT Delhi · 9.15 CGPA",
    title: "M.Tech CSE Researcher",
    body: "Teaching Assistant for Deep Learning labs, Summer Intern Mentor, and Edge Computing curriculum author.",
    href: "/about",
    cta: "About & Teaching",
  },
  {
    tag: "GATE 2025 CS",
    title: "Score 605 · AIR 3050",
    body: "B.Tech IT (8.75 GPA) foundation advancing into trustworthy AI, Federated Learning, and ITS.",
    href: "/education",
    cta: "Education Path",
  },
  {
    tag: "Publications & Ekta",
    title: "IJSREM 2026 + 4 Drafts",
    body: "Published 'LLM as Agents' alongside manuscripts in ITS scientometrics, EV thermal management, and YOLOv8-EMA-P2.",
    href: "/publications",
    cta: "Read Papers",
  },
  {
    tag: "Target: July 2027",
    title: "Full-Time PhD Applicant",
    body: "Open to PhD supervision & Pre-Doc/RA collaborations across IISc, IITs, and IIITs.",
    href: "/cv",
    cta: "View Live CV",
  },
];

function PullableProfileDisplay({
  pullStateRef,
  active,
  cursor,
}: {
  pullStateRef: React.MutableRefObject<PullState>;
  active: boolean;
  cursor: React.MutableRefObject<CursorRef>;
}) {
  const crateRef = useRef<THREE.Group>(null);
  const leftStrapRef = useRef<THREE.Mesh>(null);
  const rightStrapRef = useRef<THREE.Mesh>(null);
  const [cardIdx, setCardIdx] = useState(0);

  const upAxis = useRef(new THREE.Vector3(0, 1, 0));
  const tmpDir = useRef(new THREE.Vector3());
  const tmpMid = useRef(new THREE.Vector3());
  const tmpAnchor = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    if (!active || !crateRef.current) return;
    const p = pullStateRef.current.progress;
    // As Akash pulls, the interactive profile slab drags smoothly inward from x=1.75 to x=0.95
    const targetX = THREE.MathUtils.lerp(1.75, 0.95, Math.min(p * 1.15, 1));
    const targetZ = THREE.MathUtils.lerp(0.65, 0.42, Math.min(p * 1.15, 1));
    const k = 1 - Math.exp(-8 * delta);

    crateRef.current.position.x = THREE.MathUtils.lerp(
      crateRef.current.position.x,
      targetX,
      k
    );
    crateRef.current.position.z = THREE.MathUtils.lerp(
      crateRef.current.position.z,
      targetZ,
      k
    );
    crateRef.current.rotation.y = THREE.MathUtils.lerp(
      crateRef.current.rotation.y,
      -0.24 + cursor.current.x * 0.08,
      0.08
    );

    const updateStrap = (
      mesh: THREE.Mesh | null,
      hand: THREE.Vector3,
      yOffset: number
    ) => {
      if (!mesh || !crateRef.current) return;
      tmpAnchor.current.set(
        crateRef.current.position.x - 0.56,
        crateRef.current.position.y + 0.02 + yOffset,
        crateRef.current.position.z + 0.04
      );
      tmpDir.current.subVectors(tmpAnchor.current, hand);
      const len = Math.max(tmpDir.current.length(), 0.01);
      tmpMid.current.addVectors(hand, tmpAnchor.current).multiplyScalar(0.5);
      mesh.position.copy(tmpMid.current);
      mesh.scale.set(1, len, 1);
      mesh.quaternion.setFromUnitVectors(
        upAxis.current,
        tmpDir.current.normalize()
      );
    };

    updateStrap(leftStrapRef.current, pullStateRef.current.leftHand, 0.08);
    updateStrap(rightStrapRef.current, pullStateRef.current.rightHand, -0.08);
  });

  if (!active) return null;
  const card = PROFILE_CARDS[cardIdx % PROFILE_CARDS.length]!;

  return (
    <group>
      <mesh ref={leftStrapRef}>
        <cylinderGeometry args={[0.012, 0.012, 1, 8]} />
        <meshStandardMaterial color="#6d28d9" roughness={0.35} />
      </mesh>
      <mesh ref={rightStrapRef}>
        <cylinderGeometry args={[0.012, 0.012, 1, 8]} />
        <meshStandardMaterial color="#a3e635" roughness={0.35} />
      </mesh>

      <group ref={crateRef} position={[1.75, -0.35, 0.65]} rotation={[0, -0.24, 0]}>
        {/* 3D Sleek Frame */}
        <RoundedBox castShadow receiveShadow args={[1.38, 0.98, 0.12]} radius={0.07}>
          <meshStandardMaterial color="#18181b" roughness={0.35} metalness={0.3} />
        </RoundedBox>
        {/* Grip Handle Bar */}
        <mesh position={[-0.72, 0.02, 0.02]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 0.36, 12]} />
          <meshStandardMaterial color="#a3e635" metalness={0.6} roughness={0.25} />
        </mesh>

        {/* Interactive Profile Content Mounted on the Pulled 3D Plaque */}
        <Html
          transform
          position={[0, 0, 0.07]}
          distanceFactor={2.6}
          style={{ width: "310px" }}
        >
          <div className="select-none rounded-2xl border border-slate-700/80 bg-slate-950/95 p-4 text-left text-slate-100 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-violet-500/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-violet-300">
                {card.tag}
              </span>
              <div className="flex gap-1">
                {PROFILE_CARDS.map((c, idx) => (
                  <button
                    key={c.tag}
                    type="button"
                    onClick={() => setCardIdx(idx)}
                    aria-label={`Profile highlight ${idx + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      idx === cardIdx ? "w-5 bg-lime-400" : "w-2 bg-slate-600"
                    }`}
                  />
                ))}
              </div>
            </div>

            <p className="mt-2 font-serif text-base font-semibold text-white">
              {card.title}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
              {card.body}
            </p>

            <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-2.5">
              <a
                href={card.href}
                className="rounded-full bg-lime-400 px-3 py-1 text-[10px] font-bold text-slate-950 hover:bg-lime-300"
              >
                {card.cta} →
              </a>
              <button
                type="button"
                onClick={() => setCardIdx((i) => (i + 1) % PROFILE_CARDS.length)}
                className="font-mono text-[10px] text-slate-400 hover:text-white"
              >
                Next card ↻
              </button>
            </div>
          </div>
        </Html>
      </group>
    </group>
  );
}

function StageRig({
  chapter,
  avatarGlbUrl,
  actionOverride,
  isScrolling,
  cursor,
}: {
  chapter: CharacterChapter;
  avatarGlbUrl: string | null;
  actionOverride?: AvatarActionName | null;
  isScrolling: boolean;
  cursor: React.MutableRefObject<CursorRef>;
}) {
  const stageGroup = useRef<THREE.Group>(null);
  const pullStateRef = useRef<PullState>({
    active: false,
    progress: 0,
    leftHand: new THREE.Vector3(0.15, -0.1, 0.25),
    rightHand: new THREE.Vector3(-0.15, -0.1, 0.25),
  });
  const isPullActive =
    actionOverride === "push" || (!actionOverride && chapter === "work");

  useFrame((state) => {
    // Smooth camera & character horizontal placement per chapter (matching screencast framing)
    const targetCharX =
      chapter === "hero"
        ? -0.25
        : chapter === "about"
        ? -0.75
        : chapter === "crafts" || chapter === "research"
        ? -0.35
        : chapter === "work"
        ? -1.45
        : chapter === "path"
        ? -0.9
        : 1.05; // contact sits on right

    if (stageGroup.current) {
      stageGroup.current.position.x = THREE.MathUtils.lerp(
        stageGroup.current.position.x,
        targetCharX,
        0.08
      );
    }

    // Subtle pointer camera parallax
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      cursor.current.x * 0.22,
      0.05
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      0.38 + cursor.current.y * 0.14,
      0.05
    );
    state.camera.lookAt(0, 0.02, 0);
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
            pullStateRef={pullStateRef}
          />
        ) : (
          <ScholarCharacter3D chapter={chapter} cursor={cursor} />
        )}
      </Suspense>

      <PullableProfileDisplay
        pullStateRef={pullStateRef}
        active={isPullActive}
        cursor={cursor}
      />

      {chapter === "hero" && <HeroProps cursor={cursor} />}
      {chapter === "about" && <AboutDeskProps />}
      {chapter === "crafts" && <CraftsProps cursor={cursor} />}
      {chapter === "research" && <ResearchProps cursor={cursor} />}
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
        camera={{ position: [0, 0.45, 4.6], fov: 40 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={[bgColor]} />
        <ambientLight intensity={atmosphere === "night" ? 0.65 : 0.95} />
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
