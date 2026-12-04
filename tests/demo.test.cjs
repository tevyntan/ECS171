const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");

const root = path.resolve(__dirname, "..");
const source = name => fs.readFileSync(path.join(root, name), "utf8");
const context = vm.createContext({});
for (const name of ["demo/results.js", "demo/models.js", "demo/inference.js"]) {
  vm.runInContext(source(name), context, { filename: name });
}
const data = context.DEMO_RESULTS;
const models = context.DEMO_MODELS;
const predict = context.DemoInference.predict;
const modelNames = { rf: "RandomForest", gb: "GradientBoosting", ridge: "Ridge" };
const resultFile = name => "results/selection_experiments/main_full/" + name;
function csv(name) {
  const [header, ...rows] = source(resultFile(name)).trim().split(/\r?\n/).map(line => line.split(","));
  return rows.map(row => Object.fromEntries(header.map((key, i) => [key, row[i]])));
}

test("all displayed scores, variations, references, and paired verdict counts match saved CSVs", () => {
  const summary = csv("summary.csv");
  const paired = csv("paired_summary.csv");
  const full = csv("full_training_summary.csv");
  for (const [id, model] of Object.entries(modelNames)) {
    assert.equal(data.references[id], Number(full.find(row => row.model === model).rmse_mpa_mean));
    for (const budget of [10, 25, 50]) {
      const result = data.results[id][budget];
      for (const method of ["Random", "D2"]) {
        const row = summary.find(row => row.model === model && row.method === method && Number(row.label_fraction) === budget / 100);
        assert.ok(Math.abs(result[method].rmse - Number(row.rmse_mpa_mean)) < 1e-12);
        assert.ok(Math.abs(result[method].sd - Number(row.rmse_mpa_std)) < 1e-12);
      }
      const row = paired.find(row => row.model === model && Number(row.label_fraction) === budget / 100);
      assert.equal(result.paired_runs, Number(row.paired_runs));
      assert.equal(result.d2_wins, Math.round(Number(row.fraction_d2_wins) * result.paired_runs));
    }
  }
});

test("label counts match saved selections and round upward for every training split", () => {
  const splits = csv("split_summary.csv");
  const selections = csv("selection_metrics.csv");
  for (const budget of [10, 25, 50]) {
    for (const item of data.label_counts[budget]) {
      const split = splits.find(row => Number(row.split_seed) === item.split_seed);
      assert.equal(item.count, Math.ceil(Number(split.train_records) * budget / 100));
      const rows = selections.filter(row => Number(row.split_seed) === item.split_seed && Number(row.label_fraction) === budget / 100);
      assert.equal(rows.length, 40);
      assert.ok(rows.every(row => Number(row.n_selected) === item.count));
    }
  }
});

test("browser inference matches scikit-learn on real records and unseen slider inputs", () => {
  const cases = JSON.parse(source("tests/fixtures/demo_predictions.json"));
  assert.ok(cases.inputs.length > 1200);
  for (const id of Object.keys(modelNames)) {
    cases.inputs.forEach((inputs, i) => {
      const actual = predict(models, id, inputs);
      const expected = cases.predictions[id][i];
      assert.ok(Math.abs(actual - expected) < 1e-10, `${id}, case ${i}: ${actual} versus ${expected}`);
    });
  }
  assert.throws(() => predict(models, "rf", [1, 2]), /eight/);
  assert.throws(() => predict(models, "unknown", cases.inputs[0]), /Unknown/);
  assert.throws(() => predict(models, "ridge", Array(8).fill(NaN)), /numeric/);
});

function makeApp({ missingModels = false, missingResults = false } = {}) {
  const nodes = new Map();
  function element() {
    return { value: "", textContent: "", hidden: true, style: {}, children: [], listeners: {},
      classList: { add() {}, remove() {} },
      addEventListener(type, handler) { this.listeners[type] = handler; },
      append(...items) { this.children.push(...items); } };
  }
  const html = source("index.html");
  for (const match of html.matchAll(/\bid="([^"]+)"/g)) nodes.set(match[1], element());
  for (const match of html.matchAll(/<input\b[^>]*id="([^"]+)"[^>]*value="([^"]+)"/g)) nodes.get(match[1]).value = match[2];
  nodes.get("model").value = "rf";
  const buttons = [10, 25, 50].map(budget => Object.assign(element(), { dataset: { budget: String(budget) } }));
  const document = { getElementById(id) { assert.ok(nodes.has(id), `Missing HTML element ${id}`); return nodes.get(id); },
    createElement: element, querySelectorAll() { return buttons; } };
  const appContext = vm.createContext({ document, DEMO_RESULTS: missingResults ? undefined : data,
    DEMO_MODELS: missingModels ? undefined : models, DemoInference: context.DemoInference });
  vm.runInContext(source("demo/app.js"), appContext);
  return { nodes, buttons };
}

test("all nine model/budget views show the correct winner, scores, label range, and prediction", () => {
  const { nodes, buttons } = makeApp();
  const predictions = [];
  for (const id of Object.keys(modelNames)) {
    nodes.get("model").value = id;
    nodes.get("model").listeners.change();
    predictions.push(nodes.get("prediction").textContent);
    for (const [i, budget] of [10, 25, 50].entries()) {
      buttons[i].listeners.click();
      const row = data.results[id][budget];
      assert.equal(nodes.get("randomScore").textContent, row.Random.rmse.toFixed(2));
      assert.equal(nodes.get("d2Score").textContent, row.D2.rmse.toFixed(2));
      const counts = data.label_counts[budget].map(item => item.count);
      assert.equal(nodes.get("randomLabels").textContent, Math.min(...counts) + "–" + Math.max(...counts));
      assert.equal(nodes.get("d2Labels").textContent, nodes.get("randomLabels").textContent);
      const winner = row.D2.rmse < row.Random.rmse ? "D² sampling" : "Random sampling";
      assert.ok(nodes.get("verdict").textContent.startsWith(winner + " has "));
      assert.ok(nodes.get("verdict").textContent.includes(`${row.d2_wins} of ${row.paired_runs}`));
      assert.equal(nodes.get("prediction").textContent, predictions.at(-1));
    }
  }
  assert.equal(new Set(predictions).size, 3, "Changing models must change the default prediction");
  assert.equal(nodes.get("referenceResults").children.length, 3);
  const previous = nodes.get("prediction").textContent;
  nodes.get("cement").value = "500";
  nodes.get("cement").listeners.input();
  assert.notEqual(nodes.get("prediction").textContent, previous);
  const inputs = data.input_ids.map(id => Number(nodes.get(id).value));
  assert.equal(nodes.get("prediction").textContent, predict(models, "ridge", inputs).toFixed(1));
});

test("missing artifacts show an explicit unavailable state", () => {
  const missingModels = makeApp({ missingModels: true }).nodes;
  assert.equal(missingModels.get("prediction").textContent, "—");
  assert.match(missingModels.get("predictionStatus").textContent, /unavailable/);
  const missingResults = makeApp({ missingResults: true }).nodes;
  assert.equal(missingResults.get("demoError").hidden, false);
  assert.match(missingResults.get("demoError").textContent, /could not be loaded/);
});
