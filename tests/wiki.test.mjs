import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,readdirSync} from 'node:fs';
import {NAME,pages} from '../tools/make-wiki.mjs';
const dir=new URL('../wiki/',import.meta.url),read=f=>readFileSync(new URL(f,dir),'utf8'),files=readdirSync(dir),made=pages();
const D=JSON.parse(readFileSync(new URL('../src/i18n.json',import.meta.url)));
test('the wiki shows the rules the app uses now (if not: node tools/make-wiki.mjs)',()=>{for(const f in made)assert.equal(files.includes(f)?read(f):'',made[f],f)});
test('every page made by the tool is still made by it',()=>{for(const f of files)if(read(f).startsWith('<!-- Made by'))assert.ok(made[f],f)});
test('links between pages lead somewhere, and every page is in the sidebar',()=>{const names=new Set(files.map(f=>f.replace('.md','')));const side=read('_Sidebar.md');
 for(const f of files){const t=read(f);for(const m of t.matchAll(/\[\[(?:[^\]|]*?\\?\|)?([^\]|]+)\]\]/g))assert.ok(names.has(m[1]),f+' -> '+m[1]);for(const m of t.matchAll(/\]\((?!https?:)([^)]+)\)/g))assert.ok(names.has(m[1]),f+' -> '+m[1])}
 for(const n of names)if(!n.startsWith('_'))assert.ok(side.includes('|'+n+']]')||side.includes('[['+n+']]'),n)});
test('the guides name buttons and titles as the app shows them',()=>{for(const[f,i]of[['How-to-use-the-app.md',-1],['Send-feedback.md',-1],['Come-usare-l-app.md',0],['Utiliser-l-application.md',1],['App-benutzen.md',2],['Usar-la-aplicacion.md',3],['Usar-a-aplicacao.md',4]]){const ok=new Set(i<0?Object.keys(D):Object.values(D).map(v=>v[i]));
 // names of other programs' buttons (“Add to Home Screen”) are not entries of their own: they stand inside a sentence of the app
 for(const x of[...ok])for(const m of x.matchAll(/“([^”]+)”/g))ok.add(m[1]);
 for(const m of read(f).replace(/„[^“]+“/g,'').replace(/\s+/g,' ').matchAll(/“([^”]+)”/g))assert.ok(ok.has(m[1]),f+': '+m[1])}});
test('the README and the first page of the wiki name every country',()=>{const readme=readFileSync(new URL('../README.md',import.meta.url),'utf8').replace(/\s+/g,' '),home=read('Home.md').replace(/\s+/g,' ');for(const n of Object.values(NAME))for(const t of[readme,home])assert.ok(t.includes(n),n)});
