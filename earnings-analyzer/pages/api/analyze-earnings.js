// pages/api/analyze-earnings.js
// ─────────────────────────────────────────────────────────
//  Server-side API route — Anthropic key never leaves server
//  Place this file at: /pages/api/analyze-earnings.js
// ─────────────────────────────────────────────────────────

export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { transcript, company, ticker, quarter } = req.body;

  if (!transcript || typeof transcript !== "string" || transcript.trim().length < 50) {
    return res.status(400).json({ error: "Transcript is required and must be at least 50 characters." });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Anthropic API key not configured on server." });
  }

  const prompt = `You are a senior equity research analyst. Analyze this earnings call transcript and return ONLY a valid JSON object (no markdown, no code blocks, no backticks) with this exact structure:

{
  "summary": "3-4 sentence executive summary of the earnings call",
  "sentiment": {
    "overall": 0.78,
    "management_tone": 0.82,
    "forward_guidance": 0.71
  },
  "kpis": [
    {"label": "Revenue", "value": "$X.XB", "change": "+X% YoY", "positive": true},
    {"label": "Net Income", "value": "$XXM", "change": "+X% YoY", "positive": true},
    {"label": "EPS", "value": "$X.XX", "change": "+X% YoY", "positive": true},
    {"label": "Op Margin", "value": "XX%", "change": "+Xbps YoY", "positive": true},
    {"label": "FCF", "value": "$X.XB", "change": "+X% YoY", "positive": true},
    {"label": "Customers", "value": "XX,XXX", "change": "+XX% YoY", "positive": true}
  ],
  "key_themes": ["theme1", "theme2", "theme3"],
  "risks": ["risk sentence 1", "risk sentence 2", "risk sentence 3"],
  "questions": [
    {"category": "Financial", "text": "Question text here?"},
    {"category": "Strategic", "text": "Question text here?"},
    {"category": "Risk", "text": "Question text here?"},
    {"category": "Operational", "text": "Question text here?"},
    {"category": "Forward-Looking", "text": "Question text here?"},
    {"category": "Financial", "text": "Question text here?"},
    {"category": "Strategic", "text": "Question text here?"},
    {"category": "Risk", "text": "Question text here?"},
    {"category": "Operational", "text": "Question text here?"},
    {"category": "Forward-Looking", "text": "Question text here?"}
  ]
}

Sentiment scores: 0.0 = very negative, 1.0 = very positive.
Extract real numbers from the transcript wherever possible.
Generate 10 incisive analyst questions spread across all 5 categories.
Base everything strictly on the transcript content.

Company: ${company || "Unknown"}
Ticker: ${ticker || "N/A"}
Period: ${quarter || "N/A"}

TRANSCRIPT:
${transcript}`;

  try {
    const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!anthropicRes.ok) {
      const errData = await anthropicRes.json().catch(() => ({}));
      return res.status(anthropicRes.status).json({
        error: errData?.error?.message || `Anthropic API error: ${anthropicRes.status}`,
      });
    }

    const data = await anthropicRes.json();
    const rawText = data.content?.find((b) => b.type === "text")?.text || "";

    // Strip any accidental markdown fences
    const cleaned = rawText.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      return res.status(502).json({
        error: "Failed to parse Claude response as JSON. Try again.",
        raw: cleaned.slice(0, 300),
      });
    }

    return res.status(200).json(parsed);
  } catch (err) {
    console.error("[analyze-earnings] Unexpected error:", err);
    return res.status(500).json({ error: `Server error: ${err.message}` });
  }
}
