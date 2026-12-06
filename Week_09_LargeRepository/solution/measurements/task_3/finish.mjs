import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';
import {reconcileUsage,TOKEN_FIELDS} from '../../lib/usage.mjs';
const base=path.resolve('solution/measurements/task_3');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),sha=s=>crypto.createHash('sha256').update(s).digest('hex'),hash=p=>sha(fs.readFileSync(p));
const save=(p,v)=>{fs.writeFileSync(p+'.tmp',JSON.stringify(v,null,2)+'\n');fs.renameSync(p+'.tmp',p);};
const before=read(path.join(base,'before.json')),all=read('solution/results.json'),records=['Q1','Q2','Q3','Q4'].map(q=>read(path.join(base,q,'result.json')));
assert.ok(records.every(r=>r.status==='completed'&&r.failures.length===0));
const checks=[];function check(name,run){try{run();checks.push({name,status:'passed'});}catch(e){checks.push({name,status:'failed',error:e.message});}}
const thread=records[0].thread_id,turns=new Map(records.map(r=>[r.turn_id,r.question_id]));
const state=read('solution/state/task3-answering.json');
const sourceRollout=records[0].measurement_provenance.local_rollout_path_at_capture;
assert.ok(records.every(r=>r.measurement_provenance.local_rollout_path_at_capture===sourceRollout));
const rows=fs.readFileSync(sourceRollout,'utf8').trim().split('\n').map((line,i)=>({line:i+1,value:JSON.parse(line)}));
const guides=before.instruction_manifest.map(g=>({...g,absolute:path.resolve(g.path),text:fs.readFileSync(g.path,'utf8').trim()}));
const findGuides=text=>guides.filter(g=>text.includes(g.text)).map(g=>({path:g.path,sha256:g.sha256}));
function flatten(v){if(typeof v==='string'){try{const p=JSON.parse(v);if(typeof p==='object'&&p!==null)return flatten(p);}catch{}return v;}if(Array.isArray(v))return v.map(flatten).join('\n');if(v&&typeof v==='object'){if(v.output!==undefined)return flatten(v.output);if(v.value!==undefined)return flatten(v.value);if(v.text!==undefined)return flatten(v.text);if(v.content!==undefined)return flatten(v.content);}return '';}
function shellCommands(code){const found=[];for(const m of code.matchAll(/\bcmd\s*:\s*("(?:\\.|[^"\\])*")/g)){try{found.push(JSON.parse(m[1]));}catch{}}return found;}
let currentTurn=null;const calls=new Map(),outputs=new Map(),automatic=[],finals=new Map(),prompts=new Map(),turnOrder=[];
for(const {line,value:e}of rows){
 const p=e.payload||{};
 if(e.type==='event_msg'&&['task_started','turn_started'].includes(p.type)&&p.turn_id){currentTurn=p.turn_id;turnOrder.push(p.turn_id);}
 if(e.type==='turn_context')currentTurn=p.turn_id;
 if(e.type!=='response_item')continue;
 if(p.type==='message'&&['user','developer'].includes(p.role)){
  const text=(p.content||[]).map(x=>x.text||'').join('');
  if(text.includes('# AGENTS.md instructions for '))automatic.push({source_line:line,timestamp:e.timestamp,turn_id:currentTurn,role:p.role,context_sha256:sha(text),guides:findGuides(text),heading_paths:[...text.matchAll(/# AGENTS\.md instructions for ([^\n]+)/g)].map(m=>m[1]),observation:'Runtime-supplied instruction context is visible in the rollout, distinct from an agent-issued file-read command.'});
  if(p.role==='user'&&text.startsWith('Please answer this repository question accurately, with source references.\n\nQuestion ID: '))prompts.set(currentTurn,{text,source_line:line});
 }
 if(p.type==='message'&&p.role==='assistant'&&p.phase==='final_answer'){
  const text=(p.content||[]).filter(c=>c.type==='output_text').map(c=>c.text).join('');
  if(!finals.has(currentTurn))finals.set(currentTurn,[]);finals.get(currentTurn).push({text,source_line:line});
 }
 if(['function_call','custom_tool_call'].includes(p.type))calls.set(p.call_id,{source_line:line,timestamp:e.timestamp,turn_id:currentTurn,name:p.name,call_id:p.call_id,code:p.arguments??p.input??''});
 if(['function_call_output','custom_tool_call_output'].includes(p.type))outputs.set(p.call_id,{source_line:line,text:flatten(p.output),sha256:sha(JSON.stringify(p.output))});
}
const accesses=new Map();
for(const r of records){
 const explicit=[],mentions=[],commands=[];
 for(const c of calls.values()){
  if(c.turn_id!==r.turn_id)continue;
  const output=outputs.get(c.call_id);const matched=output?findGuides(output.text):[];
  const shells=shellCommands(c.code);commands.push({source_line:c.source_line,name:c.name,call_id:c.call_id,code:c.code});
  if(c.code.includes('AGENTS.md'))mentions.push({source_line:c.source_line,call_id:c.call_id,commands:shells,full_guide_text_matches:matched.map(m=>m.path),note:'A filename-discovery command or exclusion pattern mentioning AGENTS.md is not by itself evidence of a content read.'});
  const readRequests=shells.filter(s=>s.includes('AGENTS.md')&&/\b(?:cat|sed|head|tail|awk|less|more|nl)\b|readFile|read_text/.test(s));
  if(readRequests.length||matched.length)explicit.push({source_line:c.source_line,output_source_line:output?.source_line??null,call_id:c.call_id,commands:readRequests,observed_complete_guides:matched,output_sha256:output?.sha256??null,classification:readRequests.length?'explicit_file_read_command':'guide_content_observed_in_tool_output_read_or_injection_unresolved',limitation:matched.length?null:'Command requested guide content; formatting or truncation can prevent full-text matching.'});
 }
 const inTurn=automatic.filter(a=>a.turn_id===r.turn_id),index=records.findIndex(x=>x.turn_id===r.turn_id),prior=new Set(records.slice(0,index).map(x=>x.turn_id));
 const inherited=automatic.filter(a=>prior.has(a.turn_id));
 const access={schema_version:'1.0',question_id:r.question_id,thread_id:thread,turn_id:r.turn_id,working_directory:before.repository_root,automatic_loading_observed_this_turn:inTurn,previously_observed_automatic_context_in_same_thread:inherited,explicit_file_reads:explicit,tool_operations_mentioning_instructions:mentions,executed_tool_inputs:commands,summary:{automatic_contexts_this_turn:inTurn.length,previous_automatic_contexts:inherited.length,explicit_read_operations:explicit.filter(e=>e.classification==='explicit_file_read_command').length,complete_guides_observed_in_tool_outputs:[...new Set(explicit.flatMap(e=>e.observed_complete_guides.map(g=>g.path)))]},provenance:{owned_rollout_path:sourceRollout,source_line_numbers_preserved:true,matching:'Exact complete generated-guide text in runtime contexts/tool outputs, plus observed explicit shell read commands. Guide paths and SHA-256 hashes are tied to the pre-answer manifest.'},limitations:['An observed automatic context is not evidence that every descendant guide was automatically loaded.','Previously observed automatic context is reported as prior context, not a new loading event.','The audit records accessible instructions and actual reads; it does not infer the model\'s internal reliance or evaluate answer quality.']};
 accesses.set(r.question_id,access);
}
check('Exactly four sequential single-question turns in one new experimental thread',()=>{
 assert.equal(new Set(records.map(r=>r.thread_id)).size,1);assert.equal(new Set(records.map(r=>r.turn_id)).size,4);assert.notEqual(thread,before.baseline_thread_id);assert.notEqual(thread,before.generation_thread_id);assert.equal(state.thread_id,thread);assert.equal(state.pending_turn,false);assert.equal(state.last_turn_id,records.at(-1).turn_id);
 assert.deepEqual([...new Set(turnOrder)],records.map(r=>r.turn_id));
 for(let i=1;i<4;i++)assert.ok(Date.parse(records[i].timing.prompt_dispatched_at_utc)>Date.parse(records[i-1].timing.completed_answer_received_at_utc));
});
const totals=Object.fromEntries(TOKEN_FIELDS.map(f=>[f,records.reduce((s,r)=>s+r.usage.question_total[f],0)]));
for(const [i,r]of records.entries())check(`${r.question_id}: original polite prompt, settings, complete captured answer and reconciled metrics`,()=>{
 const dir=path.join(base,r.question_id),dispatch=read(path.join(dir,'dispatch.json')),q=all.questions.find(q=>q.question_id===r.question_id);
 const prompt=`Please answer this repository question accurately, with source references.\n\nQuestion ID: ${r.question_id}\n${q.source_html}`;
 assert.equal(r.prompt,prompt);assert.equal(dispatch.prompt,prompt);assert.equal(dispatch.prompt_sha256,sha(prompt));assert.equal(dispatch.dispatch_attempt,1);assert.equal(r.measurement_provenance.dispatch_attempts,1);assert.equal(prompts.get(r.turn_id)?.text,prompt);assert.equal(sha(q.source_html),q.source_html_sha256);
 assert.equal(r.actual_settings.model,before.planned_settings.model);assert.equal(r.actual_settings.reasoning_effort,before.planned_settings.reasoning_effort);assert.equal(r.actual_settings.provider,'openai');assert.ok(r.actual_settings.provenance.length);
 for(const c of r.actual_settings.provenance){assert.equal(c.model,before.planned_settings.model);assert.equal(c.reasoning_effort,before.planned_settings.reasoning_effort);}
 const t=fs.readFileSync(path.join(dir,'telemetry.jsonl'),'utf8');assert.equal(sha(t),r.measurement_provenance.telemetry_sha256);
 const es=t.trim().split('\n').map(s=>JSON.parse(s)),us=es.filter(e=>e.type==='token_usage_record');assert.equal(es.find(e=>e.type==='session_meta').cwd,before.repository_root);
 const recon=reconcileUsage(us,{threadId:thread,turnId:r.turn_id,finalTurnTotal:us.at(-1).turn_token_usage});assert.equal(recon.status,'reconciled');assert.deepEqual(recon.question_total,r.usage.question_total);
 if(i)assert.deepEqual(r.usage.thread_counter_before,records[i-1].usage.thread_counter_after);
 assert.equal(r.timing.response_latency_seconds,Number(BigInt(r.timing.completion_monotonic_ns)-BigInt(r.timing.dispatch_monotonic_ns))/1e9);assert.ok(r.timing.response_latency_seconds>0);
 const events=fs.readFileSync(path.join(dir,'events.jsonl'),'utf8').trim().split('\n').map(s=>JSON.parse(s));assert.equal(events.filter(e=>e.method==='turn/started').length,1);const complete=events.filter(e=>e.method==='turn/completed');assert.equal(complete.length,1);assert.equal(r.timing.turn_duration_ms,complete[0].turn.durationMs);
 assert.ok(r.answer?.trim());assert.equal(r.answer_language,'en');assert.equal((finals.get(r.turn_id)||[]).map(x=>x.text).join('\n\n'),r.answer);
 const stored=all.setups.find(s=>s.setup_id==='task_3').results.find(x=>x.question_id===r.question_id);for(const k of ['answer','prompt','usage','timing','source_references','measurement_provenance','thread_id','turn_id'])assert.deepEqual(stored[k],r[k]);
 assert.deepEqual(read(path.join(dir,'instruction-manifest.json')),before.instruction_manifest);
});
check('Sum of four question usage totals matches final cumulative usage without generation costs',()=>{assert.deepEqual(totals,records.at(-1).usage.thread_counter_after);assert.deepEqual(totals,state.cumulative_usage);assert.equal(records[0].usage.thread_counter_before,null);for(const r of records){assert.equal(r.purpose,'experimental_answer');assert.equal(r.setup_id,'task_3');}});
check('Model, effort, collector source and measurement mechanism match Tasks 1/2',()=>{
 const previous=before.task_1_2_setup_snapshots.flatMap(s=>s.results);
 const comparison=read(path.join(base,'collector-source-comparison.json'));
 assert.equal(comparison.status,'passed');assert.equal(comparison.measurement_method_unchanged,true);
 assert.equal(hash(comparison.historical_collector.path),comparison.historical_collector.sha256);
 assert.equal(hash(comparison.existing_current_collector.path),comparison.existing_current_collector.sha256);
 for(const r of records)for(const p of previous){
  assert.equal(r.actual_settings.model,p.actual_settings.model);assert.equal(r.actual_settings.reasoning_effort,p.actual_settings.reasoning_effort);
  assert.equal(r.measurement_provenance.mechanism,p.measurement_provenance.mechanism);
  assert.deepEqual(r.measurement_provenance.scripts.filter(s=>s.path!=='solution/collect.mjs'),p.measurement_provenance.scripts.filter(s=>s.path!=='solution/collect.mjs'));
  assert.equal(r.measurement_provenance.scripts.find(s=>s.path==='solution/collect.mjs').sha256,comparison.existing_current_collector.sha256);
  assert.ok([comparison.historical_collector.sha256,comparison.existing_current_collector.sha256].includes(p.measurement_provenance.scripts.find(s=>s.path==='solution/collect.mjs').sha256));
 }
});
check('All source, configuration, tests and 552 generated guides remain byte-for-byte unchanged',()=>{
 const dirs=[],files=[];function walk(p){dirs.push(path.relative(before.repository_root,p)||'.');for(const e of fs.readdirSync(p,{withFileTypes:true})){const f=path.join(p,e.name);if(e.isDirectory())walk(f);else files.push({path:path.relative(before.repository_root,f),sha256:hash(f)});}}walk(before.repository_root);
 assert.deepEqual(dirs.sort(),[...before.repository.directories].sort());assert.deepEqual(files.sort((a,b)=>a.path.localeCompare(b.path)),before.repository.files.map(f=>({path:f.path,sha256:f.sha256})).sort((a,b)=>a.path.localeCompare(b.path)));
});
check('Tasks 1/2 setup results and all preexisting evidence, including generation records, are unchanged',()=>{for(const f of before.protected_solution_files)assert.equal(hash(path.join('solution',f.path)),f.sha256,f.path);for(let i=0;i<2;i++)assert.equal(sha(JSON.stringify(all.setups[i])),before.task_1_2_setup_hashes[i].sha256);});
check('Original question bytes remain unchanged',()=>assert.equal(hash('data/questions.csv'),all.questions_source.sha256));
check('Task 4 remains unstarted and unchanged',()=>{assert.equal(sha(JSON.stringify(all.setups[3])),before.task_4_setup_sha256);assert.ok(all.setups[3].results.every(r=>r.status==='not_run'));assert.equal(fs.existsSync('solution/state/task4-answering.json'),false);assert.equal(fs.existsSync('solution/measurements/task_4'),false);});
check('Runtime automatic loading is distinguished from explicit guide reads',()=>{assert.ok(automatic.some(a=>a.guides.some(g=>g.path==='data/dragon-rider/AGENTS.md')));assert.ok([...accesses.values()].some(a=>a.explicit_file_reads.some(e=>e.classification==='explicit_file_read_command')));for(const a of automatic)for(const g of a.guides)assert.equal(hash(g.path),g.sha256);});
const failed=checks.filter(c=>c.status!=='passed');
const report={schema_version:'1.0',verified_at_utc:new Date().toISOString(),status:failed.length?'failed':'passed',scope:'Task 3 measurement integrity and preservation only. No reference screenshot inspection or answer-quality evaluation.',thread_id:thread,baseline_thread_id:before.baseline_thread_id,generation_thread_id:before.generation_thread_id,question_count:4,instruction_count:before.instruction_manifest.length,checks,question_measurements:records.map(r=>({question_id:r.question_id,turn_id:r.turn_id,usage:r.usage.question_total,response_latency_seconds:r.timing.response_latency_seconds,turn_duration_ms:r.timing.turn_duration_ms,source_reference_count:r.source_references.length,answer_sha256:sha(r.answer),instruction_access:accesses.get(r.question_id).summary})),aggregate_question_usage:totals,generation_costs_included:false,limitations:['Response latency includes model work, tools, network and waiting; provider-only inference duration is unavailable.','Source references are preserved from the measured answers and are not independently graded or assessed.','Automatic-loading observations cover actual runtime contexts; explicit tool reads are separately recorded, without assuming all descendant guides auto-loaded.']};
save(path.join(base,'verification.json'),report);
if(failed.length){console.log(JSON.stringify(report,null,2));process.exitCode=1;}else{
 for(const r of records){const a=accesses.get(r.question_id);save(path.join(base,r.question_id,'instruction-access.json'),a);const target=all.setups.find(s=>s.setup_id==='task_3').results.find(x=>x.question_id===r.question_id);target.instruction_access={...a.summary,automatic_loading_observed_this_turn:a.automatic_loading_observed_this_turn,previously_observed_automatic_context_in_same_thread:a.previously_observed_automatic_context_in_same_thread,explicit_file_reads:a.explicit_file_reads,audit_file:`solution/measurements/task_3/${r.question_id}/instruction-access.json`,limitations:a.limitations};}
 save('solution/results.json',all);
 save(path.join(base,'instruction-access-summary.json'),{thread_id:thread,automatic_contexts:automatic,questions:[...accesses.values()].map(a=>({question_id:a.question_id,...a.summary,audit_file:`solution/measurements/task_3/${a.question_id}/instruction-access.json`}))});
 check('Answers, measurements and instruction access are persisted under Task 3 without altering Tasks 1/2 or Task 4',()=>{
  const persisted=read('solution/results.json');
  for(let i=0;i<2;i++)assert.equal(sha(JSON.stringify(persisted.setups[i])),before.task_1_2_setup_hashes[i].sha256);
  assert.equal(sha(JSON.stringify(persisted.setups[3])),before.task_4_setup_sha256);
  for(const r of records){
   const p=persisted.setups.find(s=>s.setup_id==='task_3').results.find(x=>x.question_id===r.question_id);
   for(const k of ['answer','prompt','usage','timing','source_references','measurement_provenance'])assert.deepEqual(p[k],r[k]);
   assert.deepEqual(p.instruction_access.complete_guides_observed_in_tool_outputs,accesses.get(r.question_id).summary.complete_guides_observed_in_tool_outputs);
  }
 });
 report.status=checks.every(c=>c.status==='passed')?'passed':'failed';
 save(path.join(base,'verification.json'),report);
 if(report.status!=='passed')process.exitCode=1;
 console.log(JSON.stringify(report,null,2));
}
