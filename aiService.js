import dotenv from "dotenv";
dotenv.config();
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Analyze review using GPT
export const analyzeReview = async (reviewText) => {
  try {
    const prompt = `
Analyze this hospital patient review.
Return JSON:
{
  sentiment: Positive/Neutral/Negative,
  emotion: Anger/Fear/Satisfaction/Frustration,
  category: Waiting Time/Doctor Behavior/Staff Behavior/Hygiene/Billing/Emergency Delay/Treatment Quality,
  riskLevel: Low/Medium/High,
  summary: Short one-line summary
}
Review: ${reviewText}
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.2,
    });

    const content = response.choices[0].message.content;

    // Extract JSON safely
    const jsonStart = content.indexOf("{");
    const jsonEnd = content.lastIndexOf("}");
    const jsonString = content.substring(jsonStart, jsonEnd + 1);

    return JSON.parse(jsonString);
  } catch (error) {
    console.error("AI Analysis Error:", error.message);

    // Fallback if AI fails
    return {
      sentiment: "Neutral",
      emotion: "Satisfaction",
      category: "Treatment Quality",
      riskLevel: "Low",
      summary: "Unable to analyze review",
    };
  }
};

// Escalation Logic
export const shouldEscalate = (analysis, rating) => {
  if (
    analysis.sentiment === "Negative" &&
    rating <= 2 &&
    (analysis.category === "Emergency Delay" ||
      analysis.category === "Hygiene")
  ) {
    return true;
  }
  return false;
};

// Generate weekly summary
export const generateWeeklySummary = async (reviews) => {
  try {
    const combined = reviews.map((r) => r.reviewText).join("\n");

    const prompt = `
You are a hospital analytics assistant.
Summarize these patient reviews into a short executive weekly summary.
Highlight risks and improvement areas.
Reviews:
${combined}
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.4,
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error("Summary Error:", error.message);
    return "Unable to generate summary.";
  }
};