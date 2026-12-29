"use client";

import React, { useEffect, useMemo, useRef } from "react";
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

export type AvatarActionName =
  | "landing"
  | "explaining"
  | "communicate"
  | "running"
  | "push"
  | "pushups";

export const CHAPTER_DEFAULT_ACTION: Record<CharacterChapter, AvatarActionName> = {
  hero: "landing",
  about: "explaining",
  crafts: "communicate",
  research: "explaining",
  work: "push",
  path: "running",
  contact: "communicate",
};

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
  actionOverride,
}: {
  url: string;
  cursor: React.MutableRefObject<CursorRef>;
  chapter: CharacterChapter;
  actionOverride?: AvatarActionName | null;
}) {
  const gltf = useGLTF(url, true);
  const rootRef = useRef<THREE.Group>(null);
  const bonesRef = useRef<Record<string, THREE.Object3D | null>>({});
  const lookOffset = useRef({ yaw: 0, pitch: 0 });

  // Single AnimationMixer controlled explicitly so cursor look-at runs cleanly AFTER mixer.update()
  const mixer = useMemo(() => new THREE.AnimationMixer(gltf.scene), [gltf.scene]);
  const actionsMap = useRef<Record<string, THREE.AnimationAction>>({});
  const currentActionRef = useRef<string | null>(null);

  useEffect(() => {
    const findBone = (pattern: RegExp): THREE.Object3D | null => {
      let match: THREE.Object3D | null = null;
      gltf.scene.traverse((obj) => {
        if (!match && pattern.test(obj.name)) {
          match = obj;
        }
        if ("isMesh" in obj && (obj as THREE.Mesh).isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
      return match;
    };

    bonesRef.current = {
      head: findBone(/(^|[:_])head$/i) ?? findBone(/head/i),
      neck: findBone(/(^|[:_])neck$/i) ?? findBone(/neck/i),
      spine: findBone(/spine2|upperchest|chest/i) ?? findBone(/spine/i),
      leftEye: findBone(/lefteye|eye_l/i),
      rightEye: findBone(/righteye|eye_r/i),
    };

    const map: Record<string, THREE.AnimationAction> = {};
    for (const clip of gltf.animations) {
      map[clip.name] = mixer.clipAction(clip);
    }
    actionsMap.current = map;

    return () => {
      mixer.stopAllAction();
    };
  }, [gltf.scene, gltf.animations, mixer]);

  // Smoothly cross-fade animations on chapter / action change
  const desiredAction: AvatarActionName =
    actionOverride ?? CHAPTER_DEFAULT_ACTION[chapter];

  useEffect(() => {
    const map = actionsMap.current;
    const nextKey = map[desiredAction]
      ? desiredAction
      : Object.keys(map)[0] ?? null;
    if (!nextKey) return;

    const prevKey = currentActionRef.current;
    if (prevKey === nextKey) return;

    const nextAction = map[nextKey];
    if (!nextAction) return;

    nextAction.reset();
    nextAction.setLoop(THREE.LoopRepeat, Infinity);
    nextAction.play();

    if (prevKey && map[prevKey]) {
      map[prevKey]!.crossFadeTo(nextAction, 0.45, true);
    } else {
      nextAction.fadeIn(0.3);
    }

    currentActionRef.current = nextKey;
  }, [desiredAction]);

  useFrame((_, delta) => {
    // 1. Advance skeletal animation first
    mixer.update(Math.min(delta, 0.05));

    // 2. Compute smooth cursor look-at offsets
    const targetYaw = THREE.MathUtils.clamp(cursor.current.x * 0.58, -0.78, 0.78);
    const targetPitch = THREE.MathUtils.clamp(-cursor.current.y * 0.34, -0.4, 0.4);
    const k = 1 - Math.exp(-10 * delta);

    lookOffset.current.yaw = THREE.MathUtils.lerp(
      lookOffset.current.yaw,
      targetYaw,
      k
    );
    lookOffset.current.pitch = THREE.MathUtils.lerp(
      lookOffset.current.pitch,
      targetPitch,
      k
    );

    const { yaw, pitch } = lookOffset.current;
    const b = bonesRef.current;

    // 3. Apply additive look-at rotation AFTER mixer.update() so character always tracks cursor
    if (b.spine && desiredAction !== "pushups") {
      b.spine.rotation.y += yaw * 0.18;
    }
    if (b.neck) {
      b.neck.rotation.y += yaw * 0.28;
      b.neck.rotation.x += pitch * 0.28;
    }
    if (b.head) {
      b.head.rotation.y += yaw * 0.62;
      b.head.rotation.x += pitch * 0.62;
    }
    if (b.leftEye) {
      b.leftEye.rotation.y += yaw * 0.28;
      b.leftEye.rotation.x += pitch * 0.22;
    }
    if (b.rightEye) {
      b.rightEye.rotation.y += yaw * 0.28;
      b.rightEye.rotation.x += pitch * 0.22;
    }

    if (rootRef.current) {
      const baseBodyYaw =
        desiredAction === "running"
          ? 0.65
          : chapter === "about"
          ? 0.12
          : 0;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        baseBodyYaw + cursor.current.x * 0.08,
        0.06
      );
    }
  });

  return (
    <group ref={rootRef} position={[0, -1.04, 0]}>
      <primitive object={gltf.scene} scale={1.04} />
    </group>
  );
}

/**
 * Fallback procedural character if a custom .glb fails or isn't provided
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
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const cx = cursor.current.x;
    const cy = cursor.current.y;

    if (headRef.current) {
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        THREE.MathUtils.clamp(cx * 0.62, -1, 1),
        1 - Math.exp(-10 * delta)
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        THREE.MathUtils.clamp(-cy * 0.34, -0.45, 0.45),
        1 - Math.exp(-10 * delta)
      );
    }
    if (torsoRef.current) {
      torsoRef.current.rotation.y = THREE.MathUtils.lerp(
        torsoRef.current.rotation.y,
        cx * 0.2,
        0.08
      );
    }
    if (leftLegRef.current && rightLegRef.current && chapter === "path") {
      const stride = Math.sin(t * 5.2) * 0.48;
      leftLegRef.current.rotation.x = stride;
      rightLegRef.current.rotation.x = -stride;
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.95, 0]}>
      <group ref={torsoRef} position={[0, 0.62, 0]}>
        <mesh castShadow position={[0, 0.28, 0]}>
          <capsuleGeometry args={[0.21, 0.36, 12, 24]} />
          <meshStandardMaterial color="#18181b" roughness={0.75} />
        </mesh>
        <group ref={headRef} position={[0, 0.78, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.19, 24, 24]} />
            <meshStandardMaterial color="#c68b59" roughness={0.55} />
          </mesh>
          <RoundedBox position={[0, 0.14, 0]} args={[0.28, 0.1, 0.28]} radius={0.04}>
            <meshStandardMaterial color="#181514" roughness={0.88} />
          </RoundedBox>
        </group>
        <group ref={leftArmRef} position={[-0.26, 0.45, 0]}>
          <mesh castShadow position={[0, -0.22, 0]}>
            <capsuleGeometry args={[0.06, 0.34, 8, 14]} />
            <meshStandardMaterial color="#c68b59" />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.26, 0.45, 0]}>
          <mesh castShadow position={[0, -0.22, 0]}>
            <capsuleGeometry args={[0.06, 0.34, 8, 14]} />
            <meshStandardMaterial color="#c68b59" />
          </mesh>
        </group>
      </group>
      <group position={[0, 0.54, 0]}>
        <group ref={leftLegRef} position={[-0.1, -0.06, 0]}>
          <mesh castShadow position={[0, -0.26, 0]}>
            <capsuleGeometry args={[0.08, 0.42, 8, 14]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
        </group>
        <group ref={rightLegRef} position={[0.1, -0.06, 0]}>
          <mesh castShadow position={[0, -0.26, 0]}>
            <capsuleGeometry args={[0.08, 0.42, 8, 14]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
        </group>
      </group>
    </group>
  );
}
