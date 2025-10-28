// server.js
import express from 'express';
import fetch from 'node-fetch';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// 🔑 Hardcoded OpenRouter API key for demo
const OPENROUTER_API_KEY = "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"; // Replace with your key

// AI endpoint
app.post('/api/openrouter', async (req, res) => {
  const { query, sensors } = req.body;

  // Debug: log incoming request
  console.log("Incoming query:", query);
  console.log("Sensor data:", sensors);

  const systemPrompt = `You are Krishi Chakra, an AI farm advisor. 
Sensors: ${JSON.stringify(sensors)}
Answer the query in simple, personalized advice.`;

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`
      },
body: JSON.stringify({
  model: "minimax/minimax-m2:free",
  messages: [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: query }
  ]
})

    });

    const data = await response.json();
console.log("Full API response:", JSON.stringify(data, null, 2));

if (data.choices && data.choices[0] && data.choices[0].message) {
    res.json({ answer_text: data.choices[0].message.content });
} else if (data.error) {
    // Handle API errors
    console.error("API returned an error:", data.error);
    res.json({ answer_text: "AI returned an error: " + data.error.message });
} else {
    console.error("Unexpected API response format:", data);
    res.json({ answer_text: "AI returned unexpected data." });
}

  } catch (err) {
    // Debug: log the full error
    console.error("Error connecting to AI:", err);
    res.json({ answer_text: "Error connecting to AI." });
  }
});

// Start server
const PORT = 3000;
app.listen(PORT, () => console.log(`AI server running on port ${PORT}`));
