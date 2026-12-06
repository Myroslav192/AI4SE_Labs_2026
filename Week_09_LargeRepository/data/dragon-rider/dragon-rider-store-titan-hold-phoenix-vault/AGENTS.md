# dragon-rider-store-titan-hold-phoenix-vault

- DynamoDB feature/property storage using AWS SDK 1.11.507; no event repository is defined in this module.
- `src/main/config` contains table-creation JSON; `src/site` contains Maven site sources. IT suites target a localhost DynamoDB-compatible endpoint rather than provisioning it in test code.
