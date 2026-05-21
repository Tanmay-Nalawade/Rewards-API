const form = document.getElementById("classifier-form");
const resultEl = document.getElementById("result");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  resultEl.classList.remove("hidden");
  resultEl.innerHTML = "<p>Classifying…</p>";

  const data = new FormData(form);
  const hobbiesRaw = data.get("hobbies");
  const payload = {
    householdMembers: Number(data.get("householdMembers")),
    outdoorHoursPerWeek: Number(data.get("outdoorHoursPerWeek")),
    occupation: String(data.get("occupation")),
    animalContact: String(data.get("animalContact")),
    coolingType: String(data.get("coolingType")),
    hobbies: String(hobbiesRaw)
      .split(",")
      .map((h) => h.trim())
      .filter(Boolean),
  };

  try {
    const res = await fetch("/api/classify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();

    if (!res.ok) {
      resultEl.innerHTML = `<p class="error">${(json.details || [json.error]).join("<br>")}</p>`;
      return;
    }

    const { classification, persona } = json;
    const scoreRows = Object.entries(classification.scores)
      .sort(([, a], [, b]) => b - a)
      .map(
        ([id, score]) =>
          `<tr><td>${formatPersonaName(id)}</td><td>${score}</td></tr>`,
      )
      .join("");

    resultEl.innerHTML = `
      <h2>${persona.name}</h2>
      <p class="confidence">Confidence: ${(classification.confidence * 100).toFixed(0)}%</p>
      <p class="description">${persona.description}</p>
      <table>
        <thead><tr><th>Persona</th><th>Score</th></tr></thead>
        <tbody>${scoreRows}</tbody>
      </table>
    `;
  } catch (err) {
    resultEl.innerHTML = `<p class="error">Request failed: ${err.message}</p>`;
  }
});

function formatPersonaName(id) {
  return id
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
