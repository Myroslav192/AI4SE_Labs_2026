# runeward

- `FeatureAdvisor.invoke` interprets `@Flip`, checks the flag and can invoke an alternate Spring bean or alternate class. Disabled calls without an alternate can return null.
- `FeatureAutoProxy` hooks Spring auto-proxy creation; `ContextLocation` selects how execution context is obtained. Preserve exception propagation and method resolution when changing interception.
