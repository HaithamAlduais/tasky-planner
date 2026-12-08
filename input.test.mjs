import {test} from 'node:test';import assert from 'node:assert/strict';
import {makeInput,planWithVerifiedInputs} from './input.mjs';
const now='2026-12-09T08:00:00+03:00',date='2026-12-09';
const observation={from:date,busyComplete:true,days:[{date,confirmed:true,windows:[{periodId:'w',start:540,end:720}],busy:[{start:540,end:600}]}]};
const goal={id:'g',title:'Synthetic goal',status:'نشط'},period={id:'w',title:'Work',kind:'مرنة',days:['الأربعاء'],allowed:['العمل']};
const make=(id,options={})=>({id,title:id,priority:2,link:'https://app.notion.com/p/task-'+id,category:'العمل',status:'في الطابور',minutes:20,depends:[],goals:['g'],milestones:[],...options});
const snapshot={tasks:[make('a'),make('b',{depends:['a']})],periods:[period],goals:[goal],milestones:[]};
test('confirmed read maps inputs to real Tasky and respects the inherited commitment',()=>{
 const plan=planWithVerifiedInputs(snapshot,observation,[],now);
 assert.equal(plan.ok,true);
 assert.equal(plan.create.length,2);
 assert.equal(new Date(plan.create[0].start).toISOString(),'2026-12-09T07:00:00.000Z');
 assert.equal(plan.create[1].start,plan.create[0].end);
});
test('no write if coverage or allowed period changes',()=>{
 assert.throws(()=>makeInput(snapshot,{...observation,busyComplete:false},now),/unverified/);
 assert.throws(()=>makeInput({...snapshot,periods:[{...period,kind:'محمية'}]},observation,now),/not eligible/);
});
test('unknown dependency blocks publishing rather than dropping the relationship',()=>{
 const plan=planWithVerifiedInputs({...snapshot,tasks:[make('c',{depends:['missing']})]},observation,[],now);
 assert.equal(plan.ok,false);
 assert.match(plan.issues[0].why,/prerequisite/);
});
test('a real timed deadline cannot become an end-of-day deadline',()=>{
 const plan=planWithVerifiedInputs({...snapshot,tasks:[make('a',{deadline:'2026-12-09T10:01:00+03:00'})]},observation,[],now);
 assert.deepEqual(plan,{ok:false,reason:'would miss precise deadline',updates:[]});
});
