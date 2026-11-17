# Results generated from saved experiment runs

RMSE/MAE are in MPa. No test-based tuning was performed.
Curves average selection repeats within each split, then average split means.
Error bars are sample SD across split means, not confidence intervals.
Holdouts overlap; repeated runs are not independent evidence for significance.
Selection time excludes coverage calculation, prediction, I/O and preprocessing.
Selection-plus-fit counts the selector once per model deployment; it is not total suite wall time.

## Matched comparisons (negative difference favors D2)

- GradientBoosting, 10% labels: D2 minus random RMSE -0.164 MPa; D2 wins 53% of matched runs.
- GradientBoosting, 25% labels: D2 minus random RMSE -0.277 MPa; D2 wins 69% of matched runs.
- GradientBoosting, 50% labels: D2 minus random RMSE -0.263 MPa; D2 wins 76% of matched runs.
- RandomForest, 10% labels: D2 minus random RMSE -0.101 MPa; D2 wins 56% of matched runs.
- RandomForest, 25% labels: D2 minus random RMSE -0.293 MPa; D2 wins 63% of matched runs.
- RandomForest, 50% labels: D2 minus random RMSE -0.211 MPa; D2 wins 73% of matched runs.
- Ridge, 10% labels: D2 minus random RMSE -0.155 MPa; D2 wins 48% of matched runs.
- Ridge, 25% labels: D2 minus random RMSE +0.112 MPa; D2 wins 36% of matched runs.
- Ridge, 50% labels: D2 minus random RMSE +0.207 MPa; D2 wins 10% of matched runs.
