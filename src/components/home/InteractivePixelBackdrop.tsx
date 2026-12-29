"use client";

import React, { useEffect, useRef } from "react";
import type { CharacterChapter } from "@/components/three/ScholarCharacter3D";
import type { StudioAtmosphere } from "@/components/home/Home3DStage";

interface PixelCell {
  x: number;
  y: number;
  seed: number;
  colorIdx: number;
  energy: number;
  activeCluster: boolean;
}

interface RippleWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  strength: number;
}

const DAY_PALETTE = [
  [2, 132, 199],   // Sky 600
  [79, 70, 229],   // Indigo 600
  [13, 148, 136],  // Teal 600
  [217, 119, 6],   // Amber 600
] as const;

const NIGHT_PALETTE = [
  [56, 189, 248],  // Sky 400
  [129, 140, 248], // Indigo 400
  [52, 211, 153],  // Emerald 400
  [163, 230, 53],  // Lime 400
] as const;

export function InteractivePixelBackdrop({
  atmosphere,
  chapter,
}: {
  atmosphere: StudioAtmosphere;
  chapter: CharacterChapter;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const atmosphereRef = useRef<StudioAtmosphere>(atmosphere);
  const ripplesRef = useRef<RippleWave[]>([]);
  const sizeRef = useRef({ w: 0, h: 0 });
  const repaintStaticRef = useRef<(() => void) | null>(null);

  atmosphereRef.current = atmosphere;

  useEffect(() => {
    repaintStaticRef.current?.();
  }, [atmosphere]);

  // Trigger a gentle center ripple whenever the user scrolls to a new chapter
  useEffect(() => {
    const { w, h } = sizeRef.current;
    if (w <= 0 || h <= 0) return;
    ripplesRef.current.push({
      x: w * 0.5,
      y: h * 0.55,
      radius: 16,
      maxRadius: Math.hypot(w, h) * 0.72,
      strength: 0.48,
    });
    if (ripplesRef.current.length > 5) {
      ripplesRef.current.shift();
    }
  }, [chapter]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let cells: PixelCell[] = [];
    let dpr = 1;
    let width = 0;
    let height = 0;

    const pointer = {
      x: -9999,
      y: -9999,
      inside: false,
      lastMoveTs: 0,
    };

    const rebuildGrid = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      sizeRef.current = { w: width, h: height };

      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);

      const pitch = width < 640 ? 26 : 30;
      const cols = Math.ceil(width / pitch) + 1;
      const rows = Math.ceil(height / pitch) + 1;
      const offsetX = (width - (cols - 1) * pitch) * 0.5;
      const offsetY = (height - (rows - 1) * pitch) * 0.5;

      const nextCells: PixelCell[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const hash = Math.abs(Math.sin(c * 12.9898 + r * 78.233) * 43758.5453) % 1;
          nextCells.push({
            x: offsetX + c * pitch,
            y: offsetY + r * pitch,
            seed: hash,
            colorIdx: Math.floor(hash * 4) % 4,
            energy: 0,
            activeCluster: hash > 0.84,
          });
        }
      }
      cells = nextCells;
    };

    rebuildGrid();

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.inside =
        pointer.x >= -40 &&
        pointer.y >= -40 &&
        pointer.x <= rect.width + 40 &&
        pointer.y <= rect.height + 40;
      pointer.lastMoveTs = performance.now();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

      ripplesRef.current.push({
        x,
        y,
        radius: 8,
        maxRadius: Math.max(width, height) * 0.78,
        strength: 0.95,
      });
      if (ripplesRef.current.length > 5) {
        ripplesRef.current.shift();
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("resize", rebuildGrid, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => rebuildGrid())
        : null;
    resizeObserver?.observe(canvas);

    let rafId = 0;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!document.hidden) {
        const isNight = atmosphereRef.current === "night";
        const palette = isNight ? NIGHT_PALETTE : DAY_PALETTE;
        const t = now * 0.001;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // 1. Soft radial studio backdrop (never flat solid black/white)
        const bgGrad = ctx.createRadialGradient(
          width * 0.5,
          height * 0.44,
          Math.min(width, height) * 0.08,
          width * 0.5,
          height * 0.5,
          Math.max(width, height) * 0.85
        );
        if (isNight) {
          bgGrad.addColorStop(0, "#101726");
          bgGrad.addColorStop(0.55, "#0b0f18");
          bgGrad.addColorStop(1, "#06080d");
        } else {
          bgGrad.addColorStop(0, "#fcfcfa");
          bgGrad.addColorStop(0.58, "#f3f4f6");
          bgGrad.addColorStop(1, "#e7ebf2");
        }
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, width, height);

        // 2. Subtle pointer illumination wash
        const pointerActive =
          pointer.inside && now - pointer.lastMoveTs < 4500;
        if (pointer.inside) {
          const glow = ctx.createRadialGradient(
            pointer.x,
            pointer.y,
            0,
            pointer.x,
            pointer.y,
            240
          );
          glow.addColorStop(
            0,
            isNight ? "rgba(56, 189, 248, 0.085)" : "rgba(2, 132, 199, 0.06)"
          );
          glow.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, width, height);
        }

        // 3. Advance click / chapter ripples
        const ripples = ripplesRef.current;
        for (let r = ripples.length - 1; r >= 0; r--) {
          ripples[r]!.radius += 460 * dt;
          if (ripples[r]!.radius > ripples[r]!.maxRadius) {
            ripples.splice(r, 1);
          }
        }

        // 4. Update and draw crisp interactive pixel matrix
        const influenceRadius = width < 640 ? 125 : 175;
        const influenceRadiusSq = influenceRadius * influenceRadius;
        const decay = Math.exp(-3.4 * dt);
        const linkCandidates: { x: number; y: number; energy: number; rgb: readonly [number, number, number] }[] = [];

        for (let i = 0; i < cells.length; i++) {
          const cell = cells[i]!;
          let targetEnergy = 0;
          let pushX = 0;
          let pushY = 0;

          if (pointer.inside) {
            const dx = cell.x - pointer.x;
            const dy = cell.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < influenceRadiusSq) {
              const dist = Math.sqrt(distSq);
              const falloff = 1 - dist / influenceRadius;
              const boost = Math.pow(falloff, 1.45) * (pointerActive ? 1 : 0.6);
              if (boost > targetEnergy) targetEnergy = boost;

              if (dist > 1) {
                const push = falloff * 3.8;
                pushX = (dx / dist) * push;
                pushY = (dy / dist) * push;
              }
            }
          }

          for (let r = 0; r < ripples.length; r++) {
            const rip = ripples[r]!;
            const dx = cell.x - rip.x;
            const dy = cell.y - rip.y;
            const dist = Math.hypot(dx, dy);
            const band = Math.abs(dist - rip.radius);
            if (band < 48) {
              const fade = 1 - rip.radius / rip.maxRadius;
              const ripBoost = (1 - band / 48) * fade * rip.strength;
              if (ripBoost > targetEnergy) targetEnergy = ripBoost;
            }
          }

          if (targetEnergy > cell.energy) {
            cell.energy += (targetEnergy - cell.energy) * Math.min(1, dt * 18);
          } else {
            cell.energy *= decay;
          }

          const ambientPulse = cell.activeCluster
            ? 0.5 + 0.5 * Math.sin(t * 1.15 + cell.seed * 18)
            : 0;

          const px = cell.x + pushX;
          const py = cell.y + pushY;
          const e = cell.energy;
          const rgb = palette[cell.colorIdx]!;

          if (e > 0.03) {
            const size = 2.4 + e * 4.4;
            const alpha = Math.min(0.9, (isNight ? 0.22 : 0.16) + e * 0.72);
            ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
            ctx.fillRect(
              Math.round(px - size * 0.5),
              Math.round(py - size * 0.5),
              Math.round(size),
              Math.round(size)
            );

            if (e > 0.42 && linkCandidates.length < 18) {
              linkCandidates.push({ x: px, y: py, energy: e, rgb });
            }
          } else if (ambientPulse > 0.05) {
            const size = 2.4 + ambientPulse * 1.1;
            const alpha = (isNight ? 0.12 : 0.09) + ambientPulse * (isNight ? 0.2 : 0.14);
            ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
            ctx.fillRect(
              Math.round(px - size * 0.5),
              Math.round(py - size * 0.5),
              Math.round(size),
              Math.round(size)
            );
          } else {
            const baseAlpha = isNight ? 0.14 : 0.085;
            ctx.fillStyle = isNight
              ? `rgba(148, 163, 184, ${baseAlpha})`
              : `rgba(15, 23, 42, ${baseAlpha})`;
            ctx.fillRect(Math.round(px - 1), Math.round(py - 1), 2, 2);
          }
        }

        // 5. Delicate micro-links between energized pixels right around the cursor
        if (linkCandidates.length > 1 && pointer.inside) {
          ctx.lineWidth = 1;
          for (let i = 0; i < linkCandidates.length; i++) {
            const a = linkCandidates[i]!;
            for (let j = i + 1; j < linkCandidates.length; j++) {
              const b = linkCandidates[j]!;
              const dist = Math.hypot(a.x - b.x, a.y - b.y);
              if (dist > 14 && dist < 44) {
                const alpha = Math.min(0.22, ((a.energy + b.energy) * 0.5) * 0.24);
                ctx.strokeStyle = `rgba(${a.rgb[0]}, ${a.rgb[1]}, ${a.rgb[2]}, ${alpha.toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
              }
            }
          }
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    if (reducedMotion) {
      repaintStaticRef.current = () => renderFrame(performance.now());
      renderFrame(performance.now());
    } else {
      rafId = requestAnimationFrame(renderFrame);
    }

    return () => {
      repaintStaticRef.current = null;
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", rebuildGrid);
      resizeObserver?.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
