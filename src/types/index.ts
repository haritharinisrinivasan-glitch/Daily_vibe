export type Priority = "low" | "medium" | "high" | "urgent";
export type TaskStatus = "pending" | "completed";

export interface ITask {
  _id: string;
  userId: string;
  title: string;
  description?: string;
  priority: Priority;
  status: TaskStatus;
  dueDate?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type MoodCategory = "happy" | "calm" | "excited" | "tired" | "stressed" | "sad";

export interface IMood {
  _id: string;
  userId: string;
  dateString: string; // YYYY-MM-DD
  category: MoodCategory;
  intensity: number; // 1 to 5
  note?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export type HabitFrequency = "daily" | "weekly_custom";

export interface IHabit {
  _id: string;
  userId: string;
  title: string;
  description?: string;
  category: string;
  frequency: HabitFrequency;
  weeklyDays: number[]; // 0 for Sunday, 1 for Monday, etc.
  targetCountPerDay: number;
  streak: number;
  bestStreak: number;
  isCompletedToday?: boolean;
  archived?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IHabitCompletion {
  _id: string;
  habitId: string;
  userId: string;
  dateString: string; // YYYY-MM-DD
  completedAt: string;
}

export type ChallengeCategory = "learning" | "creativity" | "productivity" | "wellness" | "general";
export type ChallengePeriod = "daily" | "weekly";

export interface IChallenge {
  _id: string;
  title: string;
  description: string;
  category: ChallengeCategory;
  period: ChallengePeriod;
  points: number;
  iconName?: string;
  isCompleted?: boolean;
}

export interface IJournalImage {
  url: string;
  publicId: string;
}

export interface IJournal {
  _id: string;
  userId: string;
  title: string;
  content: string;
  tags: string[];
  images: IJournalImage[];
  createdAt: string;
  updatedAt: string;
}

export interface IUnlockedAchievement {
  code: string;
  title: string;
  description: string;
  icon: string;
  points: number;
}

export interface IAchievement {
  _id: string;
  code: string;
  title: string;
  description: string;
  icon: string;
  category: "tasks" | "habits" | "mood" | "challenges" | "journal" | "overall";
  requirementThreshold: number;
  points: number;
  unlockedAt?: string;
  progress?: number;
}

export interface IUser {
  _id: string;
  name: string;
  email: string;
  passwordStrength?: "weak" | "medium" | "strong";
  avatarUrl?: string;
  avatarPublicId?: string;
  points: number;
  streakCount: number;
  preferences: {
    timezone: string;
    theme: "light" | "system";
    reminderNotifications: boolean;
    weeklyDigest?: boolean;
  };
  createdAt: string;
}

export interface IDashboardData {
  user: {
    name: string;
    email: string;
    avatarUrl?: string;
    points: number;
    streakCount: number;
  };
  quote: {
    text: string;
    author: string;
  };
  tasksSummary: {
    total: number;
    completed: number;
    completionPercentage: number;
    pendingTasks: ITask[];
  };
  habitsSummary: {
    total: number;
    completedToday: number;
    completionPercentage: number;
    habits: IHabit[];
  };
  todayMood?: IMood | null;
  dailyChallenge?: IChallenge | null;
  weeklyActivity: {
    day: string;
    tasksCompleted: number;
    habitsCompleted: number;
  }[];
}
