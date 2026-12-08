const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export function notionScope(env) {
  let scope;
  try { scope=JSON.parse(env.NOTION_SCOPE_JSON); } catch { return; }
  const {queue,goals,milestones,periods,proposals,calendar,readerDatabases,anchors}=scope??{};
  const ids=[queue,goals,milestones,periods,proposals,calendar];
  const anchorIds=['fajr','dhuhr','asr','maghrib','morning','work'].map(k=>anchors?.[k]);
  if(anchorIds.some(x=>typeof x!=='string'||!uuid.test(x))||new Set(anchorIds).size!==6)return;
  if(!ids.every(x=>typeof x==='string'&&uuid.test(x))||new Set(ids).size!==6||
    !Array.isArray(readerDatabases)||readerDatabases.length!==5||
    !readerDatabases.every(x=>typeof x==='string'&&uuid.test(x))||
    new Set([...ids,...readerDatabases]).size!==11) return;
  return {queue,goals,milestones,periods,proposals,calendar,readerDatabases,anchors};
}
