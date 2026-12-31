import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

export function anatomyDigest(root){
  const hash=createHash('sha256');
  for(const file of ['master/portrait.webp','landmarks.json','foundation/anatomy.json','foundation/anatomy.png']){
    hash.update(file).update(createHash('sha256').update(readFileSync(root+file)).digest());
  }
  return hash.digest('hex');
}
export function requireAnatomy(root,decision){
  const digest=anatomyDigest(root);
  if(decision?.approved!==true||decision.digest!==digest||!decision.evidence?.trim())
    throw Error('Stage C requires explicit anatomy approval for '+digest);
  return digest;
}
