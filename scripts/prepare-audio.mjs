import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
const raw=await fs.readFile('examples27-data.js','utf8');
const entries=JSON.parse(raw.slice(raw.indexOf('=')+1).replace(/;\s*$/,''));
await fs.mkdir('audio',{recursive:true});
let cursor=0,done=0,failed=[];
async function convert(item){
 const output=path.join('audio',item.id+'.mp3');
 try{if((await fs.stat(output)).size>1000){done++;return}}catch{}
 for(let attempt=1;attempt<=3;attempt++){
  const args=['-nostdin','-hide_banner','-loglevel','error','-user_agent','Mozilla/5.0','-i',item.url,'-map','0:a:0','-vn','-ac','1','-ar','24000','-c:a','libmp3lame','-b:a','48k','-map_metadata','-1','-y',output];
  let error='';
  const code=await new Promise(resolve=>{
   const child=spawn('ffmpeg',args,{stdio:['ignore','ignore','pipe']});
   child.stderr.on('data',b=>error+=b.toString().slice(-1500));
   child.on('error',e=>{error+=String(e);resolve(-1)});
   child.on('close',resolve);
  });
  if(code===0&&(await fs.stat(output)).size>1000){done++;if(done%20===0)console.log('Converted',done,'/',entries.length);return}
  await fs.rm(output,{force:true});
  console.warn('Retry',item.id,attempt,error.slice(-240));
 }
 failed.push(item.id);
}
await Promise.all(Array.from({length:5},async()=>{while(cursor<entries.length){const item=entries[cursor++];await convert(item)}}));
console.log('Completed',done,'of',entries.length,'failed',failed.join(','));
if(failed.length)process.exitCode=1;
