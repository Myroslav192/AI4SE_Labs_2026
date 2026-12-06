# dragon-rider-store-goblin-vault

- HBase-backed feature/property/audit adapter; the POM declares `hbase-client` 1.3.1 plus core and JSON utilities.
- `README.MD` describes table/column-family examples. Production connection, byte mappers and stores are separated; tests construct service connections rather than an embedded HBase server.
