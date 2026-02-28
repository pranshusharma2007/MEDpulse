import express from "express";
import Review from "../models/Review.js";
import { analyzeReview, shouldEscalate, generateWeeklySummary } from "../services/aiService.js";

const router = express.Router();

// POST /api/reviews
router.post("/", async (req, res, next) => {
  try {
    const { branch, department, rating, reviewText } = req.body;

    if (!branch || !department || !rating || !reviewText) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // 1️⃣ AI Analysis
    const analysis = await analyzeReview(reviewText);

    // 2️⃣ Escalation Logic
    const escalated = shouldEscalate(analysis, rating);

    // 3️⃣ Save to DB
    const newReview = new Review({
      branch,
      department,
      rating,
      reviewText,
      sentiment: analysis.sentiment,
      emotion: analysis.emotion,
      category: analysis.category,
      riskLevel: analysis.riskLevel,
      summary: analysis.summary,
      escalated,
    });

    const saved = await newReview.save();

    res.status(201).json(saved);
  } catch (error) {
    next(error);
  }
});

// GET /api/reviews
router.get("/", async (req, res, next) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    next(error);
  }
});

// POST /api/reviews/generate-summary
router.post("/generate-summary", async (req, res, next) => {
  try {
    const recentReviews = await Review.find()
      .sort({ createdAt: -1 })
      .limit(20);

    const summary = await generateWeeklySummary(recentReviews);

    res.json({ summary });
  } catch (error) {
    next(error);
  }
});

export default router;