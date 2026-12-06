# security

- `DragonRiderAuthenticationFilter` reads the authorization header, supports configured API keys and HTTP Basic credentials, and exempts WADL/schema GETs.
- `DragonRiderAuthorizationFilter` interprets resource authorization annotations; `DRAGONRIDERSecurityContextAuthenticationManager` bridges request context to core permissions. Preserve denied/missing/valid credential distinctions.
