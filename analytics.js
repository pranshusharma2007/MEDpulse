import express from "express";
import Review from "../models/Review.js";

const router = express.Router();

// GET /api/analytics
router.get("/", async (req, res, next) => {
  try {
    const totalReviews = await Review.countDocuments();

    const sentimentCounts = await Review.aggregate([
      { $group: { _id: "$sentiment", count: { $sum: 1 } } },
    ]);

    const departmentCounts = await Review.aggregate([
      { $group: { _id: "$department", count: { $sum: 1 } } },
    ]);

    const branchCounts = await Review.aggregate([
      { $group: { _id: "$branch", count: { $sum: 1 } } },
    ]);

    const escalatedCount = await Review.countDocuments({ escalated: true });

    const weeklyTrend = await Review.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      },
      {
        $group: {
          _id: {
            date: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
            },
            sentiment: "$sentiment",
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.date": 1 } },
    ]);

    const positive =
      sentimentCounts.find((s) => s._id === "Positive")?.count || 0;

    const negative =
      sentimentCounts.find((s) => s._id === "Negative")?.count || 0;

    const reputationScore =
      totalReviews > 0
        ? (positive / totalReviews) * 100 -
          (negative / totalReviews) * 50
        : 0;

    res.json({
      totalReviews,
      sentimentCounts,
      departmentCounts,
      branchCounts,
      escalatedCount,
      weeklyTrend,
      reputationScore: reputationScore.toFixed(2),
    });
  } catch (error) {
    next(error);
  }
});

export default router;