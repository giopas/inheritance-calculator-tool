// The documents fill the window: no paragraph is cut into short lines (tools/unwrap.mjs puts them back together)
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import{documents,unwrap}from '../tools/unwrap.mjs';
test('documents: every paragraph is on one line',()=>{for(const f of documents()){const t=fs.readFileSync(f,'utf8');assert.equal(unwrap(t)===t,true,f+': run node tools/unwrap.mjs')}});
test('documents: tables, code, lists and quotes keep their lines',()=>{const t='---\na: 1\nb: 2\n---\n# T\ntext\n\n| a |\n| - |\n\n```\nx\ny\n```\n- one\n- two\n\n> q\n';assert.equal(unwrap(t),t);
 assert.equal(unwrap('a\nb\n\n- c\n  d\n  - e\n    f\n\n> g\n> h\n'),'a b\n\n- c d\n  - e f\n\n> g h\n')});
