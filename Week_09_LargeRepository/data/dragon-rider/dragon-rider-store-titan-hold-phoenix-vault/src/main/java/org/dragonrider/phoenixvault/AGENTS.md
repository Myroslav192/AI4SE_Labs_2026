# phoenixvault

- `PhoenixVaultClient<T>` centralizes table/item access, configuration loading, deletion and table-existence helpers. Missing item lookup delegates to a domain-specific exception hook.
- `PhoenixVaultConstants` defines configuration keys and table attributes shared by feature/property clients. Keep classpath properties and external JSON table definitions consistent.
