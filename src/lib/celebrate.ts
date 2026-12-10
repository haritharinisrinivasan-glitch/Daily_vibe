import confetti from "canvas-confetti";

/**
 * Small, tasteful celebration burst. Used when the user completes something so
 * progress feels rewarded instead of silent.
 */
export function celebrate(intensity: "small" | "medium" = "small") {
  if (typeof window === "undefined") return;

  confetti({
    particleCount: intensity === "medium" ? 90 : 45,
    spread: 70,
    startVelocity: 32,
    gravity: 0.9,
    scalar: 0.85,
    ticks: 140,
    origin: { y: 0.72 },
    colors: ["#34452E", "#5C6B4A", "#AEC09B", "#E4C77B", "#F7F5ED"],
    disableForReducedMotion: true,
  });
}
