# store

- Concrete feature/property/event stores execute CQL through the shared connection and create missing column families.
- Audit writes include a date key, timestamp, action and custom keys, with configurable TTL. Property writes serialize fixed values into string sets; preserve type reconstruction and schema compatibility.
