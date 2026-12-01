import mongoose, { Schema, Document, Model } from "mongoose";

export interface IJournalDocument extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  content: string;
  tags: string[];
  images: {
    url: string;
    publicId: string;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const JournalSchema = new Schema<IJournalDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Journal title is required"],
      trim: true,
      maxlength: [150, "Title cannot exceed 150 characters"],
    },
    content: {
      type: String,
      required: [true, "Journal content is required"],
      maxlength: [20000, "Content cannot exceed 20,000 characters"],
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, required: true },
      },
    ],
  },
  {
    timestamps: true,
  }
);

JournalSchema.index({ userId: 1, createdAt: -1 });

export const Journal: Model<IJournalDocument> =
  mongoose.models.Journal || mongoose.model<IJournalDocument>("Journal", JournalSchema);

export default Journal;
