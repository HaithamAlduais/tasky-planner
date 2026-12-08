// Transport for the independent planner. Configure two separate restricted Notion connections.
const idPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const sameId = (a,b) => typeof a==='string' && typeof b==='string' &&
  a.toLowerCase().replace(/-/g,'')===b.toLowerCase().replace(/-/g,'');
const text = (p, name, type='rich_text') => (p?.[name]?.[type] ?? []).map(t=>t.plain_text ?? t.text?.content ?? '').join('');
const choice = (p,name) => p?.[name]?.select?.name;
const d = (p,name) => p?.[name]?.date?.start;
const num = (p,name) => p?.[name]?.number ?? undefined;
const rel = (p,name) => {
  // Large/incomplete lists must never be interpreted as missing dependencies.
  if(p?.[name]?.has_more) throw new Error('relation requires pagination');
  return (p?.[name]?.relation ?? []).map(r=>r.id);
};
const title = name => row => text(row.properties,name,'title');
const timed = v => typeof v==='string' && /T/.test(v) && Number.isFinite(Date.parse(v));

export function reader(token, ids, fetcher=fetch) {
  const allowedReader = new Set([ids.queue,ids.goals,ids.milestones,ids.periods]);
  if (idPattern.test(ids.calendar) && ids.calendar!==ids.proposals) allowedReader.add(ids.calendar);
  const api = apiFor(token,fetcher);
  async function get(source) {
    if (!allowedReader.has(source)) throw new Error('source not allowed');
    return await query(api,source);
  }
  return Object.freeze({
    get,
    async calendarRows(){
      if(!ids.calendar || !allowedReader.has(ids.calendar) || ids.calendar===ids.proposals) throw new Error('calendar is not configured');
      const rows=await get(ids.calendar);
      return rows.map(r=>({id:r.id,status:choice(r.properties,'الحالة'),kind:choice(r.properties,'النوع'),
        start:r.properties?.['الوقت']?.date?.start,end:r.properties?.['الوقت']?.date?.end,
        periodIds:rel(r.properties,'الكتلة')}));
    },
    async snapshot() {
      // Serial to respect per-integration rate limits. Raw records stay in memory.
      const queue=await get(ids.queue), goals=await get(ids.goals),
           milestones=await get(ids.milestones), periods=await get(ids.periods);
      return {
        tasks:queue.map(x=>({id:x.id,title:title('المهمة')(x), link:x.url,
          status:choice(x.properties,'الحالة'), category:choice(x.properties,'التصنيف'),
          deadline:d(x.properties,'موعد التسليم الملزم'),
          minutes:num(x.properties,'التقدير بالدقائق'),doneMinutes:num(x.properties,'المنجز بالدقائق'),
          minimum:num(x.properties,'دقائق الحد الأدنى'),position:num(x.properties,'الترتيب'),
          priority:num(x.properties,'الأولوية'), depends:rel(x.properties,'تسبقها'),goals:rel(x.properties,'الهدف'),
          milestones:rel(x.properties,'المرحلة')})),
        goals:goals.map(x=>({id:x.id,title:title('الهدف')(x),status:choice(x.properties,'الحالة'),
          due:d(x.properties,'موعد ملزم'),workType:choice(x.properties,'النوع')})),
        milestones:milestones.map(x=>({id:x.id,title:title('المرحلة')(x),status:choice(x.properties,'الحالة'),
          goals:rel(x.properties,'الهدف'), position:num(x.properties,'ترتيب المرحلة')})),
        periods:periods.map(x=>({id:x.id,title:title('الكتلة')(x), kind:choice(x.properties,'النوع'),
          startAnchor:text(x.properties,'بداية أو مرساة'),endAnchor:text(x.properties,'نهاية أو مرساة'),
          startOffset:num(x.properties,'إزاحة البداية بالدقائق'),endOffset:num(x.properties,'إزاحة النهاية بالدقائق'),
          days:(x.properties?.['أيام الاستخدام']?.multi_select ?? []).map(v=>v.name),
          allowed:(x.properties?.['المسموح']?.multi_select ?? []).map(v=>v.name),
          exception:text(x.properties,'شرط الاستثناء')})),
      };
    }
  });
}

