# test

- `FlipSecurityTests` and `FlipSecurityTests2` install Spring security contexts and check allowed `first` versus denied `third` features.
- Teardown restores the prior `SecurityContext`; retain isolation when extending these tests.
