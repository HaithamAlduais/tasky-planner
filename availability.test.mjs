import test from 'node:test';
import assert from 'node:assert/strict';
import {availabilityFromNotion} from './availability.mjs';
import {planWithVerifiedInputs} from './input.mjs';
const date='2026-12-09', now=date+'T08:00:00+03:00', anchors={fajr:'f',dhuhr:'d',asr:'a',maghrib:'m'};
const row=(id,s,e,kind='وقت محمي',periodId,status='معتمد')=>({id,kind,status,start:date+'T'+s+'+03:00',end:e?date+'T'+e+'+03:00':undefined,periodIds:periodId?[periodId]:[]});
const rows=[
  row('one','05:05','06:50','وقت محمي','f'),row('two','11:46','12:20','وقت محمي','d'),
  row('three','14:46','15:18','وقت محمي','a'),row('four','17:06','17:43','وقت محمي','m'),
  row('slot','06:30','18:30','نافذة عمل','work'),row('busy','09:00','10:30','التزام'),
];
const obs=(changes,more)=>availabilityFromNotion({calendarRows:changes,anchors,now,...more});
test('a Notion window is clamped to prayer anchors and same-day meetings form busy ranges; Thursday never opens',()=>{
  const r=obs(rows);
  assert.deepEqual(r.days.map(d=>d.date),[date,'2026-12-10']);
  assert.deepEqual(r.days[0].windows,[{periodId:'work',start:410,end:1026}]);
  assert.ok(r.days[0].busy.some(x=>x.start===540&&x.end===630));
  assert.deepEqual(r.days[1].windows,[]);
});
test('missing or proposed prayer or work hours do not turn into free time',()=>{
  assert.equal(obs(rows.filter(x=>x.id!=='three')),undefined);
  for(const id of ['slot','two']) assert.equal(obs(rows.map(x=>x.id===id?{...x,status:'مقترح'}:x)),undefined);
});
test('only time can replace a booking, not an untimed row; cross-midnight window rejected',()=>{
  assert.equal(obs([...rows,{id:'unplaced',kind:'التزام',status:'معتمد'}]),undefined);
  assert.equal(obs(rows.map(x=>x.id==='slot'?{...x,end:'2026-12-10T08:00+03:00'}:x)),undefined);
});
test('unfinished timed commitment and all-day commitment remain blocked',()=>{
  const r=obs([...rows,row('missingEnd','12:50',null,'التزام'),{id:'all',kind:'التزام',start:date}]);
  assert.ok(r.days[0].busy.some(x=>x.start===770&&x.end===1440));
  assert.ok(r.days[0].busy.some(x=>x.start===0&&x.end===1440));
});
test('ignores previous proposals and test rows, holds on stale query and duplicate records',()=>{
  const r=obs([...rows,row('prop','12:20','12:40','مهمة',null,'مقترح'),{id:'sample',status:'معاينة تجريبية'}]);
  assert.ok(!r.days[0].busy.some(x=>x.start===740&&x.end===760));
  assert.equal(obs([...rows,rows[0]]),undefined);
  assert.equal(obs(rows,{checkedAt:date+'T07:49:59+03:00'}),undefined);
});
test('uses genuine Tasky planner and reprioritizes around a new Notion booking',()=>{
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
