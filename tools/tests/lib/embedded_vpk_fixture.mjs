// Test-only reader for the packager's embedded VPK v1 subset; no native SDK claim.
import fs from 'node:fs';
export class Vpk {
 static async open(file) {
  const bytes=fs.readFileSync(file);
  if(bytes.readUInt32LE(0)!==0x55aa1234 || bytes.readUInt32LE(4)!==1)throw Error('Not embedded VPK v1');
  const end=12+bytes.readUInt32LE(8);let cursor=12;
  const str=()=>{const stop=bytes.indexOf(0,cursor);if(stop<cursor||stop>=end)throw Error('Invalid tree string');const value=bytes.toString('utf8',cursor,stop);cursor=stop+1;return value;};
  const entries=new Map();
  for(let ext;(ext=str());)for(let dir;(dir=str());)for(let base;(base=str());){
   if(cursor+18>end)throw Error('Truncated entry');
   const preload=bytes.readUInt16LE(cursor+4),archive=bytes.readUInt16LE(cursor+6),offset=bytes.readUInt32LE(cursor+8),size=bytes.readUInt32LE(cursor+12),term=bytes.readUInt16LE(cursor+16);
   if(preload!==0||archive!==0x7fff||term!==0xffff||end+offset+size>bytes.length)throw Error('Unsupported fixture entry');
   cursor+=18;const name=(dir===' '?'':dir+'/')+base+(ext===' '?'':'.'+ext);
   if(entries.has(name))throw Error('Duplicate entry');entries.set(name,bytes.subarray(end+offset,end+offset+size));
  }
  if(cursor!==end)throw Error('Unexpected tree bytes');
  return {entries,read:async name=>{if(!entries.has(name))throw Error('Missing archived file '+name);return entries.get(name);}};
 }
}
