import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const base=path.resolve('solution/generation');
const result=JSON.parse(fs.readFileSync(path.join(base,'result.json'),'utf8'));
const file=result.measurement_provenance.local_rollout_path_at_capture;
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
const rows=fs.readFileSync(file,'utf8').trim().split('\n').map((line,i)=>({line:i+1,value:JSON.parse(line)}));
const calls=[],outputs=[],userMessages=[],agentMessages=[];
let session=null;
for(const {line,value:e} of rows){
 const p=e.payload||{};
 if(e.type==='session_meta')session={id:p.id,session_id:p.session_id??p.id,cwd:p.cwd,source:p.source,cli_version:p.cli_version,model_provider:p.model_provider,forked_from_id:p.forked_from_id??null};
 if(e.type!=='response_item')continue;
 if(['function_call','custom_tool_call'].includes(p.type))calls.push({source_line:line,timestamp:e.timestamp,type:p.type,name:p.name,call_id:p.call_id,code:p.arguments??p.input});
 if(['function_call_output','custom_tool_call_output'].includes(p.type))outputs.push({source_line:line,call_id:p.call_id,output_sha256:sha(typeof p.output==='string'?p.output:JSON.stringify(p.output)),output_bytes:Buffer.byteLength(typeof p.output==='string'?p.output:JSON.stringify(p.output))});
 if(p.type==='message'&&p.role==='user')userMessages.push({source_line:line,content:p.content});
 if(p.type==='message'&&p.role==='assistant')agentMessages.push({source_line:line,phase:p.phase,content:p.content});
}
const suspected=calls.filter(c=>/questions\.csv|data\/answers|reference[^\n]{0,20}screenshots|solution\/|thread\/(?:resume|fork)|spawn_agent|collaboration\./i.test(c.code));
const report={schema_version:'1.0',captured_at_utc:new Date().toISOString(),scope:'Only the owned generation thread. Retains executed tool inputs, hashes of tool outputs, and user/assistant messages; excludes internal reasoning and unrelated session contents.',session,thread_id:result.thread_id,turn_id:result.turn_id,user_messages:userMessages,agent_messages:agentMessages,tool_call_count:calls.length,tool_calls:calls,tool_output_digests:outputs,suspected_forbidden_access_calls:suspected.map(c=>({source_line:c.source_line,name:c.name,code:c.code})),automated_scan_limitation:'String scans are not access-control enforcement; review the retained commands and scratch scripts to assess read scope. Mentions in instructions are not file inspection.',source_rollout_path:file};
fs.writeFileSync(path.join(base,'session-audit.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({thread_id:result.thread_id,tool_call_count:calls.length,user_message_count:userMessages.length,suspected_forbidden_access_calls:suspected.length},null,2));
