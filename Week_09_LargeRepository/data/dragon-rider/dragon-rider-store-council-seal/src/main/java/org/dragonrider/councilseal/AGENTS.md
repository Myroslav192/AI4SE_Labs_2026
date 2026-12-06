# councilseal

- `CouncilSealConnection` reads/writes Consul keys and registers/unregisters feature/property dictionary entries.
- Missing stored values produce an error mentioning dictionary consistency. `CouncilSealConstants` centralizes key conventions; update registrations alongside deletes.
