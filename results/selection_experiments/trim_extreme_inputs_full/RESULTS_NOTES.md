# Results generated from saved experiment runs

RMSE/MAE are in MPa. No test-based tuning was performed.
Curves average selection repeats within each split, then average split means.
Error bars are sample SD across split means, not confidence intervals.
Holdouts overlap; repeated runs are not independent evidence for significance.
Selection time excludes coverage calculation, prediction, I/O and preprocessing.
Selection-plus-fit counts the selector once per model deployment; it is not total suite wall time.

## Matched comparisons (negative difference favors D2)

- GradientBoosting, 10% labels: D2 minus random RMSE -0.099 MPa; D2 wins 48% of matched runs.
- GradientBoosting, 25% labels: D2 minus random RMSE -0.325 MPa; D2 wins 80% of matched runs.
- GradientBoosting, 50% labels: D2 minus random RMSE -0.351 MPa; D2 wins 76% of matched runs.
- RandomForest, 10% labels: D2 minus random RMSE -0.140 MPa; D2 wins 64% of matched runs.
- RandomForest, 25% labels: D2 minus random RMSE -0.352 MPa; D2 wins 76% of matched runs.
- RandomForest, 50% labels: D2 minus random RMSE -0.257 MPa; D2 wins 68% of matched runs.
- Ridge, 10% labels: D2 minus random RMSE -1.335 MPa; D2 wins 80% of matched runs.
- Ridge, 25% labels: D2 minus random RMSE -0.732 MPa; D2 wins 76% of matched runs.
- Ridge, 50% labels: D2 minus random RMSE -0.653 MPa; D2 wins 88% of matched runs.
