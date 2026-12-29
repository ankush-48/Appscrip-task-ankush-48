import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
if (existsSync('.env')) process.loadEnvFile('.env');
const demo = process.argv.includes('--demo');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const env = {...process.env,API_URL:process.env.API_URL || 'http://localhost:4000', ...(demo ? {CATALOG_MODE:'sample'} : {})};
const children = ['backend','frontend'].map(workspace=>spawn(npm,['run','dev','-w',workspace],{stdio:'inherit',env,shell:process.platform==='win32'}));
let stopping = false;
function stop(code=0) {
  if(stopping) return;
  stopping=true;
  for(const child of children) child.kill();
  process.exitCode=code;
}
for(const child of children) child.on('exit',code=>stop(code || 0));
process.on('SIGINT',()=>stop()); process.on('SIGTERM',()=>stop());
