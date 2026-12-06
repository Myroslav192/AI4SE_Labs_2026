# property

- `Property<T>` centralizes string conversion, typed value access, fixed-value constraints, descriptions and read-only metadata; concrete types implement `fromString`.
- `EstateScroll` is the string property and rejects null input. Numeric, boolean, class, log-level and date/time implementations live alongside it.
- Date formats are explicit in each type: `PropertyDate` uses seconds, `PropertyCalendar` uses minutes, and `PropertyInstant`/`PropertyLocalDateTime` include milliseconds. Preserve these persisted string formats.
