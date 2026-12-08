import test from 'node:test';
import assert from 'node:assert/strict';
import {availabilityFromNotion} from './availability.mjs';
import {planWithVerifiedInputs} from './input.mjs';
const date='2026-12-09', now=date+'T08:00:00+03:00';
const anchors={fajr:'f',dhuhr:'d',asr:'a',maghrib:'m',morning:'morning',work:'work'};
const row=(id,s,e,kind='وقت محمي',periodId,status='معتمد')=>({id,kind,status,start:date+'T'+s+'+03:00',end:e?date+'T'+e+'+03:00':undefined,periodIds:periodId?[periodId]:[]});
const rows=[
  row('one','05:05','06:50','وقت محمي','f'),row('two','11:46','12:20','وقت محمي','d'),
  row('three','14:46','15:18','وقت محمي','a'),row('four','17:06','17:43','وقت محمي','m'),
  row('done','07:00','07:58','عادة','morning','منتهي'),row('busy','09:00','10:30','التزام'),
];
const obs=(calendarRows,more)=>availabilityFromNotion({calendarRows,anchors,now,...more});
test('verified morning completion opens only the rest of today until Maghrib',()=>{
  const r=obs(rows);
  assert.deepEqual(r.days.map(d=>d.date),[date]);
  assert.deepEqual(r.days[0].windows,[{periodId:'work',start:480,end:1026}]);
  assert.ok(r.days[0].busy.some(x=>x.start===540&&x.end===630));
});
test('pending, open, future, wrong, or duplicated routine never opens work',()=>{
  const without=rows.filter(x=>x.id!=='done');
  assert.equal(obs(without),undefined);
  for(const props of [{status:'مقترح'},{status:'معتمد'},{periodIds:['work']},{end:undefined},{end:date+'T08:20:00+03:00'}]){
    assert.equal(obs([...without,{...rows.find(x=>x.id==='done'),...props}]),undefined);
  }
  assert.equal(obs([...rows,row('second','07:01','07:59','عادة','morning','منتهي')]),undefined);
});
test('Thursday remains protected even after verified completion',()=>{
  const th=now.replace(date,'2026-12-10');
  const entries=rows.map(r=>({...r,start:r.start.replace(date,'2026-12-10'),end:r.end?.replace(date,'2026-12-10')}));
  assert.equal(obs(entries,{now:th,checkedAt:th}),undefined);
});
test('missing or proposed prayer and incomplete commitments cannot become free time',()=>{
  assert.equal(obs(rows.filter(x=>x.id!=='three')),undefined);
  assert.equal(obs(rows.map(x=>x.id==='two'?{...x,status:'مقترح'}:x)),undefined);
  assert.equal(obs([...rows,{id:'unplaced',kind:'التزام',status:'معتمد'}]),undefined);
});
test('point and all-day commitments stay blocked even after the morning is finished',()=>{
  const r=obs([...rows,row('point','12:50',null,'التزام'),{id:'all',kind:'التزام',start:date}]);
  assert.ok(r.days[0].busy.some(x=>x.start===770&&x.end===1440));
  assert.ok(r.days[0].busy.some(x=>x.start===0&&x.end===1440));
});
test('ignores previous plan proposals, holds stale query or duplicate record',()=>{
  const r=obs([...rows,row('prop','12:20','12:40','مهمة',null,'مقترح'),{id:'sample',status:'معاينة تجريبية'}]);
  assert.ok(!r.days[0].busy.some(x=>x.start===740&&x.end===760));
  assert.equal(obs([...rows,rows[0]]),undefined);
  assert.equal(obs(rows,{checkedAt:date+'T07:49:59+03:00'}),undefined);
});
test('real Tasky engine replans around a new Notion appointment after morning completion',()=>{
  const snapshot={periods:[{id:'work',kind:'مرنة',allowed:['العمل'],days:['الأربعاء']}],
    tasks:[{id:'T',title:'Task',category:'العمل',status:'في الطابور',minutes:30,priority:1,
      goals:['G'],milestones:[],depends:[],link:'https://app.notion.com/demo'}],
    goals:[{id:'G',title:'Goal',status:'نشط'}],milestones:[]};
  const plan=r=>planWithVerifiedInputs(snapshot,obs(r),[],now);
  const base=plan(rows),delayed=plan([...rows,row('new','08:00','09:00','التزام')]);
  assert.equal(base.ok,true);assert.equal(delayed.ok,true);
  assert.equal(base.create.length,1);assert.equal(delayed.create.length,1);
  assert.ok(delayed.create[0].start>=Date.parse(date+'T10:30+03:00'));
  assert.ok(delayed.create[0].start>base.create[0].start);
});
