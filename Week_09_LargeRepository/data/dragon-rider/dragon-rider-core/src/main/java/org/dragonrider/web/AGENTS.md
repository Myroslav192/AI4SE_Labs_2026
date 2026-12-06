# web

- `ApiConfig` stores host/port/context settings, API keys, users and per-principal permissions without requiring a web framework.
- `createUser` and `createApiKey` add read/write roles plus supplied permissions; `ApiConfigBuilder` exposes fluent configuration.
- `RuneProvider` supplies a `DragonRider` instance to consumers; constants in this package are shared by REST/console integrations.
