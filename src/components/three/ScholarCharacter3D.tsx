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

type BoneKey =
  | "hips"
  | "spine"
  | "chest"
  | "neck"
  | "head"
  | "leftEye"
  | "rightEye"
  | "leftHand"
  | "rightHand";

export function DracoCustomAvatar({
  url,
  cursor,
  chapter,
  pushStateRef,
  isMobile: _isMobile = false,
  onReady,
}: {
  url: string;
  cursor: React.MutableRefObject<CursorRef>;
  chapter: CharacterChapter;
  pushStateRef?: React.MutableRefObject<PushState>;
  isMobile?: boolean;
  onReady?: () => void;
}) {
  void _isMobile;
  const gltf = useGLTF(url, true);
  const rootRef = useRef<THREE.Group>(null);
  const bonesRef = useRef<Record<BoneKey, THREE.Object3D | null>>({
    hips: null,
    spine: null,
    chest: null,
    neck: null,
    head: null,
    leftEye: null,
    rightEye: null,
    leftHand: null,
    rightHand: null,
  });
  const restQuatsRef = useRef<Record<BoneKey, THREE.Quaternion>>({
    hips: new THREE.Quaternion(),
    spine: new THREE.Quaternion(),
    chest: new THREE.Quaternion(),
    neck: new THREE.Quaternion(),
    head: new THREE.Quaternion(),
    leftEye: new THREE.Quaternion(),
    rightEye: new THREE.Quaternion(),
    leftHand: new THREE.Quaternion(),
    rightHand: new THREE.Quaternion(),
  });
  const finishedPoseRef = useRef<Record<BoneKey, THREE.Quaternion>>({
    hips: new THREE.Quaternion(),
    spine: new THREE.Quaternion(),
    chest: new THREE.Quaternion(),
    neck: new THREE.Quaternion(),
    head: new THREE.Quaternion(),
    leftEye: new THREE.Quaternion(),
    rightEye: new THREE.Quaternion(),
    leftHand: new THREE.Quaternion(),
    rightHand: new THREE.Quaternion(),
  });
  const hasFinishedPoseRef = useRef(false);

  const clipTargetsRef = useRef<Record<string, Set<string>>>({});
  const tmp = useMemo(
    () => ({
      vecL: new THREE.Vector3(),
      vecR: new THREE.Vector3(),
      worldUp: new THREE.Vector3(0, 1, 0),
      facingRight: new THREE.Vector3(1, 0, 0),
      qParentWorld: new THREE.Quaternion(),
      qParentInv: new THREE.Quaternion(),
      qYaw: new THREE.Quaternion(),
      qPitch: new THREE.Quaternion(),
      qDelta: new THREE.Quaternion(),
      qLocalDelta: new THREE.Quaternion(),
    }),
    []
  );

  const mixer = useMemo(() => new THREE.AnimationMixer(gltf.scene), [gltf.scene]);
  const actionsMap = useRef<Record<string, THREE.AnimationAction>>({});
  const currentClipRef = useRef<string>("landing");

  // State machine:
  // 1) Chapter animation plays completely unaffected by mouse until finished
  // 2) After finished, character looks smoothly toward cursor with coordinated full-body posture
  const animFinishedRef = useRef(false);
  const lookStateRef = useRef({ x: 0, y: 0 });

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
      spine: findBone(/(^|[:_])spine$/i),
      chest:
        findBone(/(^|[:_])(spine2|upperchest|chest)$/i) ??
        findBone(/(^|[:_])spine1$/i),
      neck: findBone(/(^|[:_])neck$/i),
      head: findBone(/(^|[:_])head$/i),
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

    actionsMap.current = map;
    clipTargetsRef.current = targetsByClip;
    onReady?.();

    const onFinished = (e: { action: THREE.AnimationAction }) => {
      const activeName = currentClipRef.current;
      if (e.action === map[activeName]) {
        animFinishedRef.current = true;
      }
    };
    mixer.addEventListener("finished", onFinished);

    return () => {
      mixer.removeEventListener("finished", onFinished);
      mixer.stopAllAction();
    };
  }, [gltf.scene, gltf.animations, mixer, onReady]);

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
    hasFinishedPoseRef.current = false;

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
    // Play chapter animation once and hold final pose cleanly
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

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const activeClip = currentClipRef.current;
    const animatedSet = clipTargetsRef.current[activeClip] ?? new Set<string>();
    const b = bonesRef.current;
    const rest = restQuatsRef.current;

    if (!hasFinishedPoseRef.current) {
      // Advance skeletal animation cleanly until the final clamped frame completes
      mixer.update(dt);
      if (animFinishedRef.current) {
        (Object.keys(b) as BoneKey[]).forEach((k) => {
          const bone = b[k];
          if (bone) finishedPoseRef.current[k].copy(bone.quaternion);
        });
        hasFinishedPoseRef.current = true;
      }
    } else {
      // Restore exact snapped end-pose BEFORE applying bounded look-at delta (zero accumulation!)
      (["hips", "spine", "chest", "neck", "head"] as BoneKey[]).forEach((k) => {
        const bone = b[k];
        if (bone) {
          bone.quaternion.copy(finishedPoseRef.current[k]);
        }
      });
    }

    // Keep LeftEye, RightEye, and any un-animated bone strictly at natural rest pose
    (Object.keys(b) as BoneKey[]).forEach((k) => {
      const bone = b[k];
      if (bone && (!animatedSet.has(bone.name) || k === "leftEye" || k === "rightEye")) {
        bone.quaternion.copy(rest[k]);
      }
    });

    // Pin Hips horizontally inside local root so root motion stays centered
    if (b.hips) {
      b.hips.position.x = 0;
      b.hips.position.z = 0;
    }

    // Report hand midpoint & push progress for PushedBookshelf during 'work' chapter
    if (pushStateRef) {
      const isPush = activeClip === "push" && !animFinishedRef.current;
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
          b.leftHand.getWorldPosition(tmp.vecL);
          b.rightHand.getWorldPosition(tmp.vecR);
          parentObj.worldToLocal(tmp.vecL);
          parentObj.worldToLocal(tmp.vecR);
          pushStateRef.current.handMid
            .addVectors(tmp.vecL, tmp.vecR)
            .multiplyScalar(0.5);
        }
      }
    }

    const baseBodyYaw =
      activeClip === "landing"
        ? -0.45
        : activeClip === "push"
        ? 0.55
        : 0;

    // While chapter animation plays: zero cursor influence.
    // Once finished: smoothly look toward cursor using balanced full-body posture (no corkscrew twisting).
    const wantX = animFinishedRef.current && cursor.current.hasMoved ? cursor.current.x : 0;
    const wantY = animFinishedRef.current && cursor.current.hasMoved ? cursor.current.y : 0;
    const blend = 1 - Math.exp(-4.2 * dt);
    lookStateRef.current.x = THREE.MathUtils.lerp(lookStateRef.current.x, wantX, blend);
    lookStateRef.current.y = THREE.MathUtils.lerp(lookStateRef.current.y, wantY, blend);

    const lx = THREE.MathUtils.clamp(lookStateRef.current.x, -1, 1);
    const ly = THREE.MathUtils.clamp(lookStateRef.current.y, -1, 1);

    if (rootRef.current) {
      rootRef.current.position.set(0, -1.04, 0);
      // Gentle root stance turn toward cursor (approx +-11.5 deg), zero root forward/back tilt
      const totalRootYaw = baseBodyYaw + lx * 0.2;
      rootRef.current.rotation.set(0, totalRootYaw, 0);
      rootRef.current.updateMatrixWorld(true);

      if (Math.abs(lx) > 0.002 || Math.abs(ly) > 0.002) {
        // Horizontal right axis derived strictly from character world yaw (immune to bone local axes)
        tmp.facingRight
          .set(Math.cos(totalRootYaw), 0, -Math.sin(totalRootYaw))
          .normalize();

        const applyWorldDelta = (
          bone: THREE.Object3D | null,
          yaw: number,
          pitch: number
        ) => {
          if (!bone || !bone.parent) return;
          bone.parent.getWorldQuaternion(tmp.qParentWorld);
          tmp.qParentInv.copy(tmp.qParentWorld).invert();

          tmp.qYaw.setFromAxisAngle(tmp.worldUp, yaw);
          tmp.qPitch.setFromAxisAngle(tmp.facingRight, pitch);
          tmp.qDelta.multiplyQuaternions(tmp.qYaw, tmp.qPitch);
          tmp.qLocalDelta
            .copy(tmp.qParentInv)
            .multiply(tmp.qDelta)
            .multiply(tmp.qParentWorld);
          bone.quaternion.premultiply(tmp.qLocalDelta);
          bone.updateMatrixWorld(true);
        };

        // Balanced kinematic chain: stable hips + subtle spine/chest weight shift + natural neck/head look
        applyWorldDelta(b.spine, lx * 0.06, -ly * 0.025);
        applyWorldDelta(b.chest, lx * 0.08, -ly * 0.03);
        applyWorldDelta(b.neck, lx * 0.07, -ly * 0.045);
        applyWorldDelta(b.head, lx * 0.14, -ly * 0.08);
      }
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
  onReady,
}: {
  chapter: CharacterChapter;
  onReady?: () => void;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);

  useEffect(() => {
    onReady?.();
  }, [onReady]);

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
