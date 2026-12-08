// Notion change intake. Does not read from or write to Notion.
// Runtime must supply a durable record-and-queue callback (no in-memory dedup in production).
import { createHmac, timingSafeEqual } from 'node:crypto';

const signalTypes = new Set([
  'page.created', 'page.properties_updated', 'page.content_updated', 'page.deleted',
  'page.undeleted', 'page.moved', 'data_source.content_updated', 'data_source.schema_updated',
]);
const uuid = value => typeof value === 'string' &&
  /^(?:[0-9a-f]{32}|[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/i.test(value);
const key = id => uuid(id) ? id.toLowerCase().replace(/-/g,'') : undefined;
const timeLimit = 48 * 60 * 60 * 1000;

export async function acceptNotice({ bytes, signature, config, recordAndQueue, now = Date.now() }) {
  if (!(bytes instanceof Uint8Array) || bytes.length === 0 || bytes.length > 128 * 1024) {
    return { code: 413 };
  }
  if (!key(config?.workspace) || !key(config?.subscription) || !key(config?.integration) ||
      !Array.isArray(config?.sources) || config.sources.length === 0 ||
      !config.sources.every(uuid) || typeof config.signingSecret !== 'string' ||
      !config.signingSecret || typeof recordAndQueue !== 'function') return { code: 503 };
  if (typeof signature !== 'string' || !/^sha256=[0-9a-f]{64}$/.test(signature)) return { code: 401 };
  const expected = createHmac('sha256', config.signingSecret).update(bytes).digest();
  if (!timingSafeEqual(expected, Buffer.from(signature.slice(7),'hex'))) return { code: 401 };

  let event;
  try { event = JSON.parse(Buffer.from(bytes).toString('utf8')); }
  catch { return { code: 400 }; }
  if (key(event?.workspace_id) !== key(config.workspace) ||
      key(event?.subscription_id) !== key(config.subscription) ||
      key(event?.integration_id) !== key(config.integration)) return { code: 403 };
  const uid = key(event.id);
  if (!uid) return { code: 400 };
  const when = Date.parse(event.timestamp);
  if (!Number.isFinite(when) || when > now + 5*60_000) return { code: 400 };
  if (!signalTypes.has(event.type) || when < now-timeLimit) return { code: 204, queued:false };
  const sources = new Set(config.sources.map(key));
  const parent = event.data?.parent;
  if (parent && ['database','data_source'].includes(parent.type)) {
    const source = key(parent.id ?? parent.database_id ?? parent.data_source_id);
    if (!source || !sources.has(source)) return { code: 204, queued:false };
  }
  if (['database','data_source'].includes(event.entity?.type) && !sources.has(key(event.entity.id))) {
    return { code: 204, queued:false };
  }
  try {
    // Queue a full refresh of the allowlisted inputs, not a write based on event payload.
    return { code: 204, queued: await recordAndQueue({ id: uid, expiresAt: now+timeLimit }) === true };
  } catch {
    // Retryable: do not acknowledge a notification before durable queueing.
    return { code: 503 };
  }
}
