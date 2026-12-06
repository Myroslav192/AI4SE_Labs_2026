# property

- `PropertyStorePhoenixVaultIT` uses the same localhost endpoint/region, imports the shared property fixture and runs inherited property contracts.
- Class teardown shuts down the AWS client; the compatible service must already be available.
