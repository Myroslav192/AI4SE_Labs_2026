# security

- `SpringSecurityAuthorisationManager` reads `Authentication` from `SecurityContextHolder` and converts granted authorities to feature permissions.
- Anonymous authentication returns the name `anonymous`; `listAllPermissions` delegates to current-user permissions. Keep behavior aligned with authenticated/anonymous test contexts.
