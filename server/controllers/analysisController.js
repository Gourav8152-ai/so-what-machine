import { createUserClient } from "../lib/supabase.js";
import { generateSoWhatQuestion, generateVerdict } from "../lib/openai.js";

// Helper: extract auth token and build user-scoped Supabase client
function getClient(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader) throw new Error("No authorization header");
  const token = authHeader.replace("Bearer ", "");
  return createUserClient(token);
}

// POST /api/analyses
export async function createAnalysis(req, res) {
  try {
    const db = getClient(req);
    const { initial_finding, title } = req.body;

    if (!initial_finding) {
      return res.status(400).json({ error: "initial_finding is required" });
    }

    const {
      data: { user },
      error: authError,
    } = await db.auth.getUser();
    if (authError || !user) return res.status(401).json({ error: "Unauthorized" });

    const { data, error } = await db
      .from("analyses")
      .insert({
        user_id: user.id,
        title: title || initial_finding.slice(0, 80),
        initial_finding,
        status: "in_progress",
      })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    console.error("createAnalysis error:", err);
    res.status(500).json({ error: err.message });
  }
}

// GET /api/analyses
export async function getAnalyses(req, res) {
  try {
    const db = getClient(req);

    const {
      data: { user },
      error: authError,
    } = await db.auth.getUser();
    if (authError || !user) return res.status(401).json({ error: "Unauthorized" });

    const { data, error } = await db
      .from("analyses")
      .select("id, title, status, confidence_score, created_at, updated_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error("getAnalyses error:", err);
    res.status(500).json({ error: err.message });
  }
}

// GET /api/analyses/:id
export async function getAnalysis(req, res) {
  try {
    const db = getClient(req);
    const { id } = req.params;

    const {
      data: { user },
      error: authError,
    } = await db.auth.getUser();
    if (authError || !user) return res.status(401).json({ error: "Unauthorized" });

    const { data: analysis, error: analysisError } = await db
      .from("analyses")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (analysisError || !analysis) {
      return res.status(404).json({ error: "Analysis not found" });
    }

    const { data: rounds, error: roundsError } = await db
      .from("rounds")
      .select("*")
      .eq("analysis_id", id)
      .order("round_number", { ascending: true });

    if (roundsError) throw roundsError;

    res.json({ ...analysis, rounds: rounds || [] });
  } catch (err) {
    console.error("getAnalysis error:", err);
    res.status(500).json({ error: err.message });
  }
}

// POST /api/analyses/:id/rounds
export async function submitRound(req, res) {
  try {
    const db = getClient(req);
    const { id } = req.params;
    const { user_answer } = req.body;

    if (!user_answer) {
      return res.status(400).json({ error: "user_answer is required" });
    }

    const {
      data: { user },
      error: authError,
    } = await db.auth.getUser();
    if (authError || !user) return res.status(401).json({ error: "Unauthorized" });

    // Fetch analysis
    const { data: analysis, error: analysisError } = await db
      .from("analyses")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (analysisError || !analysis) {
      return res.status(404).json({ error: "Analysis not found" });
    }

    // Fetch existing rounds
    const { data: existingRounds, error: roundsError } = await db
      .from("rounds")
      .select("*")
      .eq("analysis_id", id)
      .order("round_number", { ascending: true });

    if (roundsError) throw roundsError;

    const roundNumber = (existingRounds?.length || 0) + 1;

    if (roundNumber > 5) {
      return res.status(400).json({ error: "Maximum 5 rounds reached" });
    }

    // Generate AI question
    const { question, depthLevel } = await generateSoWhatQuestion(
      existingRounds || [],
      user_answer,
      roundNumber
    );

    // Save round
    const { data: newRound, error: insertError } = await db
      .from("rounds")
      .insert({
        analysis_id: id,
        round_number: roundNumber,
        ai_question: question,
        user_answer,
        depth_level: depthLevel,
      })
      .select()
      .single();

    if (insertError) throw insertError;

    // Update analysis updated_at
    await db
      .from("analyses")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", id);

    res.status(201).json({
      round: newRound,
      isLastRound: roundNumber === 5,
      roundNumber,
    });
  } catch (err) {
    console.error("submitRound error:", err);
    res.status(500).json({ error: err.message });
  }
}

// POST /api/analyses/:id/verdict
export async function generateVerdictHandler(req, res) {
  try {
    const db = getClient(req);
    const { id } = req.params;

    const {
      data: { user },
      error: authError,
    } = await db.auth.getUser();
    if (authError || !user) return res.status(401).json({ error: "Unauthorized" });

    const { data: analysis, error: analysisError } = await db
      .from("analyses")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (analysisError || !analysis) {
      return res.status(404).json({ error: "Analysis not found" });
    }

    const { data: rounds, error: roundsError } = await db
      .from("rounds")
      .select("*")
      .eq("analysis_id", id)
      .order("round_number", { ascending: true });

    if (roundsError) throw roundsError;

    if (!rounds || rounds.length === 0) {
      return res.status(400).json({ error: "No rounds found" });
    }

    // Generate verdict via GPT-4o
    const verdict = await generateVerdict(rounds, analysis.initial_finding);

    // Save verdict to analysis
    const { data: updated, error: updateError } = await db
      .from("analyses")
      .update({
        executive_summary: verdict,
        confidence_score: verdict.confidence_score,
        status: "completed",
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (updateError) throw updateError;

    res.json({ ...updated, rounds });
  } catch (err) {
    console.error("generateVerdict error:", err);
    res.status(500).json({ error: err.message });
  }
}

// PATCH /api/analyses/:id
export async function updateAnalysis(req, res) {
  try {
    const db = getClient(req);
    const { id } = req.params;
    const updates = req.body;

    const {
      data: { user },
      error: authError,
    } = await db.auth.getUser();
    if (authError || !user) return res.status(401).json({ error: "Unauthorized" });

    const { data, error } = await db
      .from("analyses")
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error("updateAnalysis error:", err);
    res.status(500).json({ error: err.message });
  }
}
