import express from "express";
import fetch from "node-fetch";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// <-- Paste your OpenRouter API key here
const OPENROUTER_API_KEY = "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";

app.post("/api/openrouter", async (req, res) => {
  try {
    const { query } = req.body;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "minimax/minimax-m2:free",
        messages: [
          {
            role: "system",
            content: `You are an advanced agricultural AI monitoring system.
Respond ONLY in strict JSON.
JSON structure:
{
  "sensors": {"soilMoisture": number, "pH": number, "waterLevel": number, "temperature": number, "sunlight": number},
  "bestCrops": [string],
  "aiTips": [string],
  "plantHealth": "Good" | "Moderate" | "Bad",
  "farmDesc": string,
  "alerts": [string]
}
No explanations, no markdown, no text outside JSON.`
          },
          { role: "user", content: query }
        ]
      })
    });

    const text = await response.text();

    if (!response.ok) {
      console.error("⚠️ OpenRouter API error:", response.status, text);
      return res.status(500).json({
        error: "OpenRouter API error",
        status: response.status,
        details: text
      });
    }

    const data = JSON.parse(text);
    const answer_text = data.choices?.[0]?.message?.content?.trim() || null;

    if (!answer_text) {
      console.error("⚠️ No valid AI response received:", data);
      return res.status(500).json({ error: "AI response missing" });
    }

    res.json({ answer_text });

  } catch (err) {
    console.error("🔥 Server AI error:", err);
    res.status(500).json({
      error: "Server error",
      message: err.message,
      stack: err.stack
    });
  }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`🚀 AI backend running on http://localhost:${PORT}`));
