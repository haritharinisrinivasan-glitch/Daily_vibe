/**
 * The achievement catalog. Kept here so both the GET route (which seeds an
 * empty collection) and the unlock engine use one source of truth.
 */
export const defaultAchievements = [
  {
    code: "FIRST_TASK",
    title: "First Step",
    description: "Mark your first daily task complete",
    icon: "CheckCircle2",
    category: "tasks",
    requirementThreshold: 1,
    points: 20,
  },
  {
    code: "TASK_MASTER_10",
    title: "Master of Action",
    description: "Complete 10 total daily tasks",
    icon: "CheckCircle2",
    category: "tasks",
    requirementThreshold: 10,
    points: 50,
  },
  {
    code: "STREAK_3",
    title: "Spark Ignited",
    description: "Maintain any habit streak for 3 continuous days",
    icon: "Flame",
    category: "habits",
    requirementThreshold: 3,
    points: 30,
  },
  {
    code: "STREAK_7",
    title: "Unshakable Routine",
    description: "Reach a 7-day habit streak",
    icon: "Flame",
    category: "habits",
    requirementThreshold: 7,
    points: 100,
  },
  {
    code: "FIRST_JOURNAL",
    title: "Mindful Words",
    description: "Write your first entry in your personal journal",
    icon: "BookOpen",
    category: "journal",
    requirementThreshold: 1,
    points: 25,
  },
  {
    code: "MOOD_WEEK",
    title: "Emotional Clarity",
    description: "Log your mood on 7 different days",
    icon: "Smile",
    category: "mood",
    requirementThreshold: 7,
    points: 75,
  },
  {
    code: "CHALLENGE_CHAMPION",
    title: "Explorer Spirit",
    description: "Conquer 5 curated daily challenges",
    icon: "Trophy",
    category: "challenges",
    requirementThreshold: 5,
    points: 80,
  },
] as const;

export type AchievementCategory =
  | "tasks"
  | "habits"
  | "mood"
  | "challenges"
  | "journal"
  | "overall";
