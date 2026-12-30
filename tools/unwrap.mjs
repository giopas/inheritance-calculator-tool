#!/usr/bin/env node
// Every paragraph and list item of the documents on one line, so that the text fills the window wherever it is read. GitHub's
// release page and its issues keep each line break of the source; the tests fail if one comes back.
//     node tools/unwrap.mjs          # rewrites the documents
import fs from 'node:fs';import path from 'node:path';import{fileURLToPath}from'node:url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
export const documents=()=>[...fs.readdirSync(root).filter(f=>f.endsWith('.md')),...fs.readdirSync(path.join(root,'wiki')).filter(f=>f.endsWith('.md')).map(f=>'wiki/'+f),...fs.readdirSync(path.join(root,'.github/ISSUE_TEMPLATE')).filter(f=>f.endsWith('.md')).map(f=>'.github/ISSUE_TEMPLATE/'+f)].map(f=>path.join(root,f));
export function unwrap(text){const out=[];const top=(text.match(/^---\n[\s\S]*?\n---\n/)||[''])[0];text=text.slice(top.length);let code=false,open=false,quote=false;
 for(const line of text.split('\n')){
  if(/^\s*(```|~~~)/.test(line)){code=!code;open=false;out.push(line);continue}
  const q=/^>/.test(line),x=q?line.replace(/^> ?/,''):line,own=!x.trim()||/^\s*([-*+] |\d+[.)] |#{1,6} |\||<|\[[^\]]+\]: |---+\s*$|\[!)/.test(x);
  if(!code&&open&&!own&&q===quote&&!/(  |\\|<br>)$/.test(out.at(-1)))out[out.length-1]+=' '+x.trim();
  else out.push(line);
  // a table row, a heading, a rule or a line of HTML is never continued by the next line
  open=!code&&!!x.trim()&&(!own||/^\s*([-*+] |\d+[.)] )/.test(x)||open&&!own);quote=q}
 return top+out.join('\n')}
if(process.argv[1]===fileURLToPath(import.meta.url))for(const f of documents()){const a=fs.readFileSync(f,'utf8'),b=unwrap(a);if(a!==b){fs.writeFileSync(f,b);console.log(path.relative(root,f))}}
