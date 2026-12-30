import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const env=fileURLToPath(new URL('../../.env',import.meta.url));
if(existsSync(env)) process.loadEnvFile(env);
const cli=fileURLToPath(new URL('../../node_modules/prisma/build/index.js',import.meta.url));
const cwd=fileURLToPath(new URL('../',import.meta.url));
const child=spawn(process.execPath,[cli,'migrate','deploy','--schema','prisma/schema.prisma'],{cwd,stdio:'inherit',env:process.env});
child.on('error',error=>{console.error(error.message);process.exitCode=1;});
child.on('exit',code=>{process.exitCode=code ?? 1;});
