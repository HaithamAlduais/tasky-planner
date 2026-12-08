import {test} from 'node:test';import assert from 'node:assert/strict';
import {reader,proposalStore} from './notion.mjs';
const token='synthetic-not-a-key';
const gid=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
const ids={queue:gid(11),goals:gid(12),milestones:gid(13),periods:gid(14),proposals:gid(15)};
const success=value=>new Response(JSON.stringify(value),{status:200});
const makeRow=(source,n=1,properties={})=>({object:'page',id:gid(n),url:'https://app.notion.com/p/abc',parent:{data_source_id:source},properties});
const page=(results,has_more=false,next_cursor=null)=>({object:'list',results,has_more,next_cursor});
test('read-only transport accepts only the four allowed sources and follows cursors',async()=>{
 const calls=[];
 const client=reader(token,ids,async(url,opt)=>{
  calls.push({url,b:JSON.parse(opt.body),version:opt.headers['Notion-Version']});
  return calls.length===1?success(page([makeRow(ids.queue)],true,'next')):success(page([makeRow(ids.queue,2)]));
 });
 await assert.rejects(()=>client.get(ids.proposals),/not allowed/);
 assert.equal((await client.get(ids.queue)).length,2);
 assert.equal(calls[1].b.start_cursor,'next');
 assert.equal(calls[1].version,'2026-03-11');
});
test('foreign rows in query or repeated cursors cannot produce actionable input',async()=>{
 const wrong=reader(token,ids,async()=>success(page([makeRow(ids.goals)])));
 await assert.rejects(()=>wrong.get(ids.queue),/unexpected/);
 const loop=reader(token,ids,async()=>success(page([],true,'next')));
 await assert.rejects(()=>loop.get(ids.queue),/incomplete/);
});
test('a proposal writer refuses any existing page outside the dedicated destination',async()=>{
 const calls=[];
 const writer=proposalStore(token,ids,async(url,o)=>{calls.push(o.method);return success(makeRow(ids.queue));});
 await assert.rejects(()=>writer.retire({id:gid(1),key:'tasky-free:v1:x'}),/outside scope/);
 assert.deepEqual(calls,['GET']);
});
test('inserting a proposal cannot write a task or a non-Notion link',async()=>{
 let body;
 const writer=proposalStore(token,ids,async(url,o)=>{
  assert.equal(url,'https://api.notion.com/v1/pages');assert.equal(o.method,'POST');
  body=JSON.parse(o.body);
  return success(makeRow(ids.proposals,4,body.properties));
 });
 const row={key:'tasky-free:v1:x',title:'Synthetic proposal',link:'https://app.notion.com/p/abc',
  start:Date.parse('2026-12-09T10:15:00Z'),end:Date.parse('2026-12-09T10:25:00Z')};
 await assert.rejects(()=>writer.insert({...row,link:'https://example.com/private'}),/invalid/);
 assert.equal(await writer.insert(row),gid(4));
 assert.equal(body.parent.data_source_id,ids.proposals);
 assert.equal(body.properties['حالة المقترح'].select.name,'مقترح');
});
