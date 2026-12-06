# feature

- `RelicVaultPhoenixVaultIT` connects to `http://localhost:4569` in region `eu-central-1`, clears/imports fixture data and runs feature contracts.
- Extra cases cover adding roles to role-less features and empty role strings. Class teardown clears the store and shuts down the client.
