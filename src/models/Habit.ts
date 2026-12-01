import mongoose, { Schema, Document, Model } from "mongoose";

export interface IHabitDocument extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  category: string;
  frequency: "daily" | "weekly_custom";
  weeklyDays: number[];
  targetCountPerDay: number;
  streak: number;
  bestStreak: number;
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const HabitSchema = new Schema<IHabitDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Habit title is required"],
      trim: true,
      maxlength: [100, "Habit title cannot exceed 100 characters"],
    },
    category: {
      type: String,
      required: true,
      default: "Wellness",
    },
    frequency: {
      type: String,
      enum: ["daily", "weekly_custom"],
      default: "daily",
    },
    weeklyDays: {
      type: [Number],
      default: [0, 1, 2, 3, 4, 5, 6],
    },
    targetCountPerDay: {
      type: Number,
      default: 1,
    },
    streak: {
      type: Number,
      default: 0,
    },
    bestStreak: {
      type: Number,
      default: 0,
    },
    archived: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

HabitSchema.index({ userId: 1, archived: 1 });

export const Habit: Model<IHabitDocument> =
  mongoose.models.Habit || mongoose.model<IHabitDocument>("Habit", HabitSchema);

export default Habit;
