# autowire

- `AutowiredDRAGONRIDERBeanPostProcessor` scans fields after initialization for `@DRAGONRIDERProperty` and `@DRAGONRIDERFeature`, including inherited fields.
- These annotations support injecting configured properties/features or their values; coordinate supported field types and required-value behavior with `PlaceHolderTest`.