function apiFor(token, fetcher) {
  if (typeof token!=='string' || token.length<12 || /[\r\n]/.test(token)) throw new Error('missing service credentials');
  return async (method, path, body) => {
    const response=await fetcher('https://api.notion.com/v1'+path,{
      method, headers:{Authorization:'Bearer '+token,'Notion-Version':'2026-03-11','Content-Type':'application/json'},
      body:body===undefined?undefined:JSON.stringify(body),redirect:'error',
    });
    // Never log response bodies, headers, or credentials. Writes are not automatically retried.
    if (!response.ok) throw new Error('Notion API unavailable ('+response.status+')');
    return await response.json();
  };
}
async function query(api, id) {
  const seen=new Set(), rows=[], cursors=new Set();
  let cursor;
  for(let count=0;count<10;count++) {
    const result=await api('POST','/data_sources/'+id+'/query',{page_size:100,...(cursor?{start_cursor:cursor}:{})});
    if (result.object!=='list' || !Array.isArray(result.results) || typeof result.has_more!=='boolean') {
      throw new Error('incomplete Notion query');
    }
    for(const row of result.results) {
      if(row.object!=='page'|| !idPattern.test(row.id) || seen.has(row.id) ||
           !sameId(row.parent?.data_source_id,id)) throw new Error('unexpected Notion query row');
      seen.add(row.id);
      if (!row.in_trash && !row.archived) rows.push(row);
    }
    if (!result.has_more) return rows;
    cursor=result.next_cursor;
    if(typeof cursor!=='string'||!cursor||cursors.has(cursor))throw new Error('incomplete Notion cursor');
    cursors.add(cursor);
  }
  throw new Error('snapshot exceeds bounded read');
}

const ownKey = value => typeof value==='string' && value.startsWith('tasky-free:v1:');
const prop = str => ({rich_text:[{type:'text',text:{content:str}}]});
const hrefOk = str => typeof str==='string' && /^https:\/\/(?:app\.notion\.com|www\.notion\.so)\/[A-Za-z0-9\d\-?=&#%/._]+$/.test(str);

export function proposalStore(token, ids, fetcher=fetch) {
  const api=apiFor(token,fetcher);
  function inspect(row) {
    const p=row.properties, window=p?.['الوقت المقترح']?.date;
    const start=window?.start,end=window?.end;
    if (!timed(start) || !timed(end) || Date.parse(end)<=Date.parse(start)) throw new Error('invalid proposal date');
    return {id:row.id,key:text(p,'مفتاح المقترح'),status:choice(p,'حالة المقترح'),title:title('المقترح')(row),
      start,end,url:p?.['رابط المهمة']?.url ?? undefined};
  }
  function attrs(row) {
    if (!ownKey(row.key) || typeof row.title!=='string' || !row.title.trim()||
        !hrefOk(row.link) || !Number.isFinite(row.start) || !Number.isFinite(row.end) || row.end<=row.start) {
      throw new Error('invalid proposed time');
    }
    return {
      'المقترح':{title:[{type:'text',text:{content:row.title.slice(0,1800)}}]},
      'الوقت المقترح':{date:{start:new Date(row.start).toISOString(),end:new Date(row.end).toISOString()}},
      'مفتاح المقترح':prop(row.key),
      'رابط المهمة':{url:row.link},
      'حالة المقترح':{select:{name:'مقترح'}},
    };
  }
  async function locked(row) {
    if (!idPattern.test(row.id) || !ownKey(row.key)) throw new Error('proposal not owned');
    const page=await api('GET','/pages/'+row.id);
    if (page.object!=='page'||page.in_trash||page.archived||!sameId(page.parent?.data_source_id,ids.proposals)) {
      throw new Error('proposal outside scope');
    }
    const cur=inspect(page);
    if (cur.key!==row.key||cur.status!=='مقترح'||Date.parse(cur.start)<=Date.now()) throw new Error('proposal no longer editable');
    return cur;
  }
  return Object.freeze({
    async active() {
      const rows=await query(api,ids.proposals);
      return rows.filter(x=>choice(x.properties,'حالة المقترح')!=='استُبدل').map(inspect);
    },
    async insert(row) {
      const saved=await api('POST','/pages',{parent:{type:'data_source_id',data_source_id:ids.proposals},properties:attrs(row)});
      if(saved.object!=='page'||!sameId(saved.parent?.data_source_id,ids.proposals)||inspect(saved).key!==row.key)throw new Error('proposal not verified');
      return saved.id;
    },
    async replace(row) {
      await locked(row);
      const saved=await api('PATCH','/pages/'+row.id,{properties:attrs(row)});
      if(saved.object!=='page'||!sameId(saved.parent?.data_source_id,ids.proposals)||inspect(saved).key!==row.key)throw new Error('proposal not verified');
    },
    async retire(row) {
      await locked(row);
      const saved=await api('PATCH','/pages/'+row.id,{properties:{'حالة المقترح':{select:{name:'استُبدل'}}}});
      if(saved.object!=='page'||!sameId(saved.parent?.data_source_id,ids.proposals)||inspect(saved).status!=='استُبدل')throw new Error('retirement not verified');
    },
  });
}
