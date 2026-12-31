import mongoose from "mongoose";

const getCurrentYear = () =>
  Number(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Cairo",
      year: "numeric",
    }).format(new Date())
  );

const goalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    level: {
      type: String,
      required: true,
      trim: true,
    },
    year: {
      type: Number,
      default: getCurrentYear,
      min: 2000,
      max: 2100,
      index: true,
    },
    done: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

goalSchema.index({ userId: 1, year: 1, level: 1 });

export const plan =
  mongoose.models.Goal || mongoose.model("Goal", goalSchema);