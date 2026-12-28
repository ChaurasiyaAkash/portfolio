"use client";

import React from "react";
import type { EducationMilestone } from "@/types/portfolio";

export function WalkingScholarSvg({
  stage,
  stridePhase,
}: {
  stage: EducationMilestone["character_stage"];
  stridePhase: number;
}) {
  const isHorizon = stage === "horizon";
  const legSwing = isHorizon ? 0 : Math.sin(stridePhase * Math.PI * 6) * 10;
  const armSwing = isHorizon ? 0 : Math.cos(stridePhase * Math.PI * 6) * 8;

  // Natural maturation in stature & accessories across stages
  const heightScale =
    stage === "school"
      ? 0.82
      : stage === "secondary"
      ? 0.9
      : stage === "btech"
      ? 0.96
      : 1.0;

  return (
    <svg
      viewBox="0 0 110 120"
      className="h-24 w-24 overflow-visible"
      aria-hidden="true"
    >
      <g transform={`translate(55, 110) scale(${heightScale}) translate(-55, -110)`}>
        {/* Ground shadow */}
        <ellipse
          cx="55"
          cy="112"
          rx="18"
          ry="4"
          fill="var(--border)"
          opacity="0.7"
        />

        {/* Backpack for early / B.Tech stages */}
        {(stage === "school" || stage === "secondary" || stage === "btech") && (
          <rect
            x="33"
            y="45"
            width="13"
            height="24"
            rx="5"
            fill="var(--accent-warm)"
            opacity="0.85"
          />
        )}

        {/* Legs */}
        <line
          x1="52"
          y1="76"
          x2={52 - legSwing}
          y2="108"
          stroke="var(--ink)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <line
          x1="58"
          y1="76"
          x2={58 + legSwing}
          y2="108"
          stroke="var(--ink)"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Torso */}
        <rect
          x="44"
          y="42"
          width="22"
          height="36"
          rx="9"
          fill="var(--accent)"
        />

        {/* Head */}
        <circle cx="55" cy="27" r="11" fill="var(--ink)" />

        {/* Research / Graduation accessory */}
        {stage === "mtech" && (
          <rect
            x="66"
            y="52"
            width="15"
            height="11"
            rx="2"
            fill="var(--surface)"
            stroke="var(--ink)"
            strokeWidth="2"
          />
        )}

        {stage === "btech" && (
          <rect
            x="65"
            y="54"
            width="13"
            height="5"
            rx="2"
            fill="#e5dfd5"
            stroke="var(--accent-warm)"
            strokeWidth="1.5"
          />
        )}

        {/* Arms: At Stop 6 (Horizon), right hand rises to brow shielding eyes */}
        {isHorizon ? (
          <>
            <line
              x1="46"
              y1="48"
              x2="40"
              y2="72"
              stroke="var(--ink)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M 64 48 L 72 34 L 62 22"
              fill="none"
              stroke="var(--ink)"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ) : (
          <>
            <line
              x1="47"
              y1="48"
              x2={42 - armSwing}
              y2="70"
              stroke="var(--ink)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <line
              x1="63"
              y1="48"
              x2={68 + armSwing}
              y2="70"
              stroke="var(--ink)"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </>
        )}
      </g>
    </svg>
  );
}
