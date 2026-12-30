// Joins the sources into one HTML file with no external dependency: node build.mjs
import {readFileSync as f,writeFileSync as w,mkdirSync} from 'node:fs';
const p=JSON.parse(f('package.json')),r=x=>f('src/'+x,'utf8'),b=x=>f('src/fonts/'+x).toString('base64'),j=x=>JSON.stringify(JSON.parse(f(x))).replace(/</g,'\\u003c');
const data=`const VERSION=${JSON.stringify(p.version)},CHECKED=${JSON.stringify(p.config.checked)},REPO=${JSON.stringify(p.config.issues)},APP=${JSON.stringify(p.config.app)};\nconst I18N=${j('src/i18n.json')};\nconst SOURCES=${j('sources.json')};`;
const face=(n,file,wt)=>`@font-face{font-family:"${n}";font-weight:${wt};font-display:swap;src:url(data:font/woff2;base64,${b(file)}) format("woff2")}`;
const html=r('page.html').replace('/*ENGINE*/',()=>r('engine.js')).replace('/*DATA*/',()=>data).replace('/*UI*/',()=>r('ui.js')).replace('/*FONTS*/',()=>face('Young Serif','young-serif.woff2',400)+face('Instrument Sans','instrument-sans.woff2','400 700'));
mkdirSync('dist',{recursive:true});w('dist/index.html',html);console.log('dist/index.html',Math.round(html.length/1024)+' KB');
