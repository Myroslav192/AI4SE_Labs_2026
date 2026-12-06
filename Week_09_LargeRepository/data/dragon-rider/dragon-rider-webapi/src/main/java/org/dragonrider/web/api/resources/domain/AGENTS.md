# domain

- API beans wrap feature/property/strategy data, group descriptions, store/cache/authorization status and monitoring chart series/sectors.
- `PropertyApiBean.asProperty` reconstructs a core typed property; constructors copy domain state for serialization. Preserve transport fields independently of backend driver representations.
