import mongoose, { Schema, Document, Model } from "mongoose";

export interface IChallengeCompletionDocument extends Document {
  challengeId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  dateString: string; // YYYY-MM-DD
  pointsEarned: number;
  completedAt: Date;
}

const ChallengeCompletionSchema = new Schema<IChallengeCompletionDocument>(
  {
    challengeId: {
      type: Schema.Types.ObjectId,
      ref: "Challenge",
      required: true,
      index: true,
    },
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
    pointsEarned: {
      type: Number,
      required: true,
    },
    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate completions for the same challenge by the user on the same day
ChallengeCompletionSchema.index({ challengeId: 1, userId: 1, dateString: 1 }, { unique: true });

export const ChallengeCompletion: Model<IChallengeCompletionDocument> =
  mongoose.models.ChallengeCompletion ||
  mongoose.model<IChallengeCompletionDocument>("ChallengeCompletion", ChallengeCompletionSchema);

export default ChallengeCompletion;
