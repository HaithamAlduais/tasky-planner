import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reconcileLive} from './runner.mjs';
const now='2026-12-09T08:00:00+03:00';
function hooks(options={}) {
 const writes=[];
 return {writes,input:{
  reader:{snapshot:async()=>({})},
  writer:{active:async()=>[],insert:async x=>writes.push(['add',x]),replace:async x=>writes.push(['edit',x]),retire:async x=>writes.push(['retire',x])},
  observe:async()=>({checkedAt:now,busyComplete:true,days:[{}]}),isCurrent:async()=>true,now,
  run:()=>({ok:true,create:[{id:1}],update:[{id:2}],retire:[{id:3}]}), ...options
 }};
}
test('live coordinator writes only after a fresh verified observation',async()=>{
 const a=hooks({observe:async()=>({checkedAt:'2026-12-09T07:45:00+03:00',busyComplete:true,days:[{}]})});
 assert.deepEqual(await reconcileLive(a.input),{state:'availability-unverified',writes:0});
 assert.deepEqual(a.writes,[]);
});
test('superseded version does not write against an older plan',async()=>{
 const a=hooks({isCurrent:async()=>false});
 assert.deepEqual(await reconcileLive(a.input),{state:'superseded',writes:0});
 assert.deepEqual(a.writes,[]);
});
test('new additions and updates verify first; only then are old proposals retired',async()=>{
 const a=hooks();
 assert.deepEqual(await reconcileLive(a.input),{state:'reconciled',writes:3});
 assert.deepEqual(a.writes.map(x=>x[0]),['add','edit','retire']);
});
