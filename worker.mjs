import { DurableObject } from 'cloudflare:workers';
import { acceptNotice } from './intake.mjs';
import { reader,proposalStore } from './notion.mjs';
import { reconcileLive } from './runner.mjs';
import { availabilityFromNotion } from './availability.mjs';
const tenant='tasky-single-tenant-v1';
const acceptTypes=['POST'];
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
function notionScope(env) {
  let scope;
  try { scope=JSON.parse(env.NOTION_SCOPE_JSON); } catch { return; }
  const {queue,goals,milestones,periods,proposals,calendar,readerDatabases,anchors}=scope??{};
  const ids=[queue,goals,milestones,periods,proposals,calendar];
  const anchorIds=['fajr','dhuhr','asr','maghrib'].map(k=>anchors?.[k]);
  if(anchorIds.some(x=>typeof x!=='string'||!uuid.test(x))||new Set(anchorIds).size!==4)return;
  if(!ids.every(x=>typeof x==='string'&&uuid.test(x))||new Set(ids).size!==5||
    !Array.isArray(readerDatabases)||readerDatabases.length!==5||
    !readerDatabases.every(x=>typeof x==='string'&&uuid.test(x))||
    new Set([...ids,...readerDatabases]).size!==11) return;
  return {queue,goals,milestones,periods,proposals,calendar,readerDatabases,anchors};
}
const maxBody=128*1024;
const generic=(status)=>new Response(null,{status,headers:{'Cache-Control':'no-store'}});
async function limitedBytes(request) {
  if(Number(request.headers.get('content-length'))>maxBody||!request.body) return;
  const handle=request.body.getReader(), parts=[];
  let length=0;
  for(;;) {
    const {done,value}=await handle.read();
    if(done)break;
    if((length+=value.length)>maxBody){await handle.cancel();return;}
    parts.push(value);
  }
  const out=new Uint8Array(length);
  let o=0;
  for(const buf of parts){out.set(buf,o);o+=buf.length;}
  return out;
}
export default {
  fetch(request,env) {
    const url=new URL(request.url);
    const stub=env.TASKY?.getByName(tenant);
    if(url.pathname==='/health'&&request.method==='GET') return new Response('Tasky worker online',{headers:{'Cache-Control':'no-store'}});
    if(!stub||url.pathname!=='/notion/events'||!acceptTypes.includes(request.method)) return generic(404);
    return stub.fetch(request);
  },
  async scheduled(_controller,env) {
    // Cron does only routing. The Durable Object owns scheduler state and does the calculations.
    if(env.TASKY)await env.TASKY.getByName(tenant).fetch('https://tasky.internal/timer',{method:'POST'});
  }
};
export class TaskyState extends DurableObject {
  constructor(ctx,env) {
    super(ctx,env);
    this.sql=ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS event ( id TEXT PRIMARY KEY, expires REAL NOT NULL )');
    this.sql.exec('CREATE TABLE IF NOT EXISTS generation ( one INTEGER PRIMARY KEY CHECK (one=1), requested INTEGER NOT NULL, done INTEGER NOT NULL )');
    this.sql.exec('INSERT OR IGNORE INTO generation (one,requested,done) VALUES (1,0,0)');
  }
  async arm(delay=2500) {
    const next=await this.ctx.storage.getAlarm();
    if(next===null||next>Date.now()+delay)await this.ctx.storage.setAlarm(Date.now()+delay);
  }
  async fetch(request) {
    const url=new URL(request.url);
    if(request.method!=='POST')return generic(404);
    if(url.pathname==='/timer'&&url.hostname==='tasky.internal') {
      this.sql.exec('UPDATE generation SET requested=requested+1 WHERE one=1');
      await this.arm();
      return generic(204);
    }
    if(url.pathname!=='/notion/events')return generic(404);
    const bytes=await limitedBytes(request);
    if(!bytes)return generic(413);
    const e=this.env;
    const scope=notionScope(e);
    if(!scope) return generic(503);
    const result=await acceptNotice({
      bytes,signature:request.headers.get('x-notion-signature'),
      config:{workspace:e.NOTION_WORKSPACE_ID,integration:e.NOTION_READER_ID,subscription:e.NOTION_SUBSCRIPTION_ID,
        signingSecret:e.NOTION_SIGNING_SECRET,sources:[scope.queue,scope.goals,scope.milestones,scope.periods,scope.calendar,...scope.readerDatabases]},
      recordAndQueue:async({id,expiresAt})=>{
        const added=this.ctx.storage.transactionSync(()=>{
          this.sql.exec('DELETE FROM event WHERE expires < ?',Date.now());
          if(this.sql.exec('SELECT id FROM event WHERE id = ?',id).toArray().length) return false;
          this.sql.exec('INSERT INTO event (id,expires) VALUES (?,?)',id,expiresAt);
          this.sql.exec('UPDATE generation SET requested=requested+1 WHERE one=1');
          return true;
        });
        // Even a duplicate delivery may need to re-arm an alarm if the first scheduling failed.
        await this.arm();
        return added;
      }
    });
    return generic(result.code);
  }
  sequence(){return this.sql.exec('SELECT requested,done FROM generation WHERE one=1').one();}
  async alarm() {
    if(this.running){await this.arm(5000);return;}
    this.running=true;
    const target=this.sequence().requested;
    const e=this.env;
    try{
      const scope=notionScope(e);
      if(!scope||e.LIVE_WRITES!=='1'||!e.NOTION_READER_TOKEN||!e.NOTION_PROPOSAL_TOKEN||e.CALENDAR_MODE!=='notion') return;
      if(this.sequence().done===target)return;
      const notion=reader(e.NOTION_READER_TOKEN,scope);
      // Finish the strictly scoped paginated read before stamping the observation. The runner
      // compares the observed times to the same time used for preview and never guesses free time.
      const calendarRows=await notion.calendarRows();
      const checkedAt=new Date().toISOString();
      const observation=availabilityFromNotion({calendarRows,anchors:scope.anchors,now:checkedAt});
      if(!observation)return;
      const result=await reconcileLive({
        reader:notion,writer:proposalStore(e.NOTION_PROPOSAL_TOKEN,scope),now:checkedAt,
        isCurrent:()=>this.sequence().requested===target&&Date.now()-Date.parse(checkedAt)<=600_000,
        observe:async()=>observation
      });
      // Do not store titles, calendar details, or secrets in logs. Held runs are rechecked on cron.
      if(result.state==='reconciled'&&this.sequence().requested===target)
        this.sql.exec('UPDATE generation SET done=? WHERE one=1',target);
    }catch{
      // Failure goes through the next whole snapshot; no retry of a possibly successful partial write.
      // Cloudflare also supplies scheduled reconciliation; use a delay for transient failures.
      await this.arm(90000);
    }finally{
      this.running=false;
      if(this.sequence().requested!==target) await this.arm(5000);
    }
  }
}
