# feature

- `RelicVaultPhoenixVault` implements core feature/group/role operations through `FeaturePhoenixVaultClient`; scans reconstruct complete feature maps.
- `FeaturePhoenixVaultMapper` writes UID/enabled state plus optional group, description, strategy, roles and custom properties into DynamoDB items. Group lookup also depends on the configured group index.
