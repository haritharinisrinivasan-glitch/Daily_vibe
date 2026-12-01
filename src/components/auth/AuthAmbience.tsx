"use client";

import React, { useEffect } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

const SPARKLES = [
  { top: "14%", left: "12%", size: 6, delay: 0 },
  { top: "26%", left: "82%", size: 4, delay: 0.8 },
  { top: "62%", left: "8%", size: 5, delay: 1.6 },
  { top: "74%", left: "86%", size: 7, delay: 0.4 },
  { top: "44%", left: "92%", size: 3, delay: 2.1 },
  { top: "86%", left: "38%", size: 4, delay: 1.2 },
];

/**
 * Soft, pointer-reactive background for the auth screens.
 * Blobs drift with the mouse and gentle sparkles float upward.
 */
export function AuthAmbience() {
  const reduceMotion = useReducedMotion();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothX = useSpring(pointerX, { stiffness: 55, damping: 20, mass: 0.6 });
  const smoothY = useSpring(pointerY, { stiffness: 55, damping: 20, mass: 0.6 });

  const orbOneX = useTransform(smoothX, [-1, 1], [-26, 26]);
  const orbOneY = useTransform(smoothY, [-1, 1], [-18, 18]);
  const orbTwoX = useTransform(smoothX, [-1, 1], [22, -22]);
  const orbTwoY = useTransform(smoothY, [-1, 1], [16, -16]);
  const orbThreeX = useTransform(smoothX, [-1, 1], [-14, 14]);

  useEffect(() => {
    if (reduceMotion) return;

    const handleMove = (event: MouseEvent) => {
      const x = (event.clientX / window.innerWidth) * 2 - 1;
      const y = (event.clientY / window.innerHeight) * 2 - 1;
      pointerX.set(x);
      pointerY.set(y);
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, [pointerX, pointerY, reduceMotion]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <motion.div
        style={{ x: orbOneX, y: orbOneY }}
        className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(155,168,135,0.34),transparent_70%)] blur-3xl"
      />
      <motion.div
        style={{ x: orbTwoX, y: orbTwoY }}
        className="absolute -bottom-44 -right-40 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(101,118,75,0.22),transparent_70%)] blur-3xl"
      />
      <motion.div
        style={{ x: orbThreeX }}
        className="absolute left-1/2 top-1/3 h-[340px] w-[340px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(232,231,216,0.55),transparent_70%)] blur-3xl"
      />

      {SPARKLES.map((sparkle, index) => (
        <motion.span
          key={index}
          className="absolute rounded-full bg-olive-sage/60"
          style={{
            top: sparkle.top,
            left: sparkle.left,
            width: sparkle.size,
            height: sparkle.size,
          }}
          animate={
            reduceMotion
              ? undefined
              : {
                  y: [0, -16, 0],
                  opacity: [0.25, 0.9, 0.25],
                  scale: [1, 1.35, 1],
                }
          }
          transition={{
            duration: 5.5,
            delay: sparkle.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
