"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, useGLTF } from "@react-three/drei";
import * as THREE from "three";

export type CharacterChapter =
  | "hero"
  | "about"
  | "crafts"
  | "work"
  | "contact";

export type AvatarActionName =
  | "landing"
  | "explaining"
  | "presenting"
  | "communicate"
  | "running"
  | "push";

export const CHAPTER_DEFAULT_ACTION: Record<CharacterChapter, AvatarActionName> = {
  hero: "landing",
  about: "explaining",
  crafts: "presenting",
  work: "push",
  contact: "communicate",
};

export interface CursorRef {
  x: number;
  y: number;
  hasMoved: boolean;
}

export interface PushState {
  active: boolean;
  progress: number;
  handMid: THREE.Vector3;
}

export function useGlobalCursor(): React.MutableRefObject<CursorRef> {
  const cursor = useRef<CursorRef>({ x: 0, y: 0, hasMoved: false });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
      cursor.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      cursor.current.y = THREE.MathUtils.clamp(ny, -1, 1);
      cursor.current.hasMoved = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return cursor;
}

type BoneKey = "hips" | "head" | "neck" | "spine" | "leftEye" | "rightEye" | "leftHand" | "rightHand";

export function DracoCustomAvatar({
  url,
  cursor,
  chapter,
  pushStateRef,
  isMobile = false,
}: {
  url: string;
  cursor: React.MutableRefObject<CursorRef>;
  chapter: CharacterChapter;
  pushStateRef?: React.MutableRefObject<PushState>;
  isMobile?: boolean;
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

  const clipTargetsRef = useRef<Record<string, Set<string>>>({});
  const tmpVecL = useMemo(() => new THREE.Vector3(), []);
  const tmpVecR = useMemo(() => new THREE.Vector3(), []);

  const mixer = useMemo(() => new THREE.AnimationMixer(gltf.scene), [gltf.scene]);
  const actionsMap = useRef<Record<string, THREE.AnimationAction>>({});
  const currentClipRef = useRef<string>("landing");

  // State machine:
  // 1) Chapter animation plays completely unaffected by mouse until finished
  // 2) After finished, if mouse moves away from character, character walks toward mouse!
  const animFinishedRef = useRef(false);
  const walkModeRef = useRef<"chapter" | "walking" | "arrived">("chapter");
  const walkPosRef = useRef({ x: 0, z: 0, yaw: 0 });
  const finishPointerSnapshotRef = useRef({ x: 0, y: 0 });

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

    // Derive calm 'presenting' clip for CRAFTS from explaining
    const expClip = gltf.animations.find((c) => c.name === "explaining");
    if (expClip) {
      const presentClip = expClip.clone();
      presentClip.name = "presenting";
      const presentAction = mixer.clipAction(presentClip);
      presentAction.timeScale = 0.85;
      map.presenting = presentAction;
      targetsByClip.presenting = new Set(targetsByClip.explaining);
    }

    // Derive calm standing idle pose when arrived after walking
    if (expClip) {
      const idleClip = expClip.clone();
      idleClip.name = "standIdle";
      const idleAction = mixer.clipAction(idleClip);
      map.standIdle = idleAction;
      targetsByClip.standIdle = new Set(targetsByClip.explaining);
    }

    actionsMap.current = map;
    clipTargetsRef.current = targetsByClip;

    const onFinished = (e: { action: THREE.AnimationAction }) => {
      const activeName = currentClipRef.current;
      if (e.action === map[activeName] && walkModeRef.current === "chapter") {
        animFinishedRef.current = true;
        finishPointerSnapshotRef.current = {
          x: cursor.current.x,
          y: cursor.current.y,
        };
      }
    };
    mixer.addEventListener("finished", onFinished);

    return () => {
      mixer.removeEventListener("finished", onFinished);
      mixer.stopAllAction();
    };
  }, [gltf.scene, gltf.animations, mixer, cursor]);

  const chapterClip = CHAPTER_DEFAULT_ACTION[chapter];

  // Switch animation strictly when chapter changes (on scroll)
  useEffect(() => {
    const map = actionsMap.current;
    const nextKey = map[chapterClip] ? chapterClip : Object.keys(map)[0] ?? null;
    if (!nextKey) return;

    const prevKey = currentClipRef.current;
    const nextAction = map[nextKey];
    if (!nextAction) return;

    animFinishedRef.current = false;
    walkModeRef.current = "chapter";

    // Reset un-animated bones (including LeftEye/RightEye!) cleanly to natural rest pose
    (Object.keys(bonesRef.current) as BoneKey[]).forEach((k) => {
      const b = bonesRef.current[k];
      if (b) b.quaternion.copy(restQuatsRef.current[k]);
    });

    nextAction.reset();
    nextAction.paused = false;
    nextAction.timeScale = nextKey === "presenting" ? 0.85 : 1;
    if (nextKey === "presenting") {
      nextAction.time = Math.min(5.2, nextAction.getClip().duration * 0.4);
    }
    // Play chapter animation once and hold final pose cleanly until finished
    nextAction.setLoop(THREE.LoopOnce, 1);
    nextAction.clampWhenFinished = true;
    nextAction.play();

    if (prevKey && prevKey !== nextKey && map[prevKey]) {
      map[prevKey]!.crossFadeTo(nextAction, 0.4, true);
    } else {
      nextAction.fadeIn(0.25);
    }

    currentClipRef.current = nextKey;
  }, [chapterClip]);

  const switchWalkClip = (targetName: string, loop: boolean, timeScale = 1) => {
    const map = actionsMap.current;
    const prevKey = currentClipRef.current;
    const nextAction = map[targetName];
    if (!nextAction || prevKey === targetName) return;

    nextAction.reset();
    nextAction.paused = false;
    nextAction.timeScale = timeScale;
    if (loop) {
      nextAction.setLoop(THREE.LoopRepeat, Infinity);
      nextAction.clampWhenFinished = false;
    } else {
      nextAction.setLoop(THREE.LoopOnce, 1);
      nextAction.clampWhenFinished = true;
    }
    nextAction.play();

    if (prevKey && map[prevKey]) {
      map[prevKey]!.crossFadeTo(nextAction, 0.28, true);
    }
    currentClipRef.current = targetName;
  };

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const activeClip = currentClipRef.current;
    const animatedSet = clipTargetsRef.current[activeClip] ?? new Set<string>();
    const b = bonesRef.current;
    const rest = restQuatsRef.current;

    // Keep LeftEye, RightEye, and any un-animated bone strictly at natural rest pose
    (Object.keys(b) as BoneKey[]).forEach((k) => {
      const bone = b[k];
      if (bone && (!animatedSet.has(bone.name) || k === "leftEye" || k === "rightEye")) {
        bone.quaternion.copy(rest[k]);
      }
    });

    // Advance skeletal animation
    mixer.update(dt);

    // Pin Hips horizontally inside local root so root motion stays aligned
    if (b.hips) {
      b.hips.position.x = 0;
      b.hips.position.z = 0;
    }

    // Report hand midpoint & push progress for PushedBookshelf during 'work' chapter animation
    if (pushStateRef) {
      const isPush = activeClip === "push" && walkModeRef.current === "chapter";
      pushStateRef.current.active = chapter === "work";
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

    const baseBodyYaw =
      activeClip === "landing"
        ? -0.45
        : activeClip === "push"
        ? 0.55
        : 0;

    // STATE A: Chapter animation still playing -> 100% UNAFFECTED by mouse movement!
    if (!animFinishedRef.current) {
      walkPosRef.current.x = THREE.MathUtils.lerp(walkPosRef.current.x, 0, 0.12);
      walkPosRef.current.z = THREE.MathUtils.lerp(walkPosRef.current.z, 0, 0.12);
      walkPosRef.current.yaw = THREE.MathUtils.lerp(
        walkPosRef.current.yaw,
        baseBodyYaw,
        0.12
      );
    } else {
      // STATE B: Animation has ended -> check if mouse moved away; walk toward mouse!
      const mouseMovedAfterFinish =
        cursor.current.hasMoved &&
        Math.hypot(
          cursor.current.x - finishPointerSnapshotRef.current.x,
          cursor.current.y - finishPointerSnapshotRef.current.y
        ) > 0.08;

      if (mouseMovedAfterFinish || walkModeRef.current !== "chapter") {
        // Map mouse screen coords to safe walkable local stage bounds (stay clear of desk/bookshelf)
        const minX = isMobile ? -0.9 : chapter === "about" ? -0.3 : -1.2;
        const maxX = isMobile ? 0.9 : chapter === "work" ? 0.35 : 1.5;
        const targetX = THREE.MathUtils.clamp(cursor.current.x * 1.45, minX, maxX);
        const targetZ = THREE.MathUtils.clamp(-cursor.current.y * 0.65, -0.55, 0.65);

        const dx = targetX - walkPosRef.current.x;
        const dz = targetZ - walkPosRef.current.z;
        const dist = Math.hypot(dx, dz);

        if (dist > 0.16) {
          walkModeRef.current = "walking";
          switchWalkClip("running", true, 0.72);

          const step = Math.min(dist, 1.15 * dt);
          walkPosRef.current.x += (dx / dist) * step;
          walkPosRef.current.z += (dz / dist) * step;

          const desiredYaw = Math.atan2(dx, dz);
          // Shortest-angle yaw interpolation
          let diff = desiredYaw - walkPosRef.current.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          walkPosRef.current.yaw += diff * Math.min(1, 10 * dt);
        } else {
          if (walkModeRef.current === "walking") {
            walkModeRef.current = "arrived";
            switchWalkClip("standIdle", false, 1);
          }
          // Turn gently to face camera/viewer upon arrival
          let diff = 0 - walkPosRef.current.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          walkPosRef.current.yaw += diff * Math.min(1, 6 * dt);
        }
      }
    }

    if (rootRef.current) {
      rootRef.current.position.set(
        walkPosRef.current.x,
        -1.04,
        walkPosRef.current.z
      );
      rootRef.current.rotation.y = walkPosRef.current.yaw;
    }
  });

  return (
    <group ref={rootRef} position={[0, -1.04, 0]}>
      <primitive object={gltf.scene} scale={1.04} />
    </group>
  );
}

/**
 * Fallback procedural character if custom .glb is unavailable
 */
export function ScholarCharacter3D({
  chapter,
}: {
  chapter: CharacterChapter;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (leftLegRef.current && rightLegRef.current && chapter === "work") {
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
        <group position={[0, 0.78, 0]}>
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
