# time

- `HourInterval` parses hour ranges and matches a calendar time; `OfficeHourStrategy` builds per-weekday intervals and holiday exclusions.
- `ReleaseDateFlipStrategy` gates evaluation on a configured release date. Keep parsing formats and override-context behavior aligned with tests in `test/strategy`.
