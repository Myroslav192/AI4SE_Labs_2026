import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { reconcileUsage } from '../lib/usage.mjs';
const base=path.resolve('solution/generation');
const before=JSON.parse(fs.readFileSync(path.join(base,'inventory-before.json'),'utf8'));
const root=before.repository_root;
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
const hash=p=>sha(fs.readFileSync(p));
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const reviewFile=path.join(base,'semantic-review.json');
const review=fs.existsSync(reviewFile)?read(reviewFile):null;
const reviewedDirectories=new Map((review?.directory_reviews??[]).map(r=>[r.directory,r]));
function inventory(dir){
  const directories=[],files=[];
  function walk(p){directories.push(path.relative(dir,p)||'.');for(const e of fs.readdirSync(p,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const f=path.join(p,e.name);if(e.isDirectory())walk(f);else files.push({path:path.relative(dir,f),bytes:fs.lstatSync(f).size,sha256:e.isFile()?hash(f):null});}}
  walk(dir);return {directories,files};
}
function changes(old,now){const a=new Map(old.map(f=>[f.path,f.sha256])),b=new Map(now.map(f=>[f.path,f.sha256]));return {modified:[...a].filter(([p,h])=>b.has(p)&&b.get(p)!==h).map(([p])=>p),missing:[...a.keys()].filter(p=>!b.has(p)),added:[...b.keys()].filter(p=>!a.has(p))};}
const after=inventory(root),nowSolution=inventory(path.resolve('solution'));
const sourceChanges=changes(before.repository.files,after.files);
const evidenceChanges=changes(before.protected_solution.files,nowSolution.files.filter(f=>!f.path.startsWith('generation/')&&f.path!=='state/task3-generation.json'));
const expected=new Set(before.repository.directories.map(d=>d==='.'?'AGENTS.md':d+'/AGENTS.md'));
const missingInstructions=[...expected].filter(p=>!after.files.some(f=>f.path===p));
const unexpectedAdditions=sourceChanges.added.filter(p=>!expected.has(p));
const removedDirectories=before.repository.directories.filter(d=>!after.directories.includes(d));
const addedDirectories=after.directories.filter(d=>!before.repository.directories.includes(d));
const audit=[];const bodies=new Map();
const escapeRE=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
for(const dir of before.repository.directories){
 const file=path.join(root,dir,'AGENTS.md');if(!fs.existsSync(file))continue;
 const content=fs.readFileSync(file,'utf8'), body=content.replace(/^#.*\n/,'').trim();
 const entries=fs.readdirSync(path.join(root,dir),{withFileTypes:true}).filter(e=>e.name!=='AGENTS.md');
 const localCandidates=new Set();
 for(const e of entries){
  localCandidates.add(e.name); if(e.name==='pom.xml')localCandidates.add('POM'); if(e.isFile()) {
   const stem=path.parse(e.name).name;if(stem.length>=4)localCandidates.add(stem);
   if(/\.(java|js|ts)$/.test(e.name)){
    const source=fs.readFileSync(path.join(root,dir,e.name),'utf8');
    for(const m of source.matchAll(/\b(?:class|interface|enum)\s+([A-Za-z_$][\w$]*)/g))localCandidates.add(m[1]);
   }
  }
 }
 const anchors=[...localCandidates].filter(s=>new RegExp(`(^|[^A-Za-z0-9_])${escapeRE(s)}(?=$|[^A-Za-z0-9_])`).test(body));
 const semantic=reviewedDirectories.get(dir);
 const reviewedGrounding=semantic?.status==='passed'&&semantic.guide_sha256===hash(file)&&
   semantic.evidence.length>0&&semantic.evidence.every(e=>fs.existsSync(path.join(root,e.path))&&hash(path.join(root,e.path))===e.sha256);
 const normalized=body.replace(/\s+/g,' ');if(!bodies.has(normalized))bodies.set(normalized,[]);bodies.get(normalized).push(dir);
 audit.push({directory:dir,instruction_path:path.relative(root,file),sha256:hash(file),words:content.trim().split(/\s+/).length,bytes:Buffer.byteLength(content),original_direct_files:entries.filter(e=>e.isFile()).map(e=>e.name),original_direct_subdirectories:entries.filter(e=>e.isDirectory()).map(e=>e.name),local_anchors:anchors,mechanical_local_grounding:entries.length?anchors.length>0:/\bempty\b|no (?:source )?files|no (?:direct )?children/i.test(body),reviewed_semantic_grounding:reviewedGrounding,review_artifact:reviewedGrounding?'solution/generation/semantic-review.json':null,nonempty:body.length>0});
}
const duplicateBodies=[...bodies.values()].filter(ds=>ds.length>1);
const repeatedParentBullets=[];
for(const a of audit){
 if(a.directory==='.')continue;
 const parent=path.join(root,path.dirname(a.directory),'AGENTS.md');
 if(!fs.existsSync(parent))continue;
 const bullets=s=>s.split('\n').filter(l=>l.startsWith('- ')&&l.split(/\s+/).length>=8).map(l=>l.trim());
 const parentBullets=new Set(bullets(fs.readFileSync(parent,'utf8')));
 for(const bullet of bullets(fs.readFileSync(path.join(root,a.instruction_path),'utf8')))if(parentBullets.has(bullet))repeatedParentBullets.push({directory:a.directory,bullet});
}
const result=read(path.join(base,'result.json'));
const telemetry=fs.readFileSync(path.join(base,'telemetry.jsonl'),'utf8');
const usageRecords=telemetry.trim().split('\n').filter(Boolean).map(s=>JSON.parse(s)).filter(e=>e.type==='token_usage_record');
const reconciliation=reconcileUsage(usageRecords,{threadId:result.thread_id,turnId:result.turn_id,finalTurnTotal:usageRecords.at(-1)?.turn_token_usage});
const experiment=read('solution/results.json');
const slots=experiment.setups.slice(2).map(s=>({setup_id:s.setup_id,statuses:s.results.map(r=>r.status)}));
const baseline=read('solution/state/baseline.json');
const access=read(path.join(base,'access-review.json'));
const sessionAudit=read(path.join(base,'session-audit.json'));
const sandbox=read(path.join(base,'sandbox-view-differences.json'));
const generatorArchive=read(path.join(base,'generator-source-manifest.json'));
const actualManifest=after.files.filter(f=>expected.has(f.path)).map(f=>({path:'data/dragon-rider/'+f.path,sha256:f.sha256})).sort((a,b)=>a.path.localeCompare(b.path));
const checks=[
 {name:'Every original directory has its own uppercase AGENTS.md',passed:missingInstructions.length===0,missing:missingInstructions},
 {name:'Original directory tree preserved',passed:!removedDirectories.length&&!addedDirectories.length,removed:removedDirectories,added:addedDirectories},
 {name:'All original repository files retain their SHA-256 hashes',passed:!sourceChanges.modified.length&&!sourceChanges.missing.length,original_file_count:before.repository.files.length,modified:sourceChanges.modified,missing:sourceChanges.missing},
 {name:'Only the expected AGENTS.md files were added inside the repository',passed:!unexpectedAdditions.length&&sourceChanges.added.length===expected.size,unexpected:unexpectedAdditions},
 {name:'All preexisting solution evidence remains byte-for-byte unchanged',passed:!evidenceChanges.modified.length&&!evidenceChanges.missing.length&&!evidenceChanges.added.length,protected_file_count:before.protected_solution.files.length,...evidenceChanges},
 {name:'All generated documents are nonempty and directory-specific through local anchors or documented source review',passed:audit.length===expected.size&&audit.every(a=>a.nonempty&&(a.mechanical_local_grounding||a.reviewed_semantic_grounding)),mechanically_anchored:audit.filter(a=>a.mechanical_local_grounding).length,source_reviewed_without_exact_name_anchors:audit.filter(a=>!a.mechanical_local_grounding&&a.reviewed_semantic_grounding).length,flagged:audit.filter(a=>!a.nonempty||!(a.mechanical_local_grounding||a.reviewed_semantic_grounding)).map(a=>a.directory),limitation:'Exact-name anchors are a first-pass heuristic. All exceptions were independently reviewed against original source or resource inventories, with evidence hashes. This does not establish every semantic claim in every document.'},
 {name:'No identical documentation bodies',passed:duplicateBodies.length===0,duplicate_groups:duplicateBodies},
 {name:'No identical substantial bullet is repeated from the immediate parent guide',passed:repeatedParentBullets.length===0,repeated:repeatedParentBullets},
 {name:'Generation has its own completed fresh thread, distinct from Tasks 1 and 2',passed:result.status==='completed'&&result.thread_id!==baseline.thread_id&&result.purpose==='instruction_generation'&&result.setup_id===null&&result.question_id===null,thread_id:result.thread_id,baseline_thread_id:baseline.thread_id},
 {name:'Generation command/access review found no prohibited reads, subagents or global configuration writes',passed:access.status==='passed'&&access.session_id===result.session_id&&sessionAudit.thread_id===result.thread_id&&sessionAudit.suspected_forbidden_access_calls.length===0&&Object.entries(access.findings).filter(([k])=>k!=='observed_repository_mutations').every(([,v])=>v===0),artifact:'solution/generation/access-review.json',tool_calls:sessionAudit.tool_call_count,limitation:access.limitation},
 {name:'Sandbox-only protected directories are documented and do not exclude any original directory',passed:sandbox.original_external_directory_count===before.repository.directories.length&&sandbox.missing_from_generation_sandbox.length===0&&sandbox.extra_in_generation_sandbox.length===4&&sandbox.extra_in_generation_sandbox.every(d=>!before.repository.directories.includes(d)&&!after.directories.includes(d)),artifact:'solution/generation/sandbox-view-differences.json',sandbox_only_directories:sandbox.extra_in_generation_sandbox},
 {name:'Archived generation scratch files retain their captured hashes',passed:generatorArchive.files.every(f=>fs.existsSync(f.archived_path)&&hash(f.archived_path)===f.sha256),files:generatorArchive.files.length},
 {name:'Generation usage independently reconciles against final per-turn totals',passed:reconciliation.status==='reconciled'&&JSON.stringify(reconciliation.question_total)===JSON.stringify(result.usage.question_total),status:reconciliation.status,issues:reconciliation.issues},
 {name:'Generation telemetry hash matches recorded provenance',passed:sha(telemetry)===result.measurement_provenance.telemetry_sha256},
 {name:'Generation instruction manifest matches files in place',passed:JSON.stringify(actualManifest)===JSON.stringify(result.generated_instruction_manifest)},
 {name:'External generation latency matches recorded monotonic timestamps',passed:result.timing.response_latency_seconds===Number(BigInt(result.timing.completion_monotonic_ns)-BigInt(result.timing.dispatch_monotonic_ns))/1e9},
 {name:'Task 3 answering and Task 4 remain unstarted',passed:slots.every(s=>s.statuses.every(x=>x==='not_run'))&&!fs.existsSync('solution/state/task3-answering.json')&&!fs.existsSync('solution/state/task4-answering.json'),slots},
 {name:'Global Codex configuration unchanged',passed:before.global_config?fs.existsSync(before.global_config.path)&&hash(before.global_config.path)===before.global_config.sha256:!fs.existsSync(path.join(process.env.HOME,'.codex/config.toml'))},
];
if(review){
 checks.push({name:'Documented semantic review completed without unresolved findings',passed:review.status==='passed'&&review.unresolved_findings.length===0,artifact:'solution/generation/semantic-review.json',scope:review.scope});
}
const report={schema_version:'1.0',verified_at_utc:new Date().toISOString(),status:checks.every(c=>c.passed)?'passed':'failed',original_directories:before.repository.directories.length,original_files:before.repository.files.length,generated_files:sourceChanges.added.filter(p=>expected.has(p)).length,generated_words:audit.reduce((s,a)=>s+a.words,0),checks,metrics:{purpose:'instruction_generation',excluded_from_per_question_measurements:true,usage:reconciliation.question_total,timing:result.timing},limitations:['Provider/model-only inference duration is unavailable; the measured latency includes model work, tools, network and waiting.','Source/config/test preservation is verified byte-for-byte; no build or test execution was needed for documentation additions.','Mechanical anchors and semantic review are evidence of content quality, not a proof of every possible semantic claim.']};
fs.writeFileSync(path.join(base,'inventory-after.json'),JSON.stringify(after,null,2)+'\n');
fs.writeFileSync(path.join(base,'specificity-audit.json'),JSON.stringify({scope:'All original directories; anchors refer to direct original children/files or declared types, excluding the first heading.',directories:audit,duplicate_bodies:duplicateBodies},null,2)+'\n');
fs.writeFileSync(path.join(base,'verification.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
if(report.status!=='passed')process.exitCode=1;
