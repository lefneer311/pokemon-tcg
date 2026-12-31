import fs from 'node:fs';
import {poses,choices,checkLayer,zones} from './contracts.mjs';
const read=p=>JSON.parse(fs.readFileSync(p));
export function matrix(){
 const all=new Set([...poses,...fs.readdirSync('trainers')]);
 const rows=choices.map(([category,option])=>({category,option}));
 for(const id of all){
   const base='trainers/'+id+'/';
   const exists=f=>fs.existsSync(base+f);
   const entries=exists('alternatives.json')?read(base+'alternatives.json'):{};
   const regions=exists('landmarks.json')?zones(read(base+'landmarks.json')):null;
   for(const row of rows){
     const file=entries[row.category]?.[row.option];
     row[id]=!file?'missing':!regions||!/^layers\/[a-zA-Z0-9 _-]+\.png$/.test(file)||!exists(file)||
       checkLayer(base+file,row.category,regions).length?'invalid':'registered';
   }
 }
 return rows;
}
