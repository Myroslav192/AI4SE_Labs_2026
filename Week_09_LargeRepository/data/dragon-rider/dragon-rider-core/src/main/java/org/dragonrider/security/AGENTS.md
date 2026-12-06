# security

- `AuthorizationsManager` supplies current-user identity, current permissions and the complete permission set used by feature authorization.
- `AbstractAuthorizationManager` serializes the manager type and available permissions; framework-specific authentication belongs in integration modules.
