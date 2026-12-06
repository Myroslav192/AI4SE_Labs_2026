# emberledger

- `DragonRiderPolledConfigurationSource.poll` converts every property to `asString()` and returns a full `PollResult`; it rejects a missing source store.
- `PropertyStoreEmberLedger` extends the Commons Configuration adapter, including construction from a core `PropertyStore`. Preserve the string-valued configuration boundary.
