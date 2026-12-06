# filter

- `ApiKeyValidatorFilter` requires the API-key header, validates it against a shared map and rejects expired keys with unauthorized responses. `ApiKey` stores value/user/expiration metadata.
- Jersey application/request event listeners observe lifecycle events. This standalone API-key filter is distinct from the authorization-header authentication filter.
