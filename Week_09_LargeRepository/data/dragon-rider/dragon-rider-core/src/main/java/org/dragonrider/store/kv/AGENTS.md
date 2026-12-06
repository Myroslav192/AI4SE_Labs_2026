# kv

- `KeyValueDriver` abstracts keys, values and event-key conventions; generic feature/property/event adapters use mapper interfaces to convert stored values.
- `KeyValueEventRepository.saveEvent` routes successful checks, failed checks and other actions to different driver keys. Feature and property implementations retain the core store validation contract.
