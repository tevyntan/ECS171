# ECS171: Representative Training Examples

Can choosing representative training examples improve concrete-strength prediction
when labels are limited? This project compares uniform random sampling with the
squared-distance (D²) sampling stage of k-means++ at equal label budgets. Selected
rows train ridge regression, random forest, and gradient boosting models.

Data preparation, repeated experiments, sensitivity analyses, comparison plots,
and the interactive demo are implemented. The repository contains 1,800 main
subset evaluations and 15 full-training references, plus 465 evaluations for
each of two sensitivity analyses. A final report and presentation are not
included in this repository.

## Interactive demo

Open the [web demo](https://tevyntan.github.io/ECS171/) to compare the saved
experiment results and explore concrete-strength predictions.

For offline use, open [index.html](index.html) in a browser and keep the
[demo/](demo/) folder beside it. No installation or prediction server is required.

The comparison displays the original saved main-experiment results: mean RMSE,
sample SD of split means, actual label-count ranges and per-split counts, and
matched-run win counts. The full-training reference table includes all three
models. At 10%, 25%, and 50% budgets, label counts range across splits from 82–85,
204–212, and 407–424, respectively.

The mix explorer runs the selected trained model with its fitted scaler. Its
models are full-training reference refits on split seed 42's 814 training rows,
using the saved settings. Label-budget buttons update the comparison; the
explorer continues to use the full-training reference. Ingredient quantities are
in kg/m³, age is in days, and predicted strength is in MPa.

The original experiments saved predictions rather than fitted estimators. Tree
refits can differ across platforms; export metadata records the maximum
difference from each original saved reference prediction. The comparison scores
always come from the original saved experiments.

## Notebooks and setup

- [eda.ipynb](eda.ipynb): dataset audit, training-pool EDA, five grouped splits,
  training-only standardization, and full-training ridge/random forest baselines.
- [selection_experiments.ipynb](selection_experiments.ipynb): subset selectors,
  three-model experiments, summaries, plots, sensitivity analyses, and saved-result
  verification. Both notebooks include executed outputs for inspection.

To rerun the work, start in this repository folder:

```sh
python -m pip install -r requirements.txt
```

1. Open `eda.ipynb` in VS Code or Jupyter, select that Python environment, restart
   the kernel, and run all cells. Keep `Concrete_Data.xls` beside the notebooks.
   This regenerates the baseline files in `results/` and the EDA/baseline figures
   in `figures/`.
2. Open `selection_experiments.ipynb`. For a new run, keep `MODE = "full"` and set
   `OUTPUT_ROOT` in the setup cell to a fresh directory, for example:

   ```python
   OUTPUT_ROOT = PROJECT_DIR / "results" / "selection_experiments_local"
   ```

3. Restart the kernel and run all cells. The default workflow runs the main
   experiment and both sensitivity analyses, with five selection seeds each. The final
   verification checks saved predictions, errors, row membership, selection sizes,
   coverage costs, and nested selection prefixes.

The experiment notebook reads the baseline files produced by `eda.ipynb`.
Baseline execution overwrites those files. Experiment runs resume saved
checkpoints only when the recorded configuration matches, including software
versions and hashes of the baseline inputs. A fresh output directory avoids
mixing new runs with the committed results. Summaries and plots are regenerated
from the completed checkpoints.

Notebook execution does not install packages or download data. Dependencies are
listed in [requirements.txt](requirements.txt), including scikit-learn 1.6.1 and
xlrd 2.0.2. Each run records its environment in its configuration. Numerical
results can vary across environments, and runtime depends on the machine.

## Experiment protocol

- **Data:** all 1,030 original Concrete Compressive Strength records, including
  duplicate rows. Inputs are cement, slag, fly ash, water, superplasticizer,
  coarse aggregate, fine aggregate, and age; the target is strength in MPa.
- **Splits:** five grouped 80/20 holdouts, with seeds 42–46. The seven ingredient
  quantities define 428 recipe groups. Age remains an input but is excluded from
  grouping, keeping measurements of the same recipe at different ages together.
  Each split has 342 training recipes, 86 test recipes, and no recipe overlap.
  The group ratio is 80/20; training-record counts vary from 814 to 848.
- **Scaling and label access:** fit one `StandardScaler` on each full training
  input pool and reuse it on that split's test inputs. Selection uses only
  standardized inputs; subset fitting uses only selected labels. Test labels and
  unselected labels do not guide selection or tuning. Full-training references
  intentionally use all training labels.
- **Selection:** uniform random sampling without replacement versus D² sampling
  of actual rows, without centroid updates. Budgets are 10%, 25%, and 50% of the
  training pool, rounded upward. Seeds 0–19 repeat each selection, with nested
  prefixes across budgets for a given split, method, and seed.
- **Models:** predefined settings shared across selection methods. Ridge uses
  alpha 1.0 and the SVD solver. Random forest uses 300 trees, unrestricted depth,
  one sample per leaf, all features at each split, bootstrap sampling, seed 42,
  and one worker. Gradient boosting uses 100 trees, maximum depth 3, learning rate
  0.1, and seed 42. Complete settings are saved in each experiment's `config.json`.
- **Evaluation:** held-out MAE and RMSE in MPa, variation across selections and
  splits, full-training reference gaps, and matched D²-minus-random differences.
  Coverage is the mean squared distance from each standardized training-pool row
  to its nearest selected row. Coverage/error correlations are calculated within
  each split, model, and budget. Selection-plus-fit time excludes preprocessing,
  coverage calculations, prediction, and file writes.

The main run has five splits × 20 selection seeds × three budgets × two selectors
× three models = **1,800 subset fits**, plus **15 full-training reference fits**.

## Saved findings

D² sampling improves mean input coverage and gives lower mean RMSE for random
forest and gradient boosting at all three budgets. Ridge has lower mean RMSE with
D² at 10% but higher mean RMSE at 25% and 50%. Better geometric coverage therefore
does not consistently improve prediction for every model.

The table gives **D² minus random mean RMSE in MPa**; negative values favor D².
Values come from the saved [paired summary](results/selection_experiments/main_full/paired_summary.csv).

| Model | 10% labels | 25% labels | 50% labels |
| --- | ---: | ---: | ---: |
| Ridge | -0.155 | +0.112 | +0.207 |
| Random forest | -0.101 | -0.293 | -0.211 |
| Gradient boosting | -0.164 | -0.277 | -0.263 |

Scores average selection seeds within each split, then average the five split
means. Error bars show the sample SD of split means. Holdouts can overlap across
splits; repeated runs are descriptive comparisons and do not establish
statistical significance. The assigned paper's clustering guarantee does not
provide a regression guarantee.

Two additional analyses keep the original test partitions and use selection
seeds 0–4:

- `unique_inputs_full`: keep the first training row for each distinct eight-input
  vector. This also combines identical inputs with different strengths, so it is
  broader than removing exact duplicate rows.
- `trim_extreme_inputs_full`: exclude training candidates with an initial absolute
  standardized feature value above 3, then refit the scaler on the retained pool.

Each analysis recalculates label counts and full-training references for its
reduced pool, producing 450 subset fits and 15 reference fits. The saved
[sensitivity comparison](results/selection_experiments/sensitivity_comparison.csv)
compares the same five selection seeds across the main run and both variants.

## Repository outputs

| Location | Contents |
| --- | --- |
| [Concrete_Data.xls](Concrete_Data.xls) | Original dataset used by both notebooks |
| [results/baseline_config.json](results/baseline_config.json) | Baseline dataset policy, features, splits, model settings, and environment |
| `results/grouped_split_*.csv`, `results/preprocessing_checks.csv` | Baseline split membership, overlap checks, and scaler statistics |
| `results/baseline_*.csv` | Baseline metrics, summaries, and held-out predictions |
| [figures/](figures/) | EDA plots and full-training baseline comparison |
| [results/selection_experiments/main_full/](results/selection_experiments/main_full/) | Main experiment configuration, audit, metrics, summaries, and verification inputs |
| `results/selection_experiments/{unique_inputs,trim_extreme_inputs}_full/` | Sensitivity experiment outputs |
| Each experiment's `selections/`, `checkpoints/`, and `predictions/` | Selected row IDs, per-fit records, and held-out predictions |
| Each experiment's `figures/` | MAE/RMSE versus budget, coverage, runtime, and paired comparisons |
| Each experiment's `RESULTS_NOTES.md` | Generated comparison notes and timing/aggregation definitions |
| [demo/](demo/) | Browser results export, fitted-model export, inference, and interaction code |
| [scripts/build_demo.py](scripts/build_demo.py) | Rebuilds browser exports from saved main results and reference-model refits |
| [tests/demo.test.cjs](tests/demo.test.cjs) | Saved-result comparisons, model/budget interactions, and browser/Python prediction checks |

## Rebuild and check the demo

After installing the Python requirements, run these commands from this folder:

```sh
python scripts/build_demo.py
node --test tests/demo.test.cjs
```

The builder reads the canonical `results/selection_experiments/main_full/`
directory. It regenerates `demo/results.js`, `demo/models.js`, and
`tests/fixtures/demo_predictions.json`. It requires the recorded scikit-learn
version and checks the dataset hash, split membership, and scaler statistics.

The checks compare displayed scores and counts with the saved CSVs, exercise all
nine model/budget combinations, check missing-asset handling, and compare browser
predictions with Python on 1,289 input cases. These include all dataset rows, the
default mix, slider extremes, and additional input combinations. Node.js is
needed only to run these checks.
