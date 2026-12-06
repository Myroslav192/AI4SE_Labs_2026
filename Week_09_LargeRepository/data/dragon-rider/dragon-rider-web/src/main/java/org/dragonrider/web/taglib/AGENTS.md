# taglib

- `AbstractFeatureTag.doStartTag` locates the scoped `DragonRider` instance and evaluates a named feature, reporting missing configuration to the JSP output.
- Enable/disable tags call `DragonRider.check` with a `ToggleContext` or its negation. Optional HTTP-session sharing changes context handling; `release` clears reusable tag state.
