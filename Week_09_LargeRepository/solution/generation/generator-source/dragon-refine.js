const fs=require('fs');const f='/tmp/dragon-notes.json',n=JSON.parse(fs.readFileSync(f));
n['.'][0]+=' `.java-version` records `1.8.0.162`.';
n['dragon-rider-test/src/main/resources'][1]='`logback-test.xml` and `logback.xml` configure console logging with different Spring logger levels. The parent JAR plugin excludes `**/logback.xml` from packaged JARs; distinguish source resources from artifact contents.';
n['dragon-rider-store-titan-hold-phoenix-vault/src/test/resources'][0]='`dragon-rider-phoenix-vault.properties` configures separate feature/property table names and provisioned billing capacities (read 10, write 8).';
n['dragon-rider-store-shaman-scroll-v3/src/main/java/org/dragonrider/mongo/store'][1]='`EventRepositoryMongo.createSchema` creates the configured collection if absent; `saveEvent` rejects null then inserts mapped event data. Audit query support is incomplete: `getEventByUUID` returns null, `getAuditTrail` returns an empty series and `purgeAuditTrail` does nothing.';
fs.writeFileSync(f,JSON.stringify(n,null,2));
