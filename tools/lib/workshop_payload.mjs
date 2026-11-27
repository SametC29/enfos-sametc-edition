// One read-only production payload policy for preparation and verification.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
export const PAYLOAD_POLICY_VERSION='workshop-payload-2026-11-27-1';
export const payloadHash=data=>createHash('sha256').update(data).digest('hex');
export const workshopText=value=>value.replaceAll('\\','/').replaceAll('"',"'");
export const quoteWorkshopValue=value=>'"'+workshopText(value)+'"';
export function readReleaseConfig(root){
 const data=fs.readFileSync(path.join(root,'workshop/release.json'));
 const config=JSON.parse(data);
 if(config.appid!=='570'||typeof config.publishedfileid!=='string'||!/^[1-9][0-9]+$/.test(config.publishedfileid)||config.publishedfileid==='3591082091')throw Error('Invalid project Workshop identity');
 if(!['0','1','2','3'].includes(config.visibility)||typeof config.title!=='string'||!config.title.trim())throw Error('Invalid release visibility/title');
 return {config,releaseConfigSha256:payloadHash(data)};
}
export function checkWorkshopMap(root){
 const result=spawnSync(process.execPath,['tools/check_map.mjs'],{cwd:root,encoding:'utf8'});
 if(result.status!==0)throw Error(result.stderr||result.stdout||'Map integrity process did not complete');
}
export function productionAddonInfo(data){
 return Buffer.from(data.toString('utf8').replace(/("maps"\s+")[^"]*"/,'$1enfos"').replace(/\s*"enfos_test"\s*\{[^}]*\}/,''));
}
const allowed=new Set(['.lua','.txt','.vpk','.vxml_c','.vcss_c','.vjs_c','.vmat_c','.vtex_c','.vmdl_c','.vpcf_c','.vsnd_c','.vsndevts_c','.vrman_c','.vdata_c','.vmap_c']);
export function collectWorkshopPayload(root){
 const game=path.join(root,'game');const files=[],panoramaSources=[];
 function walk(dir){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
   if(entry.isSymbolicLink())throw Error('Unexpected link in game payload: '+entry.name);
   const absolute=path.join(dir,entry.name);
   if(entry.isDirectory()){walk(absolute);continue;}
   const relative=path.relative(game,absolute).replaceAll('\\','/');
   if(/^maps\/enfos_test(?:[./_]|$)/.test(relative))continue;
   if(relative!=='addoninfo.txt'&&!/^(maps|materials|particles|panorama|resource|scripts)\//.test(relative))continue;
   if(!allowed.has(path.extname(relative)))continue;
   if(!/^[a-z0-9_./-]+$/.test(relative))throw Error('Unexpected archive path: '+relative);
   let data=fs.readFileSync(absolute);
   if(relative==='addoninfo.txt')data=productionAddonInfo(data);
   files.push({path:relative,data,size:data.length,sha256:payloadHash(data)});
  }
 }
 walk(game);
 files.sort((a,b)=>a.path.localeCompare(b.path,'en'));
 if(!files.some(file=>file.path==='scripts/vscripts/addon_game_mode.lua'))throw Error('Missing entrypoint');
 function panorama(dir,sourceBase,runtimeBase,origin){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
   const absolute=path.join(dir,entry.name);
   if(entry.isSymbolicLink())throw Error("Unexpected link in Panorama sources: "+entry.name);
   if(entry.isDirectory()){panorama(absolute,sourceBase,runtimeBase,origin);continue;}
   const ext=path.extname(entry.name),suffix={'.xml':'.vxml_c','.css':'.vcss_c','.js':'.vjs_c'}[ext];
   if(!suffix)continue;
   const relative=path.relative(sourceBase,absolute);
   const compiled=path.join(runtimeBase,relative.slice(0,-ext.length)+suffix);
   const mirror=path.join(root,origin==='game'?'content':'game',path.relative(path.join(root,origin),absolute));
   if(fs.existsSync(mirror)&&fs.readFileSync(mirror,'utf8').replaceAll('\r\n','\n')!==fs.readFileSync(absolute,'utf8').replaceAll('\r\n','\n'))throw Error('Divergent Panorama source mirrors: '+relative);
   if(!fs.existsSync(compiled))throw Error('Missing compiled Panorama: '+compiled);
   if(fs.statSync(compiled).mtimeMs<fs.statSync(absolute).mtimeMs)throw Error('Stale compiled Panorama: '+compiled);
   const data=fs.readFileSync(absolute);
   panoramaSources.push({path:path.relative(root,absolute).replaceAll('\\','/'),size:data.length,sha256:payloadHash(data)});
  }
 }
 for(const origin of ['game','content'])for(const folder of ['layout','styles','scripts']){
  const sourceBase=path.join(root,origin,'panorama',folder,'custom_game');
  const runtimeBase=path.join(game,'panorama',folder,'custom_game');
  if(fs.existsSync(sourceBase))panorama(sourceBase,sourceBase,runtimeBase,origin);
 }
 panoramaSources.sort((a,b)=>a.path.localeCompare(b.path,'en'));
 return {files,panoramaSources};
}
