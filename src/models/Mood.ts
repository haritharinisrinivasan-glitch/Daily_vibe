import mongoose, { Schema, Document, Model } from "mongoose";

export interface IMoodDocument extends Document {
  userId: mongoose.Types.ObjectId;
  dateString: string; // YYYY-MM-DD
  category: "happy" | "calm" | "excited" | "tired" | "stressed" | "sad";
  intensity: number;
  note?: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const MoodSchema = new Schema<IMoodDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    dateString: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ["happy", "calm", "excited", "tired", "stressed", "sad"],
      required: true,
    },
    intensity: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      default: 3,
    },
    note: {
      type: String,
      trim: true,
      maxlength: [1000, "Reflection note cannot exceed 1000 characters"],
      default: "",
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate entries for the same user on the same date
MoodSchema.index({ userId: 1, dateString: 1 }, { unique: true });

export const Mood: Model<IMoodDocument> =
  mongoose.models.Mood || mongoose.model<IMoodDocument>("Mood", MoodSchema);

export default Mood;
