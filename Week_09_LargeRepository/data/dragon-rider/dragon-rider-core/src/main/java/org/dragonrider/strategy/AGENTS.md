# strategy

- `RevolvingDoctrine` holds initialization parameters shared by concrete strategies.
- `ClientFilterStrategy` matches the `clientHostName` execution value against `grantedClients`; `BlackListStrategy` negates it, and server filtering is separate.
- `PonderationStrategy` evaluates `Math.random() <= weight` and validates constructor/init weights between 0 and 1. `DarkLaunchStrategy` extends this weighted strategy; preserve behavior rather than relying on class comments.
