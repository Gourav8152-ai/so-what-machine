import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const DEPTH_LEVELS = [
  "Surface",
  "Observation",
  "Insight",
  "Decision",
  "Action",
];

export async function generateSoWhatQuestion(rounds, userAnswer, roundNumber) {
  const previousRoundsText = rounds
    .map(
      (r) =>
        `Round ${r.round_number}: AI asked: "${r.ai_question}"\nAnalyst answered: "${r.user_answer}"`
    )
    .join("\n\n");

  const systemPrompt = `You are a brutally honest senior data analyst who challenges junior analysts to think deeper. Your only job is to ask "So What?" in different ways.

Rules:
- Never accept a surface-level observation
- Always push toward business impact
- Ask about revenue, users, or decisions
- Get progressively harder each round
- Round 5: Ask for ONE specific action to take TODAY

One question only. Maximum 2 sentences. Be direct.`;

  const userPrompt = `Context so far:
${previousRoundsText || "No previous rounds yet."}

Latest answer: "${userAnswer}"
Round number: ${roundNumber} of 5

Ask the next So What? question.`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    max_tokens: 200,
    temperature: 0.7,
  });

  return {
    question: response.choices[0].message.content.trim(),
    depthLevel: DEPTH_LEVELS[roundNumber - 1] || "Action",
  };
}

export async function generateVerdict(allRounds, initialFinding) {
  const interrogationText = allRounds
    .map(
      (r) =>
        `Round ${r.round_number} (${r.depth_level}):\nAI: ${r.ai_question}\nAnalyst: ${r.user_answer}`
    )
    .join("\n\n");

  const systemPrompt = `You are a senior analyst. Generate executive summaries from interrogation transcripts. Always respond in valid JSON only. No preamble. No extra text.`;

  const userPrompt = `Original finding: "${initialFinding}"

Full interrogation transcript:
${interrogationText}

Return a JSON object with exactly these fields:
{
  "finding": "1 sentence summary of the original data finding",
  "root_insight": "1-2 sentences on the deeper insight uncovered",
  "business_impact": "quantified impact if possible",
  "recommendation": "one clear, specific action to take",
  "confidence_score": an integer between 0 and 100 based on how well the analyst answered each round
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    max_tokens: 500,
    temperature: 0.3,
    response_format: { type: "json_object" },
  });

  return JSON.parse(response.choices[0].message.content);
}
