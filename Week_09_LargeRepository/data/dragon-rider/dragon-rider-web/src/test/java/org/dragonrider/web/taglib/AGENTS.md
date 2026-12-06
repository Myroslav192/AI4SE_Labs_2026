# taglib

- `FeatureTagEnableTest` mocks JSP/servlet collaborators and verifies `EVAL_BODY_INCLUDE` plus the context passed to `DragonRider.check`.
- Its two scenarios distinguish current execution context from a new context when HTTP-session sharing is enabled. Preserve the context identity assertions.
