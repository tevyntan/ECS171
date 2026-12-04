/* Browser inference for models exported by scripts/build_demo.py. */
(function (root) {
  "use strict";

  function treePrediction(nodes, features) {
    let index = 0;
    while (nodes[index].length === 3) {
      const [feature, threshold, right] = nodes[index];
      index = features[feature] <= threshold ? index + 1 : right;
    }
    return nodes[index][0];
  }

  function predict(artifact, modelId, inputs) {
    const model = artifact.models[modelId];
    if (!model) throw new Error("Unknown model selection.");
    if (inputs.length !== artifact.features.length || !inputs.every(Number.isFinite)) {
      throw new Error("Provide all eight numeric inputs.");
    }
    const scaled = inputs.map((value, i) => (value - artifact.mean[i]) / artifact.scale[i]);
    if (model.kind === "ridge") {
      return scaled.reduce((sum, value, i) => sum + value * model.coef[i], model.intercept);
    }
    // scikit-learn's tree predictors convert inputs to float32 before traversal.
    const features = scaled.map(Math.fround);
    if (model.kind === "forest") {
      return model.trees.reduce((sum, tree) => sum + treePrediction(tree, features), 0) / model.trees.length;
    }
    if (model.kind === "boosting") {
      return model.trees.reduce((sum, tree) => sum + model.learning_rate * treePrediction(tree, features), model.initial);
    }
    throw new Error("Unsupported model type.");
  }

  root.DemoInference = { predict };
})(globalThis);
