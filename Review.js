import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    branch: {
      type: String,
      required: true,
    },
    department: {
      type: String,
      enum: ["Emergency", "OPD", "Surgery", "ICU", "Billing"],
      required: true,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },
    reviewText: {
      type: String,
      required: true,
    },
    sentiment: {
      type: String,
      enum: ["Positive", "Neutral", "Negative"],
    },
    emotion: {
      type: String,
      enum: ["Anger", "Fear", "Satisfaction", "Frustration"],
    },
    category: {
      type: String,
      enum: [
        "Waiting Time",
        "Doctor Behavior",
        "Staff Behavior",
        "Hygiene",
        "Billing",
        "Emergency Delay",
        "Treatment Quality",
      ],
    },
    riskLevel: {
      type: String,
      enum: ["Low", "Medium", "High"],
    },
    summary: {
      type: String,
    },
    escalated: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Review", reviewSchema);