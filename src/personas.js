/** @typedef {import('./classifier.js').PersonaId} PersonaId */

/** @type {Record<PersonaId, { id: PersonaId; name: string; description: string }>} */
export const PERSONAS = {
  wellness_enthusiast: {
    id: "wellness_enthusiast",
    name: "The Wellness Enthusiast",
    description:
      "Prioritizes health, fitness, mindfulness, and balanced indoor routines.",
  },
  daily_commuter: {
    id: "daily_commuter",
    name: "The Daily Commuter",
    description:
      "Spends significant time traveling between work, errands, and public spaces.",
  },
  homebody: {
    id: "homebody",
    name: "The Homebody",
    description:
      "Spends most time at home with indoor hobbies and limited outdoor exposure.",
  },
  pet_parent: {
    id: "pet_parent",
    name: "The Pet Parent / Ag Worker",
    description:
      "Lives with or works around animals—pets, livestock, or agricultural settings.",
  },
  family_manager: {
    id: "family_manager",
    name: "The Family Manager",
    description:
      "Coordinates a busy household and family-centric schedules and needs.",
  },
  outdoor_explorer: {
    id: "outdoor_explorer",
    name: "The Outdoor Explorer",
    description:
      "Frequently outdoors for recreation, sports, hiking, or nature activities.",
  },
};

export const PERSONA_IDS = Object.keys(PERSONAS);
