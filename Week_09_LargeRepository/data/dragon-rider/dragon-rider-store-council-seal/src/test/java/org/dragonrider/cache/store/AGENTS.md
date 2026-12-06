# store

- Embedded Consul tests create clients targeting `http://localhost:8800`, import feature/property XML and inherit common store contracts.
- Class cleanup closes the embedded Consul process; these tests involve service lifecycle despite residing outside the `it` subpackage.
