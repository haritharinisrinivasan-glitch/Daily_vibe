import confetti from "canvas-confetti";
import type { IUnlockedAchievement } from "@/types";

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

type ToastFn = (options: {
  title: string;
  description?: string;
  type?: "success" | "error" | "info";
  duration?: number;
}) => void;

/**
 * Celebrates any achievement the API just unlocked. Shared so every action that
 * can unlock one (task, habit, mood, journal, challenge) behaves the same.
 */
export function announceAchievements(unlocked: IUnlockedAchievement[] | undefined, toast: ToastFn) {
  if (!unlocked || unlocked.length === 0) return;

  celebrate("medium");

  for (const achievement of unlocked) {
    toast({
      title: `Achievement unlocked: ${achievement.title}`,
      description: `${achievement.description} · +${achievement.points} points`,
      type: "success",
      duration: 6000,
    });
  }
}
