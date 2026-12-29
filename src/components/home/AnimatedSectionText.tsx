"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

/**
 * 1. Letter-by-letter Typewriter reveal (used on Hero)
 */
export function TypewriterText({
  text,
  speedMs = 38,
  delayMs = 0,
  className = "",
  showCursor = true,
}: {
  text: string;
  speedMs?: number;
  delayMs?: number;
  className?: string;
  showCursor?: boolean;
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(0);
    let intervalId: ReturnType<typeof setInterval> | null = null;
    const startTimer = setTimeout(() => {
      intervalId = setInterval(() => {
        setCount((prev) => {
          if (prev >= text.length) {
            if (intervalId) clearInterval(intervalId);
            return prev;
          }
          return prev + 1;
        });
      }, speedMs);
    }, delayMs);

    return () => {
      clearTimeout(startTimer);
      if (intervalId) clearInterval(intervalId);
    };
  }, [text, speedMs, delayMs]);

  const done = count >= text.length;

  return (
    <span className={className}>
      {text.slice(0, count)}
      {showCursor && (
        <span
          aria-hidden="true"
          className={`ml-0.5 inline-block h-[0.9em] w-[2px] align-middle bg-current ${
            done ? "animate-pulse" : ""
          }`}
        />
      )}
    </span>
  );
}

/**
 * 2. Word-by-word editorial blur & rise reveal (used on About)
 */
export function WordRevealText({
  text,
  className = "",
  delay = 0,
}: {
  text: string;
  className?: string;
  delay?: number;
}) {
  const words = text.split(" ");
  return (
    <span className={`inline-flex flex-wrap gap-x-[0.28em] ${className}`}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{
            duration: 0.4,
            delay: delay + idx * 0.045,
            ease: "easeOut",
          }}
          className="inline-block"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}

/**
 * 3. Mask-up line reveal (used on Work)
 */
export function MaskLineText({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        initial={{ y: "105%", opacity: 0 }}
        whileInView={{ y: "0%", opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{
          duration: 0.55,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="block"
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * 4. Character-by-character spring rise (used on Contact "Say hi.")
 */
export function SpringCharsText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const chars = Array.from(text);
  return (
    <span className={`inline-flex flex-wrap ${className}`}>
      {chars.map((ch, idx) => (
        <motion.span
          key={`${ch}-${idx}`}
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{
            type: "spring",
            stiffness: 260,
            damping: 18,
            delay: idx * 0.045,
          }}
          className="inline-block whitespace-pre"
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}
