# config

- Feature-table JSON defines string hash key `featureUid` and a global secondary index on `groupName`; property-table JSON uses string hash key `name`.
- Both definitions use provisioned billing with read/write capacity 4. Their table names differ from the test properties file; inspect configuration before using these inputs.
