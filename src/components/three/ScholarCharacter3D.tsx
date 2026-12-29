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
  | "presenting"
  | "communicate"
  | "running"
  | "push"
  | "pushups";

export const CHAPTER_DEFAULT_ACTION: Record<CharacterChapter, AvatarActionName> = {
  hero: "landing",
  about: "explaining",
  crafts: "presenting",
  research: "explaining",
  work: "push",
  path: "running",
  contact: "communicate",
};

export interface PushState {
  active: boolean;
  progress: number;
  handMid: THREE.Vector3;
}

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

type BoneKey =
  | "hips"
  | "head"
  | "neck"
  | "spine"
  | "leftEye"
  | "rightEye"
  | "leftHand"
  | "rightHand";

export function DracoCustomAvatar({
  url,
  cursor,
  chapter,
  actionOverride,
  isScrolling = false,
  pushStateRef,
}: {
  url: string;
  cursor: React.MutableRefObject<CursorRef>;
  chapter: CharacterChapter;
  actionOverride?: AvatarActionName | null;
  isScrolling?: boolean;
  pushStateRef?: React.MutableRefObject<PushState>;
}) {
  const gltf = useGLTF(url, true);
  const rootRef = useRef<THREE.Group>(null);
  const bonesRef = useRef<Record<BoneKey, THREE.Object3D | null>>({
    hips: null,
    head: null,
    neck: null,
    spine: null,
    leftEye: null,
    rightEye: null,
    leftHand: null,
    rightHand: null,
  });
  const restQuatsRef = useRef<Record<BoneKey, THREE.Quaternion>>({
    hips: new THREE.Quaternion(),
    head: new THREE.Quaternion(),
    neck: new THREE.Quaternion(),
    spine: new THREE.Quaternion(),
    leftEye: new THREE.Quaternion(),
    rightEye: new THREE.Quaternion(),
    leftHand: new THREE.Quaternion(),
    rightHand: new THREE.Quaternion(),
  });
  const preLookRef = useRef<{
    captured: boolean;
    head: THREE.Quaternion;
    leftEye: THREE.Quaternion;
    rightEye: THREE.Quaternion;
  }>({
    captured: false,
    head: new THREE.Quaternion(),
    leftEye: new THREE.Quaternion(),
    rightEye: new THREE.Quaternion(),
  });

  const clipTargetsRef = useRef<Record<string, Set<string>>>({});
  const lookSmooth = useRef({ x: 0, y: 0 });

  // Reusable math objects (zero allocations in useFrame)
  const worldUp = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const worldRight = useMemo(() => new THREE.Vector3(1, 0, 0), []);
  const qYaw = useMemo(() => new THREE.Quaternion(), []);
  const qPitch = useMemo(() => new THREE.Quaternion(), []);
  const qWorldDelta = useMemo(() => new THREE.Quaternion(), []);
  const qParentWorld = useMemo(() => new THREE.Quaternion(), []);
  const qParentInv = useMemo(() => new THREE.Quaternion(), []);
  const qLocalDelta = useMemo(() => new THREE.Quaternion(), []);
  const tmpEuler = useMemo(() => new THREE.Euler(0, 0, 0, "YXZ"), []);
  const tmpQuat = useMemo(() => new THREE.Quaternion(), []);
  const tmpVecL = useMemo(() => new THREE.Vector3(), []);
  const tmpVecR = useMemo(() => new THREE.Vector3(), []);

  const mixer = useMemo(() => new THREE.AnimationMixer(gltf.scene), [gltf.scene]);
  const actionsMap = useRef<Record<string, THREE.AnimationAction>>({});
  const currentActionRef = useRef<string | null>(null);
  const activeClipNameRef = useRef<string>("landing");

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

    const bones: Record<BoneKey, THREE.Object3D | null> = {
      hips: findBone(/(^|[:_])hips$/i),
      head: findBone(/(^|[:_])head$/i),
      neck: findBone(/(^|[:_])neck$/i),
      spine: findBone(/spine2|upperchest|chest/i) ?? findBone(/(^|[:_])spine$/i),
      leftEye: findBone(/lefteye|eye_l/i),
      rightEye: findBone(/righteye|eye_r/i),
      leftHand: findBone(/(^|[:_])lefthand$/i),
      rightHand: findBone(/(^|[:_])righthand$/i),
    };
    bonesRef.current = bones;

    (Object.keys(bones) as BoneKey[]).forEach((k) => {
      const b = bones[k];
      if (b) {
        restQuatsRef.current[k].copy(b.quaternion);
      }
    });

    const map: Record<string, THREE.AnimationAction> = {};
    const targetsByClip: Record<string, Set<string>> = {};

    for (const clip of gltf.animations) {
      map[clip.name] = mixer.clipAction(clip);
      const targetSet = new Set<string>();
      for (const track of clip.tracks) {
        const nodeName = track.name.split(".")[0];
        if (nodeName) targetSet.add(nodeName);
      }
      targetsByClip[clip.name] = targetSet;
    }

    // Derive a dedicated calm 'presenting' clip for CRAFTS from the latter half of 'explaining'
    const expClip = gltf.animations.find((c) => c.name === "explaining");
    if (expClip) {
      const presentClip = expClip.clone();
      presentClip.name = "presenting";
      const presentAction = mixer.clipAction(presentClip);
      presentAction.timeScale = 0.85;
      map.presenting = presentAction;
      targetsByClip.presenting = new Set(targetsByClip.explaining);
    }

    actionsMap.current = map;
    clipTargetsRef.current = targetsByClip;
    preLookRef.current.captured = false;

    return () => {
      mixer.stopAllAction();
    };
  }, [gltf.scene, gltf.animations, mixer]);

  const desiredAction: AvatarActionName =
    actionOverride ?? CHAPTER_DEFAULT_ACTION[chapter];

  // Switch animation cleanly on scroll/chapter change and hold final pose when not scrolling
  useEffect(() => {
    const map = actionsMap.current;
    const nextKey = map[desiredAction]
      ? desiredAction
      : Object.keys(map)[0] ?? null;
    if (!nextKey) return;

    const prevKey = currentActionRef.current;
    const nextAction = map[nextKey];
    if (!nextAction) return;

    // If user keeps scrolling while on 'running' (path), allow smooth loop until scroll stops
    const shouldLoop =
      (nextKey === "running" && isScrolling) || Boolean(actionOverride);

    if (prevKey === nextKey) {
      if (nextKey === "running" && !actionOverride) {
        if (isScrolling) {
          nextAction.setLoop(THREE.LoopRepeat, Infinity);
          nextAction.paused = false;
          if (!nextAction.isRunning()) {
            nextAction.reset().play();
          }
        } else {
          // Finish current stride and pause on last step when user stops scrolling
          nextAction.setLoop(THREE.LoopOnce, 1);
          nextAction.clampWhenFinished = true;
        }
      }
      return;
    }

    // Clear preLook snapshot before switching clip
    preLookRef.current.captured = false;
    (Object.keys(bonesRef.current) as BoneKey[]).forEach((k) => {
      const b = bonesRef.current[k];
      if (b) b.quaternion.copy(restQuatsRef.current[k]);
    });

    nextAction.reset();
    if (nextKey === "presenting") {
      // Start at a distinct calm presenting gesture segment
      nextAction.time = Math.min(5.2, nextAction.getClip().duration * 0.4);
    }
    nextAction.paused = false;
    if (shouldLoop) {
      nextAction.setLoop(THREE.LoopRepeat, Infinity);
      nextAction.clampWhenFinished = false;
    } else {
      // Play once and hold on the final pose/step when idle
      nextAction.setLoop(THREE.LoopOnce, 1);
      nextAction.clampWhenFinished = true;
    }
    nextAction.play();

    if (prevKey && map[prevKey]) {
      map[prevKey]!.crossFadeTo(nextAction, 0.45, true);
    } else {
      nextAction.fadeIn(0.25);
    }

    currentActionRef.current = nextKey;
    activeClipNameRef.current = nextKey;
  }, [desiredAction, isScrolling, actionOverride]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const activeClip = activeClipNameRef.current;
    const animatedSet = clipTargetsRef.current[activeClip] ?? new Set<string>();
    const b = bonesRef.current;
    const rest = restQuatsRef.current;
    const pre = preLookRef.current;

    // 1. Restore pre-look rotations BEFORE mixer.update() so paused/clamped animations NEVER accumulate!
    if (pre.captured) {
      if (b.head) b.head.quaternion.copy(pre.head);
      if (b.leftEye) b.leftEye.quaternion.copy(pre.leftEye);
      if (b.rightEye) b.rightEye.quaternion.copy(pre.rightEye);
    }

    // 2. Reset any bone NOT animated by the active clip to its rest quaternion
    (Object.keys(b) as BoneKey[]).forEach((k) => {
      const bone = b[k];
      if (bone && !animatedSet.has(bone.name)) {
        bone.quaternion.copy(rest[k]);
      }
    });

    // 3. Advance skeletal animation
    mixer.update(dt);

    // Keep root-motion animations (landing, push) centered in-place on stage
    if (b.hips) {
      b.hips.position.x = 0;
      b.hips.position.z = 0;
    }

    // Report hand midpoint & push progress when playing 'push'
    if (pushStateRef) {
      const isPush = activeClip === "push";
      pushStateRef.current.active = isPush;
      if (isPush) {
        const act = actionsMap.current.push;
        const dur = act?.getClip().duration || 1;
        pushStateRef.current.progress = THREE.MathUtils.clamp(
          (act?.time ?? 0) / dur,
          0,
          1
        );
        const parentObj = rootRef.current?.parent;
        if (b.leftHand && b.rightHand && parentObj) {
          b.leftHand.getWorldPosition(tmpVecL);
          b.rightHand.getWorldPosition(tmpVecR);
          parentObj.worldToLocal(tmpVecL);
          parentObj.worldToLocal(tmpVecR);
          pushStateRef.current.handMid.addVectors(tmpVecL, tmpVecR).multiplyScalar(0.5);
        }
      }
    }

    // 4. Snapshot exact post-animation Head/Eye quaternions before cursor look-at
    if (b.head) pre.head.copy(b.head.quaternion);
    if (b.leftEye) pre.leftEye.copy(b.leftEye.quaternion);
    if (b.rightEye) pre.rightEye.copy(b.rightEye.quaternion);
    pre.captured = true;

    // 5. Smooth cursor coordinates
    const kLerp = 1 - Math.exp(-10 * dt);
    lookSmooth.current.x = THREE.MathUtils.lerp(
      lookSmooth.current.x,
      THREE.MathUtils.clamp(cursor.current.x, -1, 1),
      kLerp
    );
    lookSmooth.current.y = THREE.MathUtils.lerp(
      lookSmooth.current.y,
      THREE.MathUtils.clamp(cursor.current.y, -1, 1),
      kLerp
    );

    const cx = lookSmooth.current.x;
    const cy = lookSmooth.current.y;
    const isPushups = activeClip === "pushups";

    // 6. Apply pure WORLD-SPACE Head + Eyes look-at (NEVER twisting Neck or Spine2!)
    const applyWorldHeadLook = (
      bone: THREE.Object3D | null,
      yawRad: number,
      pitchRad: number
    ) => {
      if (!bone || !bone.parent) return;
      bone.parent.updateWorldMatrix(true, false);
      bone.parent.getWorldQuaternion(qParentWorld);
      qParentInv.copy(qParentWorld).invert();

      qYaw.setFromAxisAngle(worldUp, yawRad);
      qPitch.setFromAxisAngle(worldRight, pitchRad);
      qWorldDelta.copy(qYaw).multiply(qPitch);

      qLocalDelta.copy(qParentInv).multiply(qWorldDelta).multiply(qParentWorld);
      bone.quaternion.premultiply(qLocalDelta);
    };

    if (isPushups) {
      applyWorldHeadLook(
        b.head,
        THREE.MathUtils.clamp(cx * 0.16, -0.18, 0.18),
        THREE.MathUtils.clamp(-0.12 - cy * 0.08, -0.2, 0.05)
      );
    } else {
      applyWorldHeadLook(
        b.head,
        THREE.MathUtils.clamp(cx * 0.36, -0.42, 0.42),
        THREE.MathUtils.clamp(-cy * 0.18, -0.22, 0.22)
      );
    }

    // Subtle eye tracking in eye local frame (clamped tight)
    tmpEuler.set(
      THREE.MathUtils.clamp(-cy * 0.1, -0.14, 0.14),
      THREE.MathUtils.clamp(cx * 0.16, -0.2, 0.2),
      0,
      "YXZ"
    );
    tmpQuat.setFromEuler(tmpEuler);
    if (b.leftEye) b.leftEye.quaternion.multiply(tmpQuat);
    if (b.rightEye) b.rightEye.quaternion.multiply(tmpQuat);

    // Gentle whole-body framing yaw (zero chest/neck twist)
    if (rootRef.current) {
      const baseBodyYaw =
        activeClip === "landing"
          ? -0.45
          : activeClip === "push"
            ? 0.55
            : activeClip === "running"
              ? 0.5
              : chapter === "about"
                ? 0.12
                : 0;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        baseBodyYaw + (isPushups ? 0 : cx * 0.08),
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
  const headRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const cx = cursor.current.x;
    const cy = cursor.current.y;

    if (headRef.current) {
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        THREE.MathUtils.clamp(cx * 0.5, -0.6, 0.6),
        1 - Math.exp(-10 * delta)
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        THREE.MathUtils.clamp(-cy * 0.25, -0.35, 0.35),
        1 - Math.exp(-10 * delta)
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
      <group position={[0, 0.62, 0]}>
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
