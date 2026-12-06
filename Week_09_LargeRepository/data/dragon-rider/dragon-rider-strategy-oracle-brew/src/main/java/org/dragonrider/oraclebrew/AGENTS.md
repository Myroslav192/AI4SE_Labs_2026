# oraclebrew

- `DragonRiderOracleBrewToggleDoctrine` initializes/evaluates a rule-backed feature strategy; request objects carry feature name, context and evaluated/toggled flags.
- `DragonRiderOracleBrewService` maintains a shared initialized KIE session and fires rules. Its initialization guards reject uninitialized access and repeated initialization; account for this shared state in callers/tests.
