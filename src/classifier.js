import { PERSONA_IDS, PERSONAS } from "./personas.js";

/**
 * @typedef {'wellness_enthusiast' | 'daily_commuter' | 'homebody' | 'pet_parent' | 'family_manager' | 'outdoor_explorer'} PersonaId
 */

/**
 * @typedef {Object} UserProfileInput
 * @property {number} householdMembers
 * @property {number} outdoorHoursPerWeek
 * @property {string} occupation
 * @property {'none' | 'pets' | 'livestock' | 'both'} animalContact
 * @property {'ac' | 'swamp_cooler' | 'both' | 'none'} coolingType
 * @property {string[]} hobbies
 */

/**
 * @typedef {Object} ClassificationResult
 * @property {PersonaId} persona
 * @property {string} personaName
 * @property {number} confidence
 * @property {Record<PersonaId, number>} scores
 * @property {PersonaId[]} runnersUp
 */

const WELLNESS_KEYWORDS = [
  "yoga",
  "meditation",
  "pilates",
  "gym",
  "fitness",
  "running",
  "cycling",
  "wellness",
  "health",
  "nutrition",
  "mindfulness",
  "spa",
];

const COMMUTE_OCCUPATIONS = [
  "office",
  "retail",
  "teacher",
  "nurse",
  "driver",
  "delivery",
  "sales",
  "consultant",
  "banker",
  "lawyer",
  "engineer",
  "manager",
  "admin",
  "commute",
  "commuter",
];

const AG_OCCUPATIONS = [
  "farmer",
  "rancher",
  "agriculture",
  "ag worker",
  "veterinarian",
  "vet tech",
  "livestock",
  "dairy",
  "ranch hand",
];

const OUTDOOR_HOBBIES = [
  "hiking",
  "camping",
  "fishing",
  "hunting",
  "climbing",
  "kayak",
  "skiing",
  "surfing",
  "gardening",
  "biking",
  "trail",
  "backpack",
];

const HOME_HOBBIES = [
  "reading",
  "gaming",
  "tv",
  "streaming",
  "knitting",
  "crafts",
  "baking",
  "puzzles",
  "board games",
  "indoor",
];

/** @returns {Record<PersonaId, number>} */
function emptyScores() {
  return Object.fromEntries(PERSONA_IDS.map((id) => [id, 0]));
}

/** @param {string} text */
function normalize(text) {
  return text.toLowerCase().trim();
}

/** @param {string} haystack @param {string[]} needles */
function containsAny(haystack, needles) {
  return needles.some((n) => haystack.includes(n));
}

/** @param {string[]} hobbies @param {string[]} keywords */
function hobbyMatches(hobbies, keywords) {
  const joined = hobbies.map(normalize).join(" ");
  return containsAny(joined, keywords);
}

/**
 * @param {UserProfileInput} input
 * @returns {Record<PersonaId, number>}
 */
export function scoreProfile(input) {
  const scores = emptyScores();
  const occupation = normalize(input.occupation);
  const hobbies = input.hobbies.map(normalize).filter(Boolean);

  // Q1 — household members
  if (input.householdMembers >= 4) {
    scores.family_manager += 4;
  } else if (input.householdMembers >= 3) {
    scores.family_manager += 2;
    scores.homebody += 1;
  } else if (input.householdMembers === 1) {
    scores.homebody += 2;
    scores.daily_commuter += 1;
  }

  // Q2 — outdoor time (hours per week)
  if (input.outdoorHoursPerWeek >= 15) {
    scores.outdoor_explorer += 5;
    scores.pet_parent += 1;
  } else if (input.outdoorHoursPerWeek >= 8) {
    scores.outdoor_explorer += 3;
    scores.wellness_enthusiast += 1;
  } else if (input.outdoorHoursPerWeek >= 3) {
    scores.wellness_enthusiast += 2;
    scores.daily_commuter += 1;
  } else if (input.outdoorHoursPerWeek < 2) {
    scores.homebody += 4;
    scores.daily_commuter += 1;
  }

  // Q3 — occupation
  if (containsAny(occupation, AG_OCCUPATIONS)) {
    scores.pet_parent += 5;
    scores.outdoor_explorer += 2;
  }
  if (containsAny(occupation, COMMUTE_OCCUPATIONS)) {
    scores.daily_commuter += 4;
  }
  if (
    containsAny(occupation, ["remote", "work from home", "wfh", "freelance"])
  ) {
    scores.homebody += 3;
  }
  if (containsAny(occupation, ["fitness", "trainer", "coach", "therapist"])) {
    scores.wellness_enthusiast += 4;
  }
  if (containsAny(occupation, ["stay at home", "homemaker", "parent"])) {
    scores.family_manager += 3;
    scores.homebody += 2;
  }

  // Q4 — animal contact
  if (input.animalContact === "pets") {
    scores.pet_parent += 4;
    scores.homebody += 1;
  } else if (input.animalContact === "livestock") {
    scores.pet_parent += 6;
    scores.outdoor_explorer += 2;
  } else if (input.animalContact === "both") {
    scores.pet_parent += 7;
  }

  // Q5 — cooling type (climate / lifestyle signal)
  if (input.coolingType === "swamp_cooler") {
    scores.outdoor_explorer += 1;
    scores.pet_parent += 1;
    scores.homebody += 1;
  } else if (input.coolingType === "ac") {
    scores.homebody += 1;
    scores.daily_commuter += 1;
  } else if (input.coolingType === "none") {
    scores.outdoor_explorer += 2;
  }

  // Q6 — hobbies
  if (hobbyMatches(hobbies, WELLNESS_KEYWORDS)) {
    scores.wellness_enthusiast += 5;
  }
  if (hobbyMatches(hobbies, OUTDOOR_HOBBIES)) {
    scores.outdoor_explorer += 5;
  }
  if (hobbyMatches(hobbies, HOME_HOBBIES)) {
    scores.homebody += 4;
  }
  if (hobbyMatches(hobbies, ["dog", "cat", "pet", "horse", "animal"])) {
    scores.pet_parent += 4;
  }
  if (
    hobbyMatches(hobbies, [
      "chauffeur",
      "carpool",
      "soccer mom",
      "family",
      "kids",
    ])
  ) {
    scores.family_manager += 3;
  }
  if (hobbyMatches(hobbies, ["commute", "transit", "driving"])) {
    scores.daily_commuter += 3;
  }

  return scores;
}

