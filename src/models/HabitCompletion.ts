import mongoose, { Schema, Document, Model } from "mongoose";

export interface IHabitCompletionDocument extends Document {
  habitId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  dateString: string; // YYYY-MM-DD
  completedAt: Date;
}

const HabitCompletionSchema = new Schema<IHabitCompletionDocument>(
  {
    habitId: {
      type: Schema.Types.ObjectId,
      ref: "Habit",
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
    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index ensuring one completion record per habit per day
HabitCompletionSchema.index({ habitId: 1, dateString: 1 }, { unique: true });
HabitCompletionSchema.index({ userId: 1, dateString: 1 });

export const HabitCompletion: Model<IHabitCompletionDocument> =
  mongoose.models.HabitCompletion ||
  mongoose.model<IHabitCompletionDocument>("HabitCompletion", HabitCompletionSchema);

export default HabitCompletion;
