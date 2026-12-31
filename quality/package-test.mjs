import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {pack,verify} from './package.mjs';
const tmp=fs.mkdtempSync('/tmp/avatar-bundle-');
process.chdir(tmp);
const hashes=[];
for(const key of ['a','b']){
 const digest=key.repeat(64),src='avatars/approved/test/'+digest,dir='packages/test-'+digest;
 fs.mkdirSync(src+'/layers',{recursive:true});
 fs.writeFileSync(src+'/READY',digest);
 fs.writeFileSync(src+'/layers/test.png',key);
 fs.writeFileSync(src+'/approval.json','private');
 const files=['layers/test.png','approval.json'];
 pack('test',digest,files,src+'/','packages');
 assert(!fs.existsSync(dir+'/approval.json'));
 const hash=createHash('sha256').update(fs.readFileSync(dir+'/manifest.json')).digest('hex');
 hashes.push([dir,hash]);
 assert.throws(()=>pack('test',digest,files,src+'/','packages'));
}
for(const pair of hashes.reverse())verify(...pair);
fs.appendFileSync(hashes[0][0]+'/layers/test.png','tampered');
assert.throws(()=>verify(...hashes[0]));
console.log('Checked version retention, rollback verification and tamper detection');
