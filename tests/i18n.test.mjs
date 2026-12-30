import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const D=JSON.parse(readFileSync(new URL('../src/i18n.json',import.meta.url)));
test('every sentence has Italian and French, with the same placeholders',()=>{for(const[k,v]of Object.entries(D)){assert.equal(v.length,2,k);const p=x=>(x.match(/\{\d\}/g)||[]).sort().join();for(const x of v){assert.ok(x.trim(),k);assert.equal(p(x),p(k),k)}}});
test('every source is translated and has a link or is marked to be confirmed',()=>{for(const s of JSON.parse(readFileSync(new URL('../sources.json',import.meta.url)))){assert.ok(D[s.t],s.t);assert.ok(s.url||s.k==='D',s.t);if(s.url)assert.match(s.url,/^https:\/\//)}});
test('every literal sentence in the code is in i18n.json',()=>{const lost=[];const q=s=>s.replace(/\\'/g,"'").replace(/\\"/g,'"');
 for(const[f,re]of[['ui.js',/_\('((?:[^'\\]|\\.)+)'/g],['engine.js',/why\.push\('((?:[^'\\]|\\.)+)'\)/g],['engine.js',/\bw\.push\('((?:[^'\\]|\\.)+)'\)/g]]){const s=readFileSync(new URL('../src/'+f,import.meta.url),'utf8');for(const m of s.matchAll(re))if(!D[q(m[1])])lost.push(q(m[1]))}
 assert.deepEqual(lost,[])});

test('the code is in English: no translated sentence is left in it',()=>{const src=['ui.js','engine.js','page.html'].map(f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8')).join('\n').replace(/\\'/g,"'");
 const same=new Set(Object.keys(D));const left=Object.values(D).flat().filter(v=>v.length>12&&!same.has(v)&&["'"+v+"'",'>'+v+'<','"'+v+'"'].some(x=>src.includes(x)));assert.deepEqual(left,[])});

test('plain language: legal words with a plain equivalent are not used',()=>{const no=/infring|ascendant|descendants exclude|collation|disposable|prodigality|testator|premort|\blesa\b|legittimar|successibil|prédécéd|réservataire|podcast|grano\b/i;
 assert.deepEqual(Object.entries(D).flatMap(([k,v])=>[k,...v]).filter(x=>no.test(x)),[])});
