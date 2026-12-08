import test from 'node:test';
import assert from 'node:assert/strict';
import {notionScope} from './scope.mjs';
const id=n=>'33333333-2222-4444-8333-'+String(n).padStart(12,'0');
const valid={queue:id(1),goals:id(2),milestones:id(3),periods:id(4),proposals:id(5),calendar:id(6),
  readerDatabases:[7,8,9,10,11].map(id),anchors:Object.fromEntries(
    ['fajr','dhuhr','asr','maghrib','morning','work'].map((n,i)=>[n,id(18+i)]))};
const resolve=x=>notionScope({NOTION_SCOPE_JSON:JSON.stringify(x)});
test('worker accepts matching identities for six scoped Notion data sources and five reader databases',()=>{
  assert.deepEqual(resolve(valid),valid);
});
test('worker rejects a calendar set to the proposals database or incomplete reader ACL',()=>{
  assert.equal(resolve({...valid,calendar:valid.proposals}),undefined);
  assert.equal(resolve({...valid,readerDatabases:valid.readerDatabases.slice(1)}),undefined);
  assert.equal(resolve({...valid,anchors:{...valid.anchors,morning:valid.anchors.work}}),undefined);
});
