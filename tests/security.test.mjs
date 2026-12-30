// The security check, run before every release. What it covers is explained in DEVELOPMENT.md, "Security check".
import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {execFileSync} from 'node:child_process';import {readFileSync,readdirSync} from 'node:fs';import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url),cwd=fileURLToPath(root),read=f=>readFileSync(new URL(f,root),'utf8');
execFileSync(process.execPath,['build.mjs'],{cwd});const web=read('dist/index.html'),page=read('build/inheritance-calculator-tool.html'),worker=read('dist/sw.js'),code=['src/ui.js','src/engine.js','src/page.html'].map(read).join('\n');
const hosts=t=>[...t.matchAll(/https?:\/\/[^\s"'`<>)\\]+/g)].map(m=>m[0]);
test('security: the page tells the browser to refuse other sites and foreign scripts',()=>{const c=page.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];assert.ok(c);
 const d=Object.fromEntries(c.split(';').map(x=>x.trim().split(' ')).map(([k,...v])=>[k,v.join(' ')]));
 for(const k of['default-src','connect-src','form-action','base-uri'])assert.equal(d[k],"'none'",k);for(const k of['img-src','font-src'])assert.equal(d[k],'data:',k);
 const own=[...page.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>`'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);assert.equal(own.length,2);assert.equal(d['script-src'],own.join(' '));
 assert.ok(page.indexOf('Content-Security-Policy')<page.indexOf('<script'));assert.match(page,/<meta name="referrer" content="no-referrer">/)});
test('security: nothing is loaded from, or sent to, another address',()=>{const body=page.replace(/<script[\s\S]*?<\/script>/g,'');
 assert.deepEqual([...body.matchAll(/<(?:script|img|iframe|link|object|embed|audio|video|source|form)\b[^>]*\b(?:src|href|action|data)\s*=[^>]*>/gi)].map(m=>m[0]),[]);
 assert.doesNotMatch(body,/@import|url\((?!data:)/i);assert.doesNotMatch(code,/\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts|\bimport\s*\(|serviceWorker|new Image\b|document\.cookie/)});
test('security: the page at the web address reads only its own files',()=>{const c=web.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1],d=Object.fromEntries(c.split(';').map(x=>x.trim().split(' ')).map(([k,...v])=>[k,v.join(' ')]));
 for(const k of['default-src','connect-src','form-action','base-uri'])assert.equal(d[k],"'none'",k);assert.equal(d['img-src'],"data: 'self'");for(const k of['manifest-src','worker-src'])assert.equal(d[k],"'self'",k);
 const own=[...web.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>`'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);assert.equal(own.length,2);assert.equal(d['script-src'],own.join(' '));
 const body=web.replace(/<script[\s\S]*?<\/script>/g,'');assert.deepEqual([...body.matchAll(/<(?:script|img|iframe|link|object|embed|audio|video|source|form)\b[^>]*\b(?:src|href|action|data)\s*=\s*"([^"]*)"/gi)].map(m=>m[1]),['manifest.webmanifest','icon-192.png','icon-180.png']);
 const pwa=read('src/pwa.js');assert.doesNotMatch(pwa,/\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts|\bimport\s*\(|new Image\b|innerHTML|https?:\/\//);assert.deepEqual([...pwa.matchAll(/register\('([^']+)'/g)].map(m=>m[1]),['sw.js'])});
test('security: the copy on the device holds only the app, checked file by file',()=>{assert.doesNotMatch(worker,/https?:\/\/|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts|\bimport\s*\(|\beval\s*\(|new Function|localStorage|indexedDB|clients\.matchAll/);
 assert.equal((worker.match(/\bfetch\s*\(/g)||[]).length,2);const files=JSON.parse(worker.match(/FILES=(\{.*?\}\}),MINE/)[1]);assert.deepEqual(Object.keys(files).sort(),['./','icon-180.png','icon-192.png','icon-512.png','manifest.webmanifest']);
 for(const[k,f]of Object.entries(files))assert.equal(f.h,createHash('sha256').update(readFileSync(new URL('dist/'+(k==='./'?'index.html':k),root))).digest('hex'),k);assert.deepEqual(readdirSync(new URL('dist',root)).sort(),['icon-180.png','icon-192.png','icon-512.png','index.html','manifest.webmanifest','sw.js'])});
test('security: text is never run as code',()=>{assert.doesNotMatch(code,/\beval\s*\(|new Function|document\.write|insertAdjacentHTML|javascript:|setTimeout\(\s*['"`]/);assert.deepEqual([...read('src/page.html').matchAll(/<[^>]+\son[a-z]+\s*=/gi)].map(m=>m[0]),[])});
test('security: every address in the app is https',()=>{assert.deepEqual(hosts(code+read('sources.json')).filter(u=>!u.startsWith('https://')&&!u.startsWith('http://www.w3.org/')),[])});
test('security: no package is installed to build or run the app',()=>{const p=JSON.parse(read('package.json'));for(const k of['dependencies','devDependencies','optionalDependencies','peerDependencies'])assert.equal(p[k],undefined,k);for(const k of['preinstall','install','postinstall','prepare'])assert.equal(p.scripts[k],undefined,k)});
test('security: the GitHub workflows use fixed versions and the least access',()=>{const dir='.github/workflows/',write=[];
 for(const f of readdirSync(new URL(dir,root))){const t=read(dir+f);
  for(const m of t.matchAll(/uses:\s*(\S+)/g))assert.ok(m[1].startsWith('./')||/^actions\/[a-z-]+@[0-9a-f]{40}$/.test(m[1]),f+': '+m[1]);
  assert.equal((t.match(/actions\/checkout@/g)||[]).length,(t.match(/persist-credentials: false/g)||[]).length,f);
  assert.match(t,/^permissions:\n  contents: read\n/m,f);assert.doesNotMatch(t,/pull_request_target|workflow_run|write-all|secrets\./,f);
  assert.doesNotMatch(t,/\$\{\{\s*github\.(?:event|head_ref|ref_name)/,f);for(const m of t.matchAll(/pip install (\S+)/g))assert.match(m[1],/==\d/,f);
  for(const m of t.matchAll(/^ +([a-z-]+): write/gm))write.push(f+' '+m[1])}
 assert.deepEqual(write.sort(),['pages.yml id-token','pages.yml pages','release.yml contents','release.yml contents','sources.yml issues','wiki.yml contents'])});
test('security: the job that opens other sites cannot write, and the one that writes opens no site',()=>{const[,read1,tell]=read('.github/workflows/sources.yml').split(/^  (?:read|tell):$/m);
 assert.doesNotMatch(read1,/: write/);assert.match(read1,/check_sources\.py/);assert.match(tell,/issues: write/);assert.doesNotMatch(tell,/checkout@|python|curl|https?:/)});
test('security: no password, key, private address or personal folder in the repository',()=>{let files;try{files=execFileSync('git',['ls-files','-co','--exclude-standard'],{cwd,encoding:'utf8',stdio:['ignore','pipe','ignore']}).split('\n').filter(Boolean)}catch{return}
 const bad=new RegExp(['gh[pousr]_[A-Za-z0-9]{20}','github_pat'+'_','sk-'+'ant-','AKIA[0-9A-Z]{16}','BEGIN [A-Z ]*PRIVATE'+' KEY','/Users'+'/[a-z]','[A-Z]:\\\\Users'+'\\\\','[\\w.+-]+@(?:gmail|icloud|hotmail|outlook|yahoo|proton|libero)\\.'].join('|'),'i');
 for(const f of files){assert.doesNotMatch(f,/\.(?:env|pem|key|p12)$|^profil[eo]-.*\.json$|\.local\./,f);if(/\.(png|woff2)$/.test(f))continue;let t;try{t=read(f)}catch{continue}const m=t.match(bad);assert.equal(m&&f+': '+m[0].slice(0,12),null)}});
