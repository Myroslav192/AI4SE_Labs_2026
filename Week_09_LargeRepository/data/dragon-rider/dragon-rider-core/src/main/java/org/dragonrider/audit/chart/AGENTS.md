# chart

- `BarChart` serializes a `bars` list and `PieChart` serializes sectors; both carry an `AbstractChart` title and `Serie` label/value/color entries.
- `TimeSeriesChart` creates time slots and accumulates per-series `MutableHitCount` values from events. Keep serialization changes aligned with web chart consumers.
