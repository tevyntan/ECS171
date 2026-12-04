(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const data = globalThis.DEMO_RESULTS;
  let budget = 25;

  function showError(message) {
    $("demoError").hidden = false;
    $("demoError").textContent = message;
  }

  if (!data) {
    showError("Saved results could not be loaded. Keep the demo folder beside index.html and reload.");
    return;
  }

  function updateExperiment() {
    const modelId = $("model").value;
    const rows = data.results[modelId];
    const result = rows[budget];
    const max = Math.max(...Object.values(rows).flatMap(row => [row.Random.rmse, row.D2.rmse]));
    for (const [prefix, method] of [["random", "Random"], ["d2", "D2"]]) {
      $(prefix + "Score").textContent = result[method].rmse.toFixed(2);
      $(prefix + "Spread").textContent = "SD of split means: " + result[method].sd.toFixed(2) + " MPa";
      $(prefix + "Meter").style.width = (result[method].rmse / max * 100) + "%";
    }
    const counts = data.label_counts[budget];
    const minimum = Math.min(...counts.map(row => row.count));
    const maximum = Math.max(...counts.map(row => row.count));
    const labelText = minimum === maximum ? String(minimum) : minimum + "–" + maximum;
    $("randomLabels").textContent = labelText;
    $("d2Labels").textContent = labelText;
    $("labelCounts").textContent = "Labels by split (seeds " + data.split_seeds.join(", ") + "): " +
      counts.map(row => row.count).join(", ") + ". Counts are rounded up within each training pool.";
    const difference = result.D2.rmse - result.Random.rmse;
    $("improvement").textContent = Math.abs(difference).toFixed(2);
    const comparison = Math.abs(difference) < 0.005
      ? "Both methods have the same mean RMSE to two decimal places"
      : (difference < 0 ? "D² sampling" : "Random sampling") + " has " + Math.abs(difference).toFixed(2) + " MPa lower mean RMSE";
    $("verdict").textContent = comparison + " at the " + budget + "% label budget for " + data.names[modelId] +
      ". D² has lower RMSE in " + result.d2_wins + " of " + result.paired_runs + " matched runs.";
  }

  function updatePrediction() {
    const modelId = $("model").value;
    const inputs = data.input_ids.map(id => Number($(id).value));
    data.input_ids.forEach(id => $(id + "Out").textContent = $(id).value);
    $("predictionModelName").textContent = data.names[modelId];
    try {
      if (!globalThis.DEMO_MODELS || !globalThis.DemoInference) throw new Error("Model files are missing.");
      const prediction = DemoInference.predict(DEMO_MODELS, modelId, inputs);
      if (!Number.isFinite(prediction)) throw new Error("The model returned an invalid prediction.");
      $("prediction").textContent = prediction.toFixed(1);
      $("predictionStatus").textContent = "Full-training reference refit · split " + DEMO_MODELS.split_seed +
        " · " + DEMO_MODELS.training_records + " training labels. Label-budget buttons affect the comparison above.";
    } catch (error) {
      $("prediction").textContent = "—";
      $("predictionStatus").textContent = "Prediction unavailable: " + error.message;
    }
  }

  for (const [id, name] of Object.entries(data.names)) {
    const row = document.createElement("tr");
    const label = document.createElement("td");
    const value = document.createElement("td");
    label.textContent = name;
    value.textContent = data.references[id].toFixed(2) + " MPa";
    row.append(label, value);
    $("referenceResults").append(row);
  }
  $("model").addEventListener("change", () => {
    updateExperiment();
    updatePrediction();
  });
  document.querySelectorAll("[data-budget]").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-budget]").forEach(item => item.classList.remove("active"));
      button.classList.add("active");
      budget = Number(button.dataset.budget);
      updateExperiment();
    });
  });
  data.input_ids.forEach(id => $(id).addEventListener("input", updatePrediction));
  updateExperiment();
  updatePrediction();
})();
