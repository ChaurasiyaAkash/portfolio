"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Html, OrbitControls, useGLTF } from "@react-three/drei";
import type * as THREE from "three";
import { isWebGLAvailable } from "@/lib/three/webgl";
import { WebGLErrorBoundary } from "@/components/three/WebGLErrorBoundary";

function DracoAvatarModel({ url }: { url: string }) {
  const { scene } = useGLTF(url, true);
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y =
        Math.sin(state.clock.elapsedTime * 0.4) * 0.22 +
        state.pointer.x * 0.25;
      groupRef.current.rotation.x = state.pointer.y * 0.1;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.8, 0]}>
      <primitive object={scene} scale={1.15} />
    </group>
  );
}

function ObservatoryCore() {
  const outerRing = useRef<THREE.Mesh>(null);
  const innerRing = useRef<THREE.Mesh>(null);
  const coreMesh = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (outerRing.current) {
      outerRing.current.rotation.z += delta * 0.22;
      outerRing.current.rotation.x = 0.55 + state.pointer.y * 0.18;
      outerRing.current.rotation.y = state.pointer.x * 0.22;
    }
    if (innerRing.current) {
      innerRing.current.rotation.y -= delta * 0.35;
      innerRing.current.rotation.x = -0.4 + state.pointer.y * 0.12;
    }
    if (coreMesh.current) {
      coreMesh.current.rotation.y += delta * 0.3;
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={0.2} floatIntensity={0.45}>
      <group>
        <mesh ref={coreMesh}>
          <icosahedronGeometry args={[0.72, 1]} />
          <meshStandardMaterial
            color="#1e4d6b"
            roughness={0.25}
            metalness={0.65}
          />
        </mesh>

        <mesh>
          <icosahedronGeometry args={[0.76, 1]} />
          <meshBasicMaterial
            color="#67b7dc"
            wireframe
            transparent
            opacity={0.45}
          />
        </mesh>

        <mesh ref={outerRing}>
          <torusGeometry args={[1.38, 0.035, 16, 72]} />
          <meshStandardMaterial
            color="#67b7dc"
            metalness={0.7}
            roughness={0.25}
          />
        </mesh>

        <mesh ref={innerRing}>
          <torusGeometry args={[1.08, 0.025, 16, 64]} />
          <meshStandardMaterial
            color="#b45309"
            metalness={0.75}
            roughness={0.3}
          />
        </mesh>
      </group>
    </Float>
  );
}

function StaticFallback({
  name,
  avatarFallbackUrl,
}: {
  name: string;
  avatarFallbackUrl: string | null;
}) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
      {avatarFallbackUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatarFallbackUrl}
          alt={name}
          className="h-28 w-28 rounded-full border border-border object-cover"
        />
      ) : (
        <div className="flex h-24 w-24 items-center justify-center rounded-full border border-accent/40 bg-accent-soft font-editorial text-2xl font-semibold text-accent">
          AC
        </div>
      )}
      <p className="mt-3 font-editorial text-base font-semibold text-ink">
        {name}
      </p>
      <p className="mt-1 font-mono text-[11px] text-ink-muted">
        Observatory Static Fallback
      </p>
    </div>
  );
}

export function HeroObservatoryCanvas({
  avatarGlbUrl,
  avatarFallbackUrl,
  name,
}: {
  avatarGlbUrl: string | null;
  avatarFallbackUrl: string | null;
  name: string;
}) {
  const [webglOk, setWebglOk] = useState<boolean | null>(null);

  useEffect(() => {
    setWebglOk(isWebGLAvailable());
  }, []);

  const fallback = (
    <StaticFallback name={name} avatarFallbackUrl={avatarFallbackUrl} />
  );

  if (webglOk === false) {
    return fallback;
  }

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.3, 4.1], fov: 42 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.75} />
        <directionalLight position={[4, 6, 4]} intensity={1.3} />
        <pointLight position={[-4, -2, 2]} intensity={0.6} color="#67b7dc" />
        <Suspense
          fallback={
            <Html center>
              <span className="font-mono text-xs text-ink-muted">
                Loading 3D Observatory...
              </span>
            </Html>
          }
        >
          {avatarGlbUrl ? (
            <DracoAvatarModel url={avatarGlbUrl} />
          ) : (
            <ObservatoryCore />
          )}
        </Suspense>
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={(2 * Math.PI) / 3}
        />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
