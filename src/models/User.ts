import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUserDocument extends Document {
  name: string;
  email: string;
  passwordHash: string;
  passwordStrength?: "weak" | "medium" | "strong";
  /** SHA-256 of the single-use reset token. Never the raw token. */
  resetPasswordTokenHash?: string;
  resetPasswordExpiresAt?: Date;
  avatarUrl?: string;
  avatarPublicId?: string;
  points: number;
  streakCount: number;
  preferences: {
    timezone: string;
    theme: "light" | "system";
    reminderNotifications: boolean;
    weeklyDigest: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUserDocument>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [60, "Name cannot exceed 60 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required"],
      // Never returned by a query unless explicitly asked for with
      // .select("+passwordHash"). One forgotten projection would otherwise
      // hand out the hash from any endpoint that returns a user document.
      select: false,
    },
    /**
     * Strength of the password at signup time (never the password itself).
     * Useful for nudging users to upgrade weak credentials later.
     */
    passwordStrength: {
      type: String,
      enum: ["weak", "medium", "strong"],
    },
    /**
     * Password reset flow. Only a SHA-256 hash of the emailed token is stored,
     * so a database leak cannot be used to reset anyone's password.
     */
    resetPasswordTokenHash: {
      type: String,
      select: false,
      index: true,
    },
    resetPasswordExpiresAt: {
      type: Date,
      select: false,
    },
    avatarUrl: {
      type: String,
      default: "",
    },
    avatarPublicId: {
      type: String,
      default: "",
    },
    points: {
      type: Number,
      default: 0,
      min: 0,
    },
    streakCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    preferences: {
      timezone: {
        type: String,
        default: "UTC",
      },
      theme: {
        type: String,
        enum: ["light", "system"],
        default: "light",
      },
      reminderNotifications: {
        type: Boolean,
        default: true,
      },
      weeklyDigest: {
        type: Boolean,
        default: false,
      },
    },
  },
  {
    timestamps: true,
  }
);

export const User: Model<IUserDocument> =
  mongoose.models.User || mongoose.model<IUserDocument>("User", UserSchema);

export default User;
