# Results generated from saved experiment runs

RMSE/MAE are in MPa. No test-based tuning was performed.
Curves average selection repeats within each split, then average split means.
Error bars are sample SD across split means, not confidence intervals.
Holdouts overlap; repeated runs are not independent evidence for significance.
Selection time excludes coverage calculation, prediction, I/O and preprocessing.
Selection-plus-fit counts the selector once per model deployment; it is not total suite wall time.

## Matched comparisons (negative difference favors D2)

- GradientBoosting, 10% labels: D2 minus random RMSE -0.076 MPa; D2 wins 48% of matched runs.
- GradientBoosting, 25% labels: D2 minus random RMSE -0.068 MPa; D2 wins 48% of matched runs.
- GradientBoosting, 50% labels: D2 minus random RMSE -0.125 MPa; D2 wins 64% of matched runs.
- RandomForest, 10% labels: D2 minus random RMSE +0.026 MPa; D2 wins 48% of matched runs.
- RandomForest, 25% labels: D2 minus random RMSE -0.146 MPa; D2 wins 48% of matched runs.
- RandomForest, 50% labels: D2 minus random RMSE -0.213 MPa; D2 wins 60% of matched runs.
- Ridge, 10% labels: D2 minus random RMSE -0.104 MPa; D2 wins 64% of matched runs.
- Ridge, 25% labels: D2 minus random RMSE +0.162 MPa; D2 wins 40% of matched runs.
- Ridge, 50% labels: D2 minus random RMSE +0.198 MPa; D2 wins 4% of matched runs.
