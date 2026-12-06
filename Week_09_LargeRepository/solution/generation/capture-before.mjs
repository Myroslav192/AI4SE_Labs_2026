import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const root = path.resolve('data/dragon-rider');
const out = path.resolve('solution/generation');
const sha = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
function inventory(base) {
  const directories = [], files = [];
  function walk(dir) {
    directories.push(path.relative(base, dir) || '.');
    for (const e of fs.readdirSync(dir, {withFileTypes: true}).sort((a,b)=>a.name.localeCompare(b.name))) {
      const p = path.join(dir,e.name);
      if(e.isDirectory()) walk(p);
      else {
        if(!e.isFile()) throw new Error(`Unsupported nonregular entry: ${p}`);
        files.push({path:path.relative(base,p), bytes:fs.statSync(p).size, sha256:sha(p)});
      }
    }
  }
  walk(base); return {directories,files};
}
const repository = inventory(root);
if(repository.files.some(f=>/^agents\.md$/i.test(path.basename(f.path)))) throw new Error('Preexisting agent instructions require review.');
const evidence = inventory(path.resolve('solution'));
evidence.files = evidence.files.filter(f=>!f.path.startsWith('generation/'));
evidence.directories = evidence.directories.filter(d=>d!=='generation'&&!d.startsWith('generation/'));
const config = path.join(process.env.HOME,'.codex/config.toml');
const record={schema_version:'1.0', captured_at_utc:new Date().toISOString(), repository_root:root, hash_algorithm:'SHA-256', repository, protected_solution:evidence, global_config:fs.existsSync(config)?{path:config,sha256:sha(config)}:null, scope:'All original repository files, including source, configuration, tests and resources. All preexisting solution files are protected; file contents are hashed without exposing experimental answers to the generation session.'};
fs.writeFileSync(path.join(out,'inventory-before.json'),JSON.stringify(record,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({directories:repository.directories.length,original_files:repository.files.length,protected_solution_files:evidence.files.length},null,2));
