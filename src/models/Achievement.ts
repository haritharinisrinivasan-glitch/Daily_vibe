import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAchievementDocument extends Document {
  code: string;
  title: string;
  description: string;
  icon: string;
  category: "tasks" | "habits" | "mood" | "challenges" | "journal" | "overall";
  requirementThreshold: number;
  points: number;
}

const AchievementSchema = new Schema<IAchievementDocument>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    icon: {
      type: String,
      default: "Award",
    },
    category: {
      type: String,
      enum: ["tasks", "habits", "mood", "challenges", "journal", "overall"],
      required: true,
    },
    requirementThreshold: {
      type: Number,
      required: true,
      min: 1,
    },
    points: {
      type: Number,
      required: true,
      default: 20,
    },
  },
  {
    timestamps: true,
  }
);

export const Achievement: Model<IAchievementDocument> =
  mongoose.models.Achievement ||
  mongoose.model<IAchievementDocument>("Achievement", AchievementSchema);

export default Achievement;
