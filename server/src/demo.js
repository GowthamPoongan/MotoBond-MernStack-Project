import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { MongoMemoryReplSet } from 'mongodb-memory-server-core';

const directory=fileURLToPath(new URL('../../.motobond-demo/',import.meta.url));
await mkdir(directory,{recursive:true});
const replica=await MongoMemoryReplSet.create({
  binary:{version:'8.0.12'},replSet:{count:1,name:'motobondDemo',storageEngine:'wiredTiger'},
  instanceOpts:[{port:27180,dbPath:directory,ip:'127.0.0.1'}]
});
const env={...process.env,NODE_ENV:'development',ENABLE_DEMO_PORTALS:'true',HOST:'127.0.0.1',MONGODB_URI:replica.getUri('motobond_demo'),
  JWT_SECRET:process.env.JWT_SECRET||randomBytes(48).toString('hex'),PUBLIC_SITE_URL:process.env.PUBLIC_SITE_URL||'http://127.0.0.1:4000'};
let child;
function run(file) {
  child=spawn(process.execPath,[fileURLToPath(new URL(file,import.meta.url))],{env,stdio:'inherit',windowsHide:true});
  return once(child,'exit');
}
for(const signal of ['SIGINT','SIGTERM']) process.once(signal,()=>child?.kill());
try {
  const [code]=await run('./seed-demo.js');
  if(code!==0) throw Error('Demo seeding failed.');
  const [status]=await run('./server.js');
  process.exitCode=status||0;
} finally {await replica.stop({doCleanup:false});}
