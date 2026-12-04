# ECS171: Representative Training Examples

Predict concrete compressive strength and compare uniform random sampling
with the squared-distance sampling stage of k-means++ at equal label budgets.

## Interactive demo

Open `index.html` in a browser. Keep the `demo/` folder beside it. The demo works
offline, including trained-model predictions; no prediction server is required.

The comparison uses exports of the saved `main_full` experiment summaries:
five grouped splits, 20 selection seeds per split, and matching label budgets.
It displays the mean RMSE, sample SD of split means, actual label-count ranges
and per-split counts, and matched-run win counts. The full-training reference
table includes all three models. Source CSVs remain in
`results/selection_experiments/main_full/`.

The mix explorer uses the selected ridge, random forest, or gradient boosting
model, with its fitted scaler. These are full-training reference models refitted
on split seed 42's 814 training rows using the saved model settings. Changing
the label budget updates the comparison; the explorer continues to use that
full-training reference. The original experiments saved predictions rather than
fitted estimators, and tree refits can differ across platforms. Export metadata
records the maximum difference from each original saved reference prediction.
The comparison scores always come from the original saved experiments.

To rebuild the browser exports after updating the experiments, install
`requirements.txt` and run `python scripts/build_demo.py` from this folder.
This exports `demo/results.js`, `demo/models.js`, and Python prediction fixtures.
Run `node --test tests/demo.test.cjs` to check every displayed score and count,
model/budget interactions, and browser/Python prediction agreement on the dataset
and additional input combinations. Node.js is needed only for these checks.

## Run the week 1-2 notebook

1. Use a Python environment with the packages in `requirements.txt`:
   `python -m pip install -r requirements.txt`.
2. Open `eda.ipynb` in Jupyter or VS Code and select that environment as the kernel.
3. Restart the kernel and run all cells. The working folder can be this folder or
   its parent; `Concrete_Data.xls` must remain beside the notebook.

No package installation or data download is performed during notebook execution.
The exact Python and package versions used for a run are saved in
`results/baseline_config.json`. Numerical results can vary slightly across versions;
runtime depends on the machine.

## Completed through week 2

- Audit 1,030 records, eight numeric inputs, missing values, and duplicate rows.
- Retain all original rows, including duplicates, and group by the seven ingredient
  quantities. Age remains an input but is excluded from recipe grouping.
- Create five independent grouped 80/20 holdouts using seeds 42-46. The ratio is
  by recipe groups, so the record ratio varies. Groups never cross partitions
  within a split; independent splits may reuse test records.
- Keep EDA on the first training pool, preserving the original seed-42 analysis.
- Fit a `StandardScaler` on each training input pool only and transform test inputs
  using that fitted scaler. Strength is never an input and stays in MPa.
- Fit full-training reference ridge and random forest models on all five splits,
  with predefined settings and no test-based tuning. Save MAE, RMSE, sample standard
  deviation across splits, and separate fit and prediction times.

Ridge uses alpha 1.0 and the SVD solver. The random forest uses 300 trees,
unrestricted depth, one sample per leaf, all features at each split, bootstrap
sampling, model seed 42, and one worker. The notebook and saved configuration
contain the complete settings to reuse for the later subset comparisons.

## Generated outputs

| File | Contents |
| --- | --- |
| `results/grouped_split_summary.csv` | Record and recipe counts and overlap checks for each split |
| `results/grouped_split_membership.csv` | Every original zero-based row ID, recipe group, and partition for all five splits |
| `results/preprocessing_checks.csv` | Training-only scaler statistics and standardized training checks |
| `results/baseline_config.json` | Dataset policy, features, seeds, model settings, and software versions |
| `results/baseline_metrics.csv` | Ten per-split/model metric and timing records |
| `results/baseline_summary.csv` | Mean and sample SD of errors across the five splits |
| `results/baseline_predictions.csv` | Held-out predictions with original row IDs and strengths in MPa |
| `figures/full_training_baselines.png` | Baseline means, sample SD, and individual split scores |

The three original EDA figures are also regenerated in `figures/`.
Run All overwrites generated outputs. Split variability is descriptive; overlapping
holdouts are not independent observations for a confidence interval.

## Week 3 handoff

Implement uniform random selection without replacement and squared-distance
selection of actual rows, using input features only and no centroid updates.
Use 10%, 25%, and 50% label budgets and fix 20 selection seeds plus a budget-rounding
rule. Reuse the five splits, training-pool scalers, and model settings above.
In limited-label experiments, only selected labels may be used for fitting;
unselected labels must not influence selection or tuning. Full-training references
are the intentional all-label comparison. Selection, coverage, and repeated
subset experiments are not part of the week 2 notebook.
