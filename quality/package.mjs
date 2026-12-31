import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const sha=b=>createHash('sha256').update(b).digest('hex');
function inventory(dir,base=''){
 const entries=[];
 for(const name of fs.readdirSync(dir).sort()){
   const file=dir+'/'+name,stat=fs.lstatSync(file);
   assert(!stat.isSymbolicLink()&&/^[\w .-]+$/.test(name),'Unsafe entry '+name);
   if(stat.isDirectory())entries.push(...inventory(file,base+name+'/'));
   else{
     assert(stat.isFile());
     if(base||name!=='manifest.json')entries.push([base+name,sha(fs.readFileSync(file))]);
   }
 }
 return entries;
}
export function verify(dir,expected){
 assert(fs.lstatSync(dir).isDirectory());
 const data=fs.readFileSync(dir+'/manifest.json');
 assert(expected&&sha(data)===expected,'Manifest hash mismatch');
 const manifest=JSON.parse(data);
 assert.equal(manifest.schema,1);
 assert.equal(fs.readFileSync(dir+'/READY','utf8'),manifest.digest);
 assert.deepEqual(inventory(dir),manifest.files);
 return manifest;
}
export function pack(id,digest,files,root,out){
 const src='avatars/approved/'+id+'/'+digest;
 assert(fs.lstatSync(src).isDirectory());
 assert.equal(fs.readFileSync(src+'/READY','utf8'),digest);
 assert.deepEqual(inventory(src).map(([n])=>n).sort(),[...files,'READY'].sort());
 for(const n of files)assert(fs.readFileSync(src+'/'+n).equals(fs.readFileSync(root+n)),'Stale '+n);
 fs.mkdirSync(out,{recursive:true});
 const name=id+'-'+digest,dir=out+'/'+name;
 fs.mkdirSync(dir);
 for(const file of [...files,'READY'])if(file!=='approval.json')fs.cpSync(src+'/'+file,dir+'/'+file);
 const data=JSON.stringify({schema:1,id,digest,files:inventory(dir)},null,2);
 fs.writeFileSync(dir+'/manifest.json',data);
 verify(dir,sha(data));
 execFileSync('tar',['-czf',dir+'.tgz','-C',out,name]);
 fs.writeFileSync(dir+'.sha256',sha(fs.readFileSync(dir+'.tgz'))+'  '+name+'.tgz\n');
 console.log('Manifest SHA256',sha(data));
}
