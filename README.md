# Rewards Persona Classifier

JavaScript service that classifies users into one of six reward personas based on six survey questions.

## Personas

| ID | Name |
|----|------|
| `wellness_enthusiast` | The Wellness Enthusiast |
| `daily_commuter` | The Daily Commuter |
| `homebody` | The Homebody |
| `pet_parent` | The Pet Parent / Ag Worker |
| `family_manager` | The Family Manager |
| `outdoor_explorer` | The Outdoor Explorer |

## Quick start

```bash
npm install
npm start
```

- **Form UI:** http://localhost:3000
- **Health:** `GET /health`

## API for teammates

### `POST /api/classify`

Classify a single user.

```json
{
  "householdMembers": 4,
  "outdoorHoursPerWeek": 12,
  "occupation": "office manager",
  "animalContact": "pets",
  "coolingType": "ac",
  "hobbies": ["hiking", "yoga", "family events"]
}
```

`hobbies` may also be a comma-separated string: `"hiking, yoga"`.

**Response:**

```json
{
  "input": { "...": "normalized input" },
  "classification": {
    "persona": "outdoor_explorer",
    "personaName": "The Outdoor Explorer",
    "confidence": 0.72,
    "scores": { "wellness_enthusiast": 2, "...": 0 },
    "runnersUp": ["wellness_enthusiast", "family_manager"]
  },
  "persona": {
    "id": "outdoor_explorer",
    "name": "The Outdoor Explorer",
    "description": "..."
  }
}
```

### `POST /api/classify/batch`

```json
{
  "profiles": [
    { "householdMembers": 1, "outdoorHoursPerWeek": 1, "...": "..." }
  ]
}
```

### `GET /api/personas`

Returns all persona definitions (id, name, description).

### `GET /api/questions`

Returns the survey question schema for building UIs.

## Example curl

```bash
curl -s -X POST http://localhost:3000/api/classify \
  -H "Content-Type: application/json" \
  -d '{
    "householdMembers": 2,
    "outdoorHoursPerWeek": 18,
    "occupation": "park ranger",
    "animalContact": "livestock",
    "coolingType": "none",
    "hobbies": ["hiking", "camping", "fishing"]
  }' | jq
```

## Environment

| Variable | Default |
|----------|---------|
| `PORT` | `3000` |
