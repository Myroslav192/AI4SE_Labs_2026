import fs from 'node:fs';import path from 'node:path';
const base=path.resolve('solution/generation'), before=JSON.parse(fs.readFileSync(path.join(base,'inventory-before.json'),'utf8'));
const root=before.repository_root;
const targets=[
 ['dragon-rider-citadel-watch/src/test/java/org/dragonrider/citadelwatch/client','assertNotNull|new .*CitadelWatchClient','Constructor-only tests of empty client shells'],
 ['dragon-rider-core/src/main/java/org/dragonrider/exception','extends RuntimeException|public .*Exception\\(|super\\(','Runtime exception hierarchy and contextual messages'],
 ['dragon-rider-core/src/test/java/org/dragonrider/test/strategy','OVERRIDE_DATE|OfficeHourStrategy','Strategy-specific contexts and override calendar'],
 ['dragon-rider-store-council-seal/src/test/java/org/dragonrider/cache/store/it','new CouncilSealConnection|importFeatures|initPropertyStore','Default Consul connection and inherited store setup'],
 ['dragon-rider-store-dragon-hoard/src/main/java/org/dragonrider/dragonhoard/document','@Data|extends DragonHoardDocument|private String','Lombok document wrappers and payload fields'],
 ['dragon-rider-store-ember-forge/src/test/java/org/dragonrider/emberforge/store','Ignition.start|close\\(|dragonrider.xml','Engine lifecycle and XML lookup'],
 ['dragon-rider-store-ember-ledger/src/test/java/org/dragonrider/emberledger','FixedDelayPollingScheduler|DynamicConfiguration|PropertyStoreTestSupport','Archaius polling and property support contracts'],
 ['dragon-rider-store-goblin-vault/src/main/java/org/dragonrider/goblinvault/mapper','new Put|Bytes.toBytes|COLUMN_FAMILY','HBase Put rows and byte conversion'],
 ['dragon-rider-store-goblin-vault/src/main/java/org/dragonrider/goblinvault/store','createTable|new Get|isEmpty\\(|AuditAccessException','Schema creation, fetch and error conversion'],
 ['dragon-rider-store-goblin-vault/src/test/java/org/dragonrider/goblinvault','new GoblinVaultConnection|\\bHOST\\b|\\bPORT\\b|createSchema','Configured HBase service connections'],
 ['dragon-rider-store-knot-weaver/src/test/java/org/dragonrider/knotweaver','newImpermanentDatabase|shutdown|Constraint','Impermanent graph database setup and cleanup'],
 ['dragon-rider-store-raven-roost/src/test/java/org/dragonrider/store','importFeatures|importProperties|delete\\(|fixed|Fixed','Shared cache-store fixtures and cleanup'],
 ['dragon-rider-store-rune-coffer','cache-api|1.1.1|hazelcast|ehcache','JCache API dependency and provider-specific tests'],
 ['dragon-rider-store-rune-coffer/src/test/java/org/dragonrider/cache/store','RelicVaultTestSupport|importFeatures|delete\\(','Provider-backed feature contract suites'],
 ['dragon-rider-store-rune-coffer/src/test/java/org/dragonrider/propertystore','PropertyStoreTestSupport|importProperties|Fixed|fixed','Provider-backed property contract suites'],
 ['dragon-rider-store-shaman-scroll-v3','mongo-java-driver|3.2.2|provided|fongo','Mongo driver provided dependency and Fongo tests'],
 ['dragon-rider-store-sorceress-chronicle/src/main/java/org/dragonrider/sorceresschronicle/store','ttl|TTL|CqlQueryBuilder|execute\\(|fixedValues','CQL execution, audit TTL and fixed-value storage'],
 ['dragon-rider-store-sorceress-chronicle/src/test/java/org/dragonrider/sorceresschronicle','9142|EmbeddedCassandra|startEmbedded|setTTL','Embedded Cassandra service setup'],
 ['dragon-rider-store-storm-forge/src/test/java/org/dragonrider/stormforge/store','initStore|initPropertyStore|return.*[Ss]tore|new RelicVault|new PropertyStore','Shared contract suites and configured local fields'],
 ['dragon-rider-store-titan-hold-griffin-seal/src/test/java/org/dragonrider/awsssm/store','/Dev/dragonrider|@Ignore|tearDown|clear\\(','SSM prefix rules, ignore annotations and cleanup'],
 ['dragon-rider-store-titan-hold-phoenix-vault/src/main/config','featureUid|groupName|ReadCapacityUnits|WriteCapacityUnits|HASH','DynamoDB keys, secondary index and provisioned capacity'],
 ['dragon-rider-store-titan-vault/src/main/java/org/dragonrider/titanvault/mapper','_class|JsonDocument|return null','Couchbase JSON metadata and null mapping'],
 ['dragon-rider-store-titan-vault/src/test/java/org/dragonrider/titanvault/test','127.0.0.1|TitanVaultConnection|clear\\(','External Couchbase setup and bucket fixtures'],
 ['dragon-rider-store-willow-ledger/src/main/java/org/dragonrider/willowledger/store/rowmapper','implements RowMapper|Jdbc.*Mapper|HitCountDto','Spring row mapping and core JDBC delegation'],
 ['dragon-rider-store-willow-ledger/src/test/java/org/dragonrider/test/store','EmbeddedDatabaseBuilder|HSQL|shutdown\\(|createSchema','Embedded HSQL, schema checks and database cleanup'],
 ['dragon-rider-store-wyvern-spring/src/main/java/org/dragonrider/wyvernspring/store','WyvernSpringQueryBuilder|execute\\(|getHits|isSucceeded','Jest query execution, mapping and audit success'],
 ['dragon-rider-store-wyvern-spring/src/test/java/org/dragonrider/wyvernspring/store','9200|@Ignore|close\\(|enablePause','Embedded Elasticsearch, service endpoint and ignored checks'],
 ['dragon-rider-strategy-oracle-brew/src/test/java/org/dragonrider/oraclebrew','f1|kbase|KBase|drl','DRL versus KIE-base examples and feature evaluation'],
 ['dragon-rider-utils-json','jackson-databind|dragon-rider-core|junit','Jackson and core dependencies with test support'],
 ['dragon-rider-web/src/main/resources/static/font',null,'Observed Font Awesome files and alternate font formats'],
 ['dragon-rider-web/src/main/resources/static/img/db',null,'Observed db-prefixed adapter/cache illustration names'],
 ['dragon-rider-web/src/main/resources/static/js/jqplot/plugins','jqplot|barRenderer|pieRenderer','Local minified jqPlot plugin registrations'],
 ['dragon-rider-web/src/main/resources/views','datatable|dataTables|jqplot|th:fragment','Thymeleaf fragments, table and chart dependencies'],
 ['dragon-rider-webapi','jsr311-api|swagger|dragon-rider-utils-json|optional','JAX-RS contract, optional API and Swagger dependencies']
];
const reviews=targets.map(([dir,pattern,claim])=>{
 const originals=before.repository.files.filter(f=>path.dirname(f.path)===dir);
 const evidence=[];
 for(const f of originals){
  if(!pattern){evidence.push({path:f.path,sha256:f.sha256,filename_basis:true});continue;}
  if(!/\.(java|xml|json|js|html|properties|txt|css|MD|md)$/.test(f.path))continue;
  const lines=fs.readFileSync(path.join(root,f.path),'utf8').split('\n'), regex=new RegExp(pattern,'i');
  const hits=lines.flatMap((s,i)=>regex.test(s)?[{line:i+1,text:s.trim().slice(0,320)}]:[]).slice(0,4);
  if(hits.length)evidence.push({path:f.path,sha256:f.sha256,matches:hits});
 }
 return {directory:dir,reviewed_claim:claim,evidence,guide:fs.readFileSync(path.join(root,dir,'AGENTS.md'),'utf8')};
});
fs.writeFileSync(path.join(base,'source-review-evidence.json'),JSON.stringify({scope:'Targeted independent source/fixture evidence for all 34 guides without exact direct-file/type-name anchors. Filename-only evidence is appropriate for binary assets; this is static inspection, not test execution.',reviews},null,2)+'\n');
console.log(reviews.map(r=>({directory:r.directory,claim:r.reviewed_claim,evidence:r.evidence.slice(0,2)})));
if(reviews.some(r=>!r.evidence.length))throw new Error('Review target without source evidence');
