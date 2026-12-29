"use client";

import React, { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, useGLTF } from "@react-three/drei";
import * as THREE from "three";

export type CharacterChapter =
  | "hero"
  | "about"
  | "crafts"
  | "research"
  | "work"
  | "path"
  | "contact";

export interface CursorRef {
  x: number;
  y: number;
}

export function useGlobalCursor(): React.MutableRefObject<CursorRef> {
  const cursor = useRef<CursorRef>({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
      cursor.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      cursor.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return cursor;
}

export function DracoCustomAvatar({
  url,
  cursor,
  chapter,
}: {
  url: string;
  cursor: React.MutableRefObject<CursorRef>;
  chapter: CharacterChapter;
}) {
  const { scene } = useGLTF(url, true);
  const rootRef = useRef<THREE.Group>(null);
  const headBoneRef = useRef<THREE.Object3D | null>(null);

  useEffect(() => {
    let found: THREE.Object3D | null = null;
    scene.traverse((obj) => {
      if (!found && /head|neck/i.test(obj.name)) {
        found = obj;
      }
    });
    headBoneRef.current = found;
  }, [scene]);

  useFrame((state) => {
    const targetYaw = cursor.current.x * 0.55;
    const targetPitch = -cursor.current.y * 0.28;

    if (headBoneRef.current) {
      headBoneRef.current.rotation.y = THREE.MathUtils.lerp(
        headBoneRef.current.rotation.y,
        targetYaw,
        0.12
      );
      headBoneRef.current.rotation.x = THREE.MathUtils.lerp(
        headBoneRef.current.rotation.x,
        targetPitch,
        0.12
      );
    }

    if (rootRef.current) {
      const baseYaw = chapter === "about" ? -0.45 : 0;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        baseYaw + cursor.current.x * 0.18,
        0.08
      );
      rootRef.current.position.y =
        -1.05 + Math.sin(state.clock.elapsedTime * 1.8) * 0.025;
    }
  });

  return (
    <group ref={rootRef} position={[0, -1.05, 0]}>
      <primitive object={scene} scale={1.15} />
    </group>
  );
}

/**
 * Articulated 3D likeness of Akash Chaurasia:
 * - Voluminous side-swept dark hair, large square eyeglasses, trimmed mustache & goatee
 * - Black polo with crisp white collar, white front zip, and white sleeve trim
 * - Left wristwatch & right wrist kalawa thread
 * - Head, eyes, and upper torso smoothly track the user's cursor everywhere
 */
export function ScholarCharacter3D({
  chapter,
  cursor,
}: {
  chapter: CharacterChapter;
  cursor: React.MutableRefObject<CursorRef>;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const eyesRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);

  const isSeated =
    chapter === "hero" || chapter === "about" || chapter === "contact";
  const headphonesOnEars = chapter === "hero";

  const skinColor = "#c68b59";
  const hairColor = "#181514";

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const cx = cursor.current.x;
    const cy = cursor.current.y;

    // 1. Always look toward the cursor smoothly (Head + Eyes + subtle Upper Torso)
    if (headRef.current) {
      const baseHeadYaw = chapter === "about" ? 0.55 : 0;
      const targetYaw = THREE.MathUtils.clamp(
        baseHeadYaw + cx * 0.65,
        -1.08,
        1.08
      );
      const targetPitch = THREE.MathUtils.clamp(-cy * 0.36, -0.45, 0.45);
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        targetYaw,
        1 - Math.exp(-11 * delta)
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        targetPitch,
        1 - Math.exp(-11 * delta)
      );
    }

    if (eyesRef.current) {
      eyesRef.current.position.x = THREE.MathUtils.lerp(
        eyesRef.current.position.x,
        cx * 0.024,
        0.22
      );
      eyesRef.current.position.y = THREE.MathUtils.lerp(
        eyesRef.current.position.y,
        cy * 0.016,
        0.22
      );
    }

    if (torsoRef.current) {
      const baseTorsoYaw = chapter === "about" ? -0.35 : 0;
      torsoRef.current.rotation.y = THREE.MathUtils.lerp(
        torsoRef.current.rotation.y,
        baseTorsoYaw + cx * 0.22,
        1 - Math.exp(-7 * delta)
      );
      torsoRef.current.rotation.x = THREE.MathUtils.lerp(
        torsoRef.current.rotation.x,
        chapter === "hero" ? 0.07 : -cy * 0.06,
        0.08
      );
    }

    // 2. Chapter-specific body pose & breathing/walking motion
    if (rootRef.current) {
      const targetBodyY =
        chapter === "hero"
          ? 0.08
          : chapter === "about"
          ? -0.22
          : chapter === "contact"
          ? -0.1
          : -0.95;
      const idleBob =
        chapter === "path"
          ? Math.abs(Math.sin(t * 5.2)) * 0.05
          : Math.sin(t * 1.8) * 0.02;

      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        targetBodyY + idleBob,
        0.1
      );
    }

    // Arms
    if (leftArmRef.current && rightArmRef.current) {
      if (chapter === "hero") {
        leftArmRef.current.rotation.set(-0.75, 0.2, 0.22);
        rightArmRef.current.rotation.set(-0.75, -0.2, -0.22);
      } else if (chapter === "about") {
        leftArmRef.current.rotation.set(-0.95, 0.15, 0.15);
        rightArmRef.current.rotation.set(-0.95, -0.15, -0.15);
      } else if (
        chapter === "crafts" ||
        chapter === "research" ||
        chapter === "work"
      ) {
        leftArmRef.current.rotation.set(0.08, 0, 0.18);
        rightArmRef.current.rotation.set(
          -0.65 + Math.sin(t * 1.6) * 0.05,
          -0.2,
          -0.55
        );
      } else if (chapter === "path") {
        const swing = Math.sin(t * 5.2) * 0.48;
        leftArmRef.current.rotation.set(swing, 0, 0.1);
        rightArmRef.current.rotation.set(-swing, 0, -0.1);
      } else if (chapter === "contact") {
        leftArmRef.current.rotation.set(-0.35, 0, 0.2);
        rightArmRef.current.rotation.set(
          -2.45,
          0,
          -0.35 + Math.sin(t * 5.5) * 0.28
        );
      }
    }

    // Legs
    if (leftLegRef.current && rightLegRef.current) {
      if (isSeated) {
        leftLegRef.current.rotation.set(-1.35, 0.06, 0);
        rightLegRef.current.rotation.set(-1.35, -0.06, 0);
      } else if (chapter === "path") {
        const stride = Math.sin(t * 5.2) * 0.52;
        leftLegRef.current.rotation.set(stride, 0, 0);
        rightLegRef.current.rotation.set(-stride, 0, 0);
      } else {
        leftLegRef.current.rotation.set(0, 0, 0.03);
        rightLegRef.current.rotation.set(0, 0, -0.03);
      }
    }
  });

  return (
    <group ref={rootRef} position={[0, 0.08, 0]}>
      {/* Upper Body Group */}
      <group ref={torsoRef} position={[0, 0.62, 0]}>
        {/* Torso (Black Polo Shirt) */}
        <mesh castShadow position={[0, 0.28, 0]}>
          <capsuleGeometry args={[0.215, 0.36, 12, 24]} />
          <meshStandardMaterial color="#18181b" roughness={0.75} />
        </mesh>

        {/* Crisp White Polo Collar & Front Zip Trim */}
        <mesh position={[0, 0.51, 0.02]} rotation={[0.18, 0, 0]}>
          <torusGeometry args={[0.125, 0.028, 10, 24]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.38, 0.205]}>
          <boxGeometry args={[0.022, 0.19, 0.015]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.45} />
        </mesh>

        {/* Neck */}
        <mesh castShadow position={[0, 0.58, 0]}>
          <cylinderGeometry args={[0.075, 0.085, 0.14, 16]} />
          <meshStandardMaterial color={skinColor} roughness={0.6} />
        </mesh>

        {/* Headphones around neck when not on ears */}
        {!headphonesOnEars && (
          <group position={[0, 0.54, 0.02]} rotation={[0.35, 0, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.13, 0.022, 10, 28, Math.PI * 1.4]} />
              <meshStandardMaterial
                color="#111827"
                roughness={0.4}
                metalness={0.3}
              />
            </mesh>
            <mesh position={[-0.12, -0.02, 0.06]}>
              <cylinderGeometry args={[0.042, 0.042, 0.03, 14]} />
              <meshStandardMaterial color="#27272a" />
            </mesh>
            <mesh position={[0.12, -0.02, 0.06]}>
              <cylinderGeometry args={[0.042, 0.042, 0.03, 14]} />
              <meshStandardMaterial color="#27272a" />
            </mesh>
          </group>
        )}

        {/* Head Group (Tracks Cursor Always) */}
        <group ref={headRef} position={[0, 0.78, 0]}>
          {/* Face / Head */}
          <mesh castShadow scale={[0.96, 1.05, 0.98]}>
            <sphereGeometry args={[0.19, 28, 28]} />
            <meshStandardMaterial color={skinColor} roughness={0.55} />
          </mesh>

          {/* Ears */}
          <mesh position={[-0.185, 0.0, 0]}>
            <sphereGeometry args={[0.034, 12, 12]} />
            <meshStandardMaterial color={skinColor} roughness={0.6} />
          </mesh>
          <mesh position={[0.185, 0.0, 0]}>
            <sphereGeometry args={[0.034, 12, 12]} />
            <meshStandardMaterial color={skinColor} roughness={0.6} />
          </mesh>

          {/* Voluminous Textured Dark Hair */}
          <mesh castShadow position={[0, 0.065, -0.015]}>
            <sphereGeometry
              args={[0.198, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.52]}
            />
            <meshStandardMaterial color={hairColor} roughness={0.85} />
          </mesh>
          {/* Side-swept top hair crown volume */}
          <RoundedBox
            castShadow
            position={[-0.02, 0.195, 0.035]}
            rotation={[0.15, 0.12, 0.18]}
            args={[0.24, 0.095, 0.23]}
            radius={0.042}
          >
            <meshStandardMaterial color={hairColor} roughness={0.88} />
          </RoundedBox>
          <RoundedBox
            castShadow
            position={[0.075, 0.175, 0.045]}
            rotation={[0.18, -0.1, -0.15]}
            args={[0.14, 0.075, 0.19]}
            radius={0.032}
          >
            <meshStandardMaterial color={hairColor} roughness={0.88} />
          </RoundedBox>

          {/* Eyebrows */}
          <mesh position={[-0.062, 0.072, 0.175]} rotation={[0, 0, 0.06]}>
            <boxGeometry args={[0.056, 0.012, 0.014]} />
            <meshStandardMaterial color={hairColor} />
          </mesh>
          <mesh position={[0.062, 0.072, 0.175]} rotation={[0, 0, -0.06]}>
            <boxGeometry args={[0.056, 0.012, 0.014]} />
            <meshStandardMaterial color={hairColor} />
          </mesh>

          {/* Nose */}
          <mesh position={[0, 0.0, 0.192]} rotation={[-0.2, 0, 0]}>
            <capsuleGeometry args={[0.016, 0.032, 6, 10]} />
            <meshStandardMaterial color="#b87c4b" roughness={0.6} />
          </mesh>

          {/* Trimmed Mustache */}
          <mesh position={[0, -0.045, 0.178]}>
            <boxGeometry args={[0.09, 0.016, 0.022]} />
            <meshStandardMaterial color="#241e1c" roughness={0.9} />
          </mesh>

          {/* Subtle Smile */}
          <mesh position={[0, -0.068, 0.176]} rotation={[0.1, 0, Math.PI]}>
            <torusGeometry args={[0.028, 0.005, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#6e3f2d" roughness={0.7} />
          </mesh>

          {/* Neat Beard / Chin Contour */}
          <mesh position={[0, -0.075, 0.05]}>
            <sphereGeometry
              args={[
                0.168,
                20,
                20,
                0,
                Math.PI * 2,
                Math.PI * 0.6,
                Math.PI * 0.4,
              ]}
            />
            <meshStandardMaterial color="#27211e" roughness={0.92} />
          </mesh>

          {/* Signature Large Rounded-Square Eyeglasses */}
          <group position={[0, 0.022, 0.184]}>
            {/* Left frame */}
            <mesh position={[-0.064, 0, 0]}>
              <torusGeometry args={[0.048, 0.007, 8, 4]} />
              <meshStandardMaterial color="#18181b" metalness={0.55} roughness={0.25} />
            </mesh>
            {/* Subtle blue-light lens tint */}
            <mesh position={[-0.064, 0, -0.003]}>
              <circleGeometry args={[0.044, 16]} />
              <meshStandardMaterial
                color="#93c5fd"
                transparent
                opacity={0.14}
                roughness={0.1}
              />
            </mesh>
            {/* Right frame */}
            <mesh position={[0.064, 0, 0]}>
              <torusGeometry args={[0.048, 0.007, 8, 4]} />
              <meshStandardMaterial color="#18181b" metalness={0.55} roughness={0.25} />
            </mesh>
            <mesh position={[0.064, 0, -0.003]}>
              <circleGeometry args={[0.044, 16]} />
              <meshStandardMaterial
                color="#93c5fd"
                transparent
                opacity={0.14}
                roughness={0.1}
              />
            </mesh>
            {/* Bridge */}
            <mesh position={[0, 0.012, 0]}>
              <boxGeometry args={[0.042, 0.009, 0.01]} />
              <meshStandardMaterial color="#18181b" />
            </mesh>
          </group>

          {/* Expressive Eyes Tracking Cursor */}
          <group ref={eyesRef} position={[0, 0.022, 0.169]}>
            {/* Sclera */}
            <mesh position={[-0.062, 0, -0.004]}>
              <sphereGeometry args={[0.021, 12, 12]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.3} />
            </mesh>
            <mesh position={[0.062, 0, -0.004]}>
              <sphereGeometry args={[0.021, 12, 12]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.3} />
            </mesh>
            {/* Dark Irises */}
            <mesh position={[-0.062, 0, 0.008]}>
              <sphereGeometry args={[0.013, 12, 12]} />
              <meshStandardMaterial color="#0f172a" roughness={0.15} />
            </mesh>
            <mesh position={[0.062, 0, 0.008]}>
              <sphereGeometry args={[0.013, 12, 12]} />
              <meshStandardMaterial color="#0f172a" roughness={0.15} />
            </mesh>
          </group>

          {/* Headphones on Ears in Hero */}
          {headphonesOnEars && (
            <group>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <torusGeometry args={[0.205, 0.018, 10, 32, Math.PI]} />
                <meshStandardMaterial
                  color="#18181b"
                  metalness={0.4}
                  roughness={0.35}
                />
              </mesh>
              <mesh position={[-0.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.055, 0.055, 0.04, 18]} />
                <meshStandardMaterial color="#18181b" roughness={0.4} />
              </mesh>
              <mesh position={[0.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.055, 0.055, 0.04, 18]} />
                <meshStandardMaterial color="#18181b" roughness={0.4} />
              </mesh>
            </group>
          )}
        </group>

        {/* Left Arm (with white sleeve trim + watch) */}
        <group ref={leftArmRef} position={[-0.26, 0.45, 0]}>
          <mesh castShadow position={[0, -0.22, 0]}>
            <capsuleGeometry args={[0.064, 0.34, 8, 16]} />
            <meshStandardMaterial color={skinColor} roughness={0.6} />
          </mesh>
          <mesh castShadow position={[0, -0.05, 0]}>
            <cylinderGeometry args={[0.078, 0.075, 0.14, 14]} />
            <meshStandardMaterial color="#18181b" roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.115, 0]}>
            <cylinderGeometry args={[0.079, 0.079, 0.022, 14]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.5} />
          </mesh>
          {/* Wrist Watch */}
          <mesh position={[0, -0.34, 0]}>
            <cylinderGeometry args={[0.068, 0.068, 0.032, 14]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.25} />
          </mesh>
        </group>

        {/* Right Arm (with white sleeve trim + kalawa thread) */}
        <group ref={rightArmRef} position={[0.26, 0.45, 0]}>
          <mesh castShadow position={[0, -0.22, 0]}>
            <capsuleGeometry args={[0.064, 0.34, 8, 16]} />
            <meshStandardMaterial color={skinColor} roughness={0.6} />
          </mesh>
          <mesh castShadow position={[0, -0.05, 0]}>
            <cylinderGeometry args={[0.078, 0.075, 0.14, 14]} />
            <meshStandardMaterial color="#18181b" roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.115, 0]}>
            <cylinderGeometry args={[0.079, 0.079, 0.022, 14]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.5} />
          </mesh>
          {/* Red-Orange Wrist Thread */}
          <mesh position={[0, -0.34, 0]}>
            <cylinderGeometry args={[0.067, 0.067, 0.02, 14]} />
            <meshStandardMaterial color="#ea580c" roughness={0.7} />
          </mesh>
        </group>

        {/* Laptop on lap in Hero */}
        {chapter === "hero" && (
          <group position={[0, 0.02, 0.34]} rotation={[0.18, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.42, 0.02, 0.28]} />
              <meshStandardMaterial
                color="#cbd5e1"
                metalness={0.65}
                roughness={0.25}
              />
            </mesh>
            <group position={[0, 0.12, -0.13]} rotation={[-0.3, 0, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.42, 0.26, 0.016]} />
                <meshStandardMaterial
                  color="#e2e8f0"
                  metalness={0.6}
                  roughness={0.25}
                />
              </mesh>
              <mesh position={[0, 0, -0.01]}>
                <boxGeometry args={[0.07, 0.07, 0.004]} />
                <meshStandardMaterial
                  color="#4f46e5"
                  emissive="#4f46e5"
                  emissiveIntensity={0.3}
                />
              </mesh>
            </group>
          </group>
        )}
      </group>

      {/* Hips & Legs */}
      <group position={[0, 0.54, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.36, 0.14, 0.22]} />
          <meshStandardMaterial color="#111827" roughness={0.8} />
        </mesh>

        {/* Left Leg */}
        <group ref={leftLegRef} position={[-0.1, -0.06, 0]}>
          <mesh castShadow position={[0, -0.26, 0]}>
            <capsuleGeometry args={[0.082, 0.42, 8, 16]} />
            <meshStandardMaterial color="#111827" roughness={0.8} />
          </mesh>
          <mesh castShadow position={[0, -0.54, 0.05]}>
            <boxGeometry args={[0.13, 0.09, 0.24]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.45} />
          </mesh>
        </group>

        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.1, -0.06, 0]}>
          <mesh castShadow position={[0, -0.26, 0]}>
            <capsuleGeometry args={[0.082, 0.42, 8, 16]} />
            <meshStandardMaterial color="#111827" roughness={0.8} />
          </mesh>
          <mesh castShadow position={[0, -0.54, 0.05]}>
            <boxGeometry args={[0.13, 0.09, 0.24]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.45} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
