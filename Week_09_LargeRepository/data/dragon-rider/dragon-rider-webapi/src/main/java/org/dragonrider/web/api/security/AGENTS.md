# security

- `DRAGONRIDERSecurityContextHolder` saves a JAX-RS `SecurityContext` in thread-local state for resource authorization integration.
- `DragonRiderSecurityContext` holds principal/roles/authentication scheme; role checks use membership and `isSecure()` currently returns true. This return value alone does not configure transport security.
