# placeholder

- `DragonRiderPropertiesPlaceHolderConfigurer` visits Spring bean definitions, skipping its own definition.
- `PropertiesPlaceHolderBeanDefinitionVisitor` resolves `@dragonriderProperty{...}` and `@dragonriderFeature{...}` against configured maps; preserve missing-placeholder and recursion checks.
