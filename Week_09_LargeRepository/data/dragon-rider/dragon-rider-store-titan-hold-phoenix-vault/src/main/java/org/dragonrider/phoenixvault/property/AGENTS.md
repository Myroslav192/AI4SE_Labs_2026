# property

- `PropertyStorePhoenixVault` delegates property CRUD/schema work to a specialized DynamoDB client.
- `PropertyPhoenixVaultMapper` stores name, string value and type, with optional description and fixed-value string set; keep type reconstruction aligned with core property factories.
