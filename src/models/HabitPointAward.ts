import mongoose, { Schema, Document, Model } from "mongoose";

/**
 * Records that points were awarded for a habit on a given day.
 *
 * Habit completions are deleted when a user un-ticks a habit, so the completion
 * row alone cannot tell us whether points were already paid out. This marker
 * survives un-ticking, which means toggling a habit on and off can only ever
 * award points once per day.
 */
export interface IHabitPointAwardDocument extends Document {
  userId: mongoose.Types.ObjectId;
  habitId: mongoose.Types.ObjectId;
  dateString: string; // YYYY-MM-DD
}

const HabitPointAwardSchema = new Schema<IHabitPointAwardDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    habitId: {
      type: Schema.Types.ObjectId,
      ref: "Habit",
      required: true,
    },
    dateString: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

HabitPointAwardSchema.index({ userId: 1, habitId: 1, dateString: 1 }, { unique: true });

export const HabitPointAward: Model<IHabitPointAwardDocument> =
  mongoose.models.HabitPointAward ||
  mongoose.model<IHabitPointAwardDocument>("HabitPointAward", HabitPointAwardSchema);

export default HabitPointAward;
