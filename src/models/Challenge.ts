import mongoose, { Schema, Document, Model } from "mongoose";

export interface IChallengeDocument extends Document {
  title: string;
  description: string;
  category: "learning" | "creativity" | "productivity" | "wellness" | "general";
  period: "daily" | "weekly";
  points: number;
  iconName?: string;
  active: boolean;
}

const ChallengeSchema = new Schema<IChallengeDocument>(
  {
    title: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ["learning", "creativity", "productivity", "wellness", "general"],
      required: true,
    },
    period: {
      type: String,
      enum: ["daily", "weekly"],
      default: "daily",
    },
    points: {
      type: Number,
      required: true,
      default: 25,
    },
    iconName: {
      type: String,
      default: "Compass",
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Challenge: Model<IChallengeDocument> =
  mongoose.models.Challenge || mongoose.model<IChallengeDocument>("Challenge", ChallengeSchema);

export default Challenge;
