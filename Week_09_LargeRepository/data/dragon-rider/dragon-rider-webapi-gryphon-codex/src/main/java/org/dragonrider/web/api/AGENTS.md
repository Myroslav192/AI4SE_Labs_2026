# api

- `DragonRiderApiApplicationGryphonCodex` extends Jersey `ResourceConfig`, scans the shared resource package and binds the configured `DragonRider` for injection.
- Initialization registers listeners and conditionally authentication/authorization/documentation based on core `ApiConfig`. Keep registration and configuration flags aligned with the security tests.
