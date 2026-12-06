# resources

- XML fixtures cover valid feature/property imports, strategy parameters, missing attributes and deliberately invalid sections (`*-ko*` and `test-property*`). Preserve invalid inputs used by negative tests.
- SQL fixtures populate ordinary, prefixed and named-schema stores; `ff-invalidstore.sql` supplies invalid store data. `applicationContext.xml` configures test beans and `logback.xml` controls test logging.
