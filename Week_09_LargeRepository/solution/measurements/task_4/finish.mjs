import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';
import {reconcileUsage,TOKEN_FIELDS} from '../../lib/usage.mjs';
const base=path.resolve('solution/measurements/task_4'),read=p=>JSON.parse(fs.readFileSync(p,'utf8')),sha=s=>crypto.createHash('sha256').update(s).digest('hex'),hash=p=>sha(fs.readFileSync(p));
const save=(p,v)=>{fs.writeFileSync(p+'.tmp',JSON.stringify(v,null,2)+'\n');fs.renameSync(p+'.tmp',p);};
const before=read(path.join(base,'before.json')),all=read('solution/results.json'),rs=['Q1','Q2','Q3','Q4'].map(q=>read(path.join(base,q,'result.json'))),instruction=fs.readFileSync(path.join(base,'search-instruction.txt'),'utf8'),state=read('solution/state/task4-answering.json');
assert.ok(rs.every(r=>r.status==='completed'&&r.failures.length===0));
const thread=rs[0].thread_id,rollout=rs[0].measurement_provenance.local_rollout_path_at_capture;
assert.ok(rs.every(r=>r.measurement_provenance.local_rollout_path_at_capture===rollout));
const rows=fs.readFileSync(rollout,'utf8').trim().split('\n').map((line,i)=>({line:i+1,value:JSON.parse(line)}));
let turn=null;const starts=[],finals=new Map(),prompts=new Map(),automatic=[];
for(const {line,value:e}of rows){const p=e.payload||{};if(e.type==='event_msg'&&['task_started','turn_started'].includes(p.type)){turn=p.turn_id;starts.push(turn);}if(e.type==='turn_context')turn=p.turn_id;if(e.type==='response_item'&&p.type==='message'){
 const text=(p.content||[]).map(c=>c.text||'').join('');
 if(p.role==='user'&&text.startsWith('Please answer this repository question accurately, with source references.\n\n'))prompts.set(turn,{text,line});
 if(p.role==='assistant'&&p.phase==='final_answer'){if(!finals.has(turn))finals.set(turn,[]);finals.get(turn).push(text);}
 if(['user','developer'].includes(p.role)&&text.includes('# AGENTS.md instructions for '))automatic.push({source_line:line,turn_id:turn,context_sha256:sha(text),root_guide_content_present:text.includes(fs.readFileSync('data/dragon-rider/AGENTS.md','utf8').trim())});
}}
const checks=[];function check(name,run){try{run();checks.push({name,status:'passed'});}catch(e){checks.push({name,status:'failed',error:e.message});}}
check('Exactly four sequential single-question turns in one thread separate from every prior thread',()=>{
 assert.equal(new Set(rs.map(r=>r.thread_id)).size,1);assert.equal(new Set(rs.map(r=>r.turn_id)).size,4);for(const p of before.prior_threads)assert.notEqual(thread,p.thread_id);assert.deepEqual([...new Set(starts)],rs.map(r=>r.turn_id));assert.equal(state.thread_id,thread);assert.equal(state.pending_turn,false);assert.equal(state.last_turn_id,rs.at(-1).turn_id);
 for(let i=1;i<4;i++)assert.ok(Date.parse(rs[i].timing.prompt_dispatched_at_utc)>Date.parse(rs[i-1].timing.completed_answer_received_at_utc));
});
const aggregate=Object.fromEntries(TOKEN_FIELDS.map(f=>[f,rs.reduce((s,r)=>s+r.usage.question_total[f],0)]));
const audits=[];
for(const [i,r]of rs.entries()){
 check(`${r.question_id}: exact original/polite/search prompt, unchanged settings, captured complete answer and reconciled metrics`,()=>{
  const dir=path.join(base,r.question_id),d=read(path.join(dir,'dispatch.json')),q=all.questions.find(q=>q.question_id===r.question_id),expected=`Please answer this repository question accurately, with source references.\n\n${instruction}Question ID: ${r.question_id}\n${q.source_html}`;
  assert.equal(r.prompt,expected);assert.equal(d.prompt,expected);assert.equal(d.prompt_sha256,sha(expected));assert.equal(prompts.get(r.turn_id)?.text,expected);assert.equal(sha(q.source_html),q.source_html_sha256);assert.equal(d.dispatch_attempt,1);assert.equal(r.measurement_provenance.dispatch_attempts,1);
  assert.equal(r.actual_settings.model,before.planned_settings.model);assert.equal(r.actual_settings.reasoning_effort,before.planned_settings.reasoning_effort);assert.equal(r.actual_settings.provider,'openai');assert.ok(r.actual_settings.provenance.length);for(const c of r.actual_settings.provenance){assert.equal(c.model,before.planned_settings.model);assert.equal(c.reasoning_effort,before.planned_settings.reasoning_effort);}
  const t=fs.readFileSync(path.join(dir,'telemetry.jsonl'),'utf8');assert.equal(sha(t),r.measurement_provenance.telemetry_sha256);const es=t.trim().split('\n').map(s=>JSON.parse(s)),us=es.filter(e=>e.type==='token_usage_record');assert.equal(es.find(e=>e.type==='session_meta').cwd,before.repository_root);
  const recon=reconcileUsage(us,{threadId:thread,turnId:r.turn_id,finalTurnTotal:us.at(-1).turn_token_usage});assert.equal(recon.status,'reconciled');assert.deepEqual(recon.question_total,r.usage.question_total);if(i)assert.deepEqual(r.usage.thread_counter_before,rs[i-1].usage.thread_counter_after);
  assert.equal(r.timing.response_latency_seconds,Number(BigInt(r.timing.completion_monotonic_ns)-BigInt(r.timing.dispatch_monotonic_ns))/1e9);assert.ok(r.timing.response_latency_seconds>0);
  const ev=fs.readFileSync(path.join(dir,'events.jsonl'),'utf8').trim().split('\n').map(s=>JSON.parse(s));assert.equal(ev.filter(e=>e.method==='turn/started').length,1);const done=ev.filter(e=>e.method==='turn/completed');assert.equal(done.length,1);assert.equal(r.timing.turn_duration_ms,done[0].turn.durationMs);
  assert.ok(r.answer?.trim());assert.equal(r.answer_language,'en');assert.equal((finals.get(r.turn_id)||[]).join('\n\n'),r.answer);const target=all.setups[3].results.find(x=>x.question_id===r.question_id);for(const k of ['answer','prompt','usage','timing','source_references','measurement_provenance','thread_id','turn_id'])assert.deepEqual(target[k],r[k]);assert.deepEqual(read(path.join(dir,'instruction-manifest.json')),before.instruction_manifest);
 });
 const audit=read(path.join(base,r.question_id,'search-evidence.json'));audits.push(audit);
 check(`${r.question_id}: targeted grep/ripgrep searches are observed executed, with preserved raw tool evidence`,()=>{
  assert.equal(audit.status,'passed');assert.equal(audit.question_id,r.question_id);assert.equal(audit.thread_id,thread);assert.equal(audit.turn_id,r.turn_id);assert.equal(audit.provenance.owned_rollout_path,rollout);
  const targeted=audit.search_commands.filter(c=>c.execution_observed&&c.searches.some(s=>s.targeted_content_search));assert.ok(targeted.length>0);assert.equal(targeted.length,audit.targeted_search_execution_count);assert.ok(targeted.some(c=>c.searches.some(s=>s.targeted_content_search&&s.scopes.some(p=>p!=='.'&&p!=='./'))));
  for(const c of audit.search_commands){
   const call=rows[c.source_line-1].value.payload,output=rows[c.output_source_line-1].value.payload;assert.ok(['custom_tool_call','function_call'].includes(call.type));assert.equal(call.call_id,c.call_id);assert.equal(output.call_id,c.call_id);assert.ok(['custom_tool_call_output','function_call_output'].includes(output.type));assert.equal(sha(JSON.stringify(output.output)),c.tool_output_sha256);
   const code=call.input??call.arguments;assert.ok(code.includes(JSON.stringify(c.command)),`Exact command missing in source tool input at ${c.source_line}`);for(const s of c.searches)assert.ok(['rg','grep'].includes(s.program));
  }
  assert.ok(fs.statSync(audit.provenance.evidence_file).size>0);
 });
}
check('Four usage totals equal the final fresh-thread cumulative counter and exclude generation/previous experiments',()=>{assert.equal(rs[0].usage.thread_counter_before,null);assert.deepEqual(aggregate,rs.at(-1).usage.thread_counter_after);assert.deepEqual(aggregate,state.cumulative_usage);for(const r of rs){assert.equal(r.setup_id,'task_4');assert.equal(r.purpose,'experimental_answer');}});
check('All 1507 repository files, the 552-directory tree and all 552 guides are unchanged',()=>{
 const ds=[],files=[];function walk(p){ds.push(path.relative(before.repository_root,p)||'.');for(const e of fs.readdirSync(p,{withFileTypes:true})){const f=path.join(p,e.name);if(e.isDirectory())walk(f);else files.push({path:path.relative(before.repository_root,f),sha256:hash(f)});}}walk(before.repository_root);assert.deepEqual(ds.sort(),[...before.repository.directories].sort());assert.deepEqual(files.sort((a,b)=>a.path.localeCompare(b.path)),before.repository.files.map(f=>({path:f.path,sha256:f.sha256})).sort((a,b)=>a.path.localeCompare(b.path)));assert.equal(before.instruction_manifest.length,552);
});
check('Tasks 1-3 results and all 141 protected preexisting solution files remain unchanged',()=>{for(const f of before.protected_solution_files)assert.equal(hash(path.join('solution',f.path)),f.sha256,f.path);for(let i=0;i<3;i++)assert.equal(sha(JSON.stringify(all.setups[i])),before.prior_setup_hashes[i].sha256);});
check('Only Task 4 search-instruction text changed in the collector; settings and measurement logic match prior experiments',()=>{
 const old=fs.readFileSync(path.join(base,'collector-before.mjs'),'utf8'),now=fs.readFileSync('solution/collect.mjs','utf8'),a=old.split('\n'),b=now.split('\n');assert.equal(sha(old),before.collector_before.sha256);assert.equal(a.length,b.length);const diffs=a.flatMap((s,i)=>s===b[i]?[]:[i]);assert.equal(diffs.length,1);assert.equal(a[diffs[0]-1].trim(),"const search = setup === 'task_4'");assert.ok(b[diffs[0]].includes('targeted grep or ripgrep'));
 const previous=before.prior_setup_snapshots.flatMap(s=>s.results);for(const r of rs)for(const p of previous){assert.equal(r.actual_settings.model,p.actual_settings.model);assert.equal(r.actual_settings.reasoning_effort,p.actual_settings.reasoning_effort);assert.equal(r.measurement_provenance.mechanism,p.measurement_provenance.mechanism);assert.deepEqual(r.measurement_provenance.scripts.filter(s=>s.path!=='solution/collect.mjs'),p.measurement_provenance.scripts.filter(s=>s.path!=='solution/collect.mjs'));assert.equal(r.measurement_provenance.scripts.find(s=>s.path==='solution/collect.mjs').sha256,sha(now));}
});
check('Original question bytes are unchanged and root guide automatic loading is observed',()=>{assert.equal(hash('data/questions.csv'),all.questions_source.sha256);assert.ok(automatic.some(a=>a.root_guide_content_present));});
check('No new solution artifacts exist outside the authorized Task 4 locations',()=>{
 const protectedPaths=new Set(before.protected_solution_files.map(f=>f.path)),unexpected=[];function walk(p){for(const e of fs.readdirSync(p,{withFileTypes:true})){const f=path.join(p,e.name);if(e.isDirectory())walk(f);else{const rel=path.relative(path.resolve('solution'),f);if(!protectedPaths.has(rel)&&!['results.json','collect.mjs','state/task4-answering.json'].includes(rel)&&!rel.startsWith('measurements/task_4/'))unexpected.push(rel);}}}walk(path.resolve('solution'));assert.deepEqual(unexpected,[]);
});
let status=checks.every(c=>c.status==='passed')?'passed':'failed';
const report={schema_version:'1.0',verified_at_utc:new Date().toISOString(),status,scope:'Task 4 measurement/search evidence and preservation only. No reference screenshot inspection or answer-quality evaluation; Task 5 was not begun.',thread_id:thread,prior_threads:before.prior_threads,question_count:4,instruction_count:552,checks,question_measurements:rs.map((r,i)=>({question_id:r.question_id,turn_id:r.turn_id,usage:r.usage.question_total,response_latency_seconds:r.timing.response_latency_seconds,turn_duration_ms:r.timing.turn_duration_ms,targeted_search_executions:audits[i].targeted_search_execution_count,search_shell_commands:audits[i].search_shell_command_count,source_reference_count:r.source_references.length,answer_sha256:sha(r.answer)})),aggregate_question_usage:aggregate,generation_or_previous_experiment_costs_included:false,automatic_instruction_contexts:automatic,limitations:['Response latency includes model work, tools, network and waiting; provider-only inference duration is unavailable.','Search commands, including errors and missing exit metadata, are preserved as observed. Pattern targeting is not answer-quality evaluation.','Source references are preserved from the measured answers without grading citation correctness.']};
if(status==='passed'){
 for(const [i,r]of rs.entries()){const a=audits[i],target=all.setups[3].results.find(q=>q.question_id===r.question_id);target.search_evidence={targeted_search_execution_count:a.targeted_search_execution_count,search_shell_command_count:a.search_shell_command_count,commands:a.search_commands.map(({stdout,...rest})=>rest),audit_file:`solution/measurements/task_4/${r.question_id}/search-evidence.json`,raw_tool_evidence_file:a.provenance.evidence_file,limitations:a.limitations};}
 save('solution/results.json',all);
 check('Complete answers, exact prompts, source references, metrics/provenance and actual search evidence are persisted under Task 4 only',()=>{const p=read('solution/results.json');for(let i=0;i<3;i++)assert.equal(sha(JSON.stringify(p.setups[i])),before.prior_setup_hashes[i].sha256);for(const r of rs){const q=p.setups[3].results.find(q=>q.question_id===r.question_id);for(const k of ['answer','prompt','usage','timing','source_references','measurement_provenance'])assert.deepEqual(q[k],r[k]);assert.ok(q.search_evidence.targeted_search_execution_count>0);}});
 report.status=checks.every(c=>c.status==='passed')?'passed':'failed';
}
save(path.join(base,'verification.json'),report);console.log(JSON.stringify(report,null,2));if(report.status!=='passed')process.exitCode=1;
