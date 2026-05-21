import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { classifyUser, parseProfileInput, QUESTIONS } from "./classifier.js";
import { PERSONAS, PERSONA_IDS } from "./personas.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "rewards-persona-classifier" });
});

/** List all persona classes — useful for rewards UI mapping */
app.get("/api/personas", (_req, res) => {
  res.json({
    personas: PERSONA_IDS.map((id) => PERSONAS[id]),
  });
});

/** Survey question schema for frontends */
app.get("/api/questions", (_req, res) => {
  res.json({ questions: QUESTIONS });
});

/**
 * Classify a user into one of six personas.
 *
 * POST /api/classify
 * Body: {
 *   householdMembers: number,
 *   outdoorHoursPerWeek: number,
 *   occupation: string,
 *   animalContact: "none" | "pets" | "livestock" | "both",
 *   coolingType: "ac" | "swamp_cooler" | "both" | "none",
 *   hobbies: string[] | string  // comma-separated string also accepted
 * }
 */
app.post("/api/classify", (req, res) => {
  const parsed = parseProfileInput(req.body);
  if (!parsed.ok) {
    return res.status(400).json({ error: "Invalid input", details: parsed.errors });
  }

  const result = classifyUser(parsed.data);
  res.json({
    input: parsed.data,
    classification: result,
    persona: PERSONAS[result.persona],
  });
});

/**
 * Batch classify — for teammate pipelines / bulk imports
 * POST /api/classify/batch
 * Body: { profiles: UserProfileInput[] }
 */
app.post("/api/classify/batch", (req, res) => {
  const profiles = req.body?.profiles;
  if (!Array.isArray(profiles)) {
    return res.status(400).json({
      error: "Invalid input",
      details: ["profiles must be an array"],
    });
  }

  const results = profiles.map((profile, index) => {
    const parsed = parseProfileInput(profile);
    if (!parsed.ok) {
      return { index, error: parsed.errors };
    }
    const classification = classifyUser(parsed.data);
    return {
      index,
      input: parsed.data,
      classification,
      persona: PERSONAS[classification.persona],
    };
  });

  res.json({ count: results.length, results });
});

app.listen(PORT, () => {
  console.log(`Persona classifier running at http://localhost:${PORT}`);
  console.log(`  Form UI:     http://localhost:${PORT}/`);
  console.log(`  Classify:    POST http://localhost:${PORT}/api/classify`);
  console.log(`  Personas:    GET  http://localhost:${PORT}/api/personas`);
});