/**
 * @param {UserProfileInput} input
 * @returns {ClassificationResult}
 */
export function classifyUser(input) {
  const scores = scoreProfile(input);
  const ranked = PERSONA_IDS.map((id) => ({ id, score: scores[id] })).sort(
    (a, b) => b.score - a.score,
  );

  const top = ranked[0];
  const second = ranked[1];
  const total = ranked.reduce((sum, r) => sum + r.score, 0) || 1;
  const margin = top.score - (second?.score ?? 0);
  const confidence = Math.min(
    0.99,
    Math.max(0.35, top.score / total + (margin / (top.score + 1)) * 0.25),
  );

  return {
    persona: top.id,
    personaName: PERSONAS[top.id].name,
    confidence: Math.round(confidence * 100) / 100,
    scores,
    runnersUp: ranked.slice(1, 3).map((r) => r.id),
  };
}

/**
 * @param {unknown} body
 * @returns {{ ok: true, data: UserProfileInput } | { ok: false, errors: string[] }}
 */
export function parseProfileInput(body) {
  const errors = [];

  const householdMembers = Number(body?.householdMembers);
  if (!Number.isFinite(householdMembers) || householdMembers < 1) {
    errors.push("householdMembers must be a number >= 1");
  }

  const outdoorHoursPerWeek = Number(body?.outdoorHoursPerWeek);
  if (!Number.isFinite(outdoorHoursPerWeek) || outdoorHoursPerWeek < 0) {
    errors.push("outdoorHoursPerWeek must be a number >= 0");
  }

  const occupation =
    typeof body?.occupation === "string" ? body.occupation.trim() : "";
  if (!occupation) {
    errors.push("occupation is required");
  }

  const animalContact = body?.animalContact;
  const validAnimal = ["none", "pets", "livestock", "both"];
  if (!validAnimal.includes(animalContact)) {
    errors.push(`animalContact must be one of: ${validAnimal.join(", ")}`);
  }

  const coolingType = body?.coolingType;
  const validCooling = ["ac", "swamp_cooler", "both", "none"];
  if (!validCooling.includes(coolingType)) {
    errors.push(`coolingType must be one of: ${validCooling.join(", ")}`);
  }

  let hobbies = body?.hobbies;
  if (typeof hobbies === "string") {
    hobbies = hobbies
      .split(",")
      .map((h) => h.trim())
      .filter(Boolean);
  }
  if (!Array.isArray(hobbies) || hobbies.length === 0) {
    errors.push("hobbies must be a non-empty array or comma-separated string");
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      householdMembers,
      outdoorHoursPerWeek,
      occupation,
      animalContact,
      coolingType,
      hobbies: hobbies.map((h) => String(h).trim()).filter(Boolean),
    },
  };
}

export const QUESTIONS = [
  {
    id: "householdMembers",
    label: "How many household members do you have?",
    type: "number",
    min: 1,
  },
  {
    id: "outdoorHoursPerWeek",
    label: "How much time do you spend outdoors on average (hours per week)?",
    type: "number",
    min: 0,
  },
  {
    id: "occupation",
    label: "What is your occupation?",
    type: "text",
  },
  {
    id: "animalContact",
    label:
      "Do you have animals or pets, or are you in contact with animals more?",
    type: "select",
    options: [
      { value: "none", label: "No regular animal contact" },
      { value: "pets", label: "Pets at home" },
      { value: "livestock", label: "Livestock / farm animals" },
      { value: "both", label: "Both pets and livestock / ag work" },
    ],
  },
  {
    id: "coolingType",
    label: "Do you have air conditioning or swamp coolers?",
    type: "select",
    options: [
      { value: "ac", label: "Air conditioning" },
      { value: "swamp_cooler", label: "Swamp cooler" },
      { value: "both", label: "Both" },
      { value: "none", label: "Neither" },
    ],
  },
  {
    id: "hobbies",
    label: "What are your hobbies? (comma-separated)",
    type: "text",
  },
];
