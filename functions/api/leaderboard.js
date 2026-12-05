import { leaderboardSize, validateEntry } from '../../ranking.js';

const reply = (body, status = 200) => Response.json(body, {
  status, headers: { 'Cache-Control': 'no-store' },
});

export async function onRequestGet({ env }) {
  if (!env.LINGQU_LEADERBOARD) return reply({ error: '排行榜暂不可用' }, 503);
  const { results } = await env.LINGQU_LEADERBOARD.prepare(
    'SELECT name, time FROM scores ORDER BY time, id LIMIT ?',
  ).bind(leaderboardSize).all();
  return reply({ entries: results });
}

export async function onRequestPost({ request, env }) {
  const db = env.LINGQU_LEADERBOARD;
  if (!db) return reply({ error: '排行榜暂不可用' }, 503);
  if (request.headers.get('Sec-Fetch-Site') === 'cross-site' ||
      !request.headers.get('Content-Type')?.startsWith('application/json')) {
    return reply({ error: '请求格式不正确' }, 400);
  }
  let entry;
  try {
    const reader = request.body.getReader();
    const decoder = new TextDecoder();
    let size = 0, body = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 1024) {
        await reader.cancel();
        return reply({ error: '请求太长' }, 413);
      }
      body += decoder.decode(value, { stream: true });
    }
    entry = validateEntry(JSON.parse(body + decoder.decode()));
  } catch {}
  if (!entry) return reply({ error: '请填写有效姓名，并完成十二卷计时' }, 400);

  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const window = Math.floor(Date.now() / 600000);
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${window}:${ip}`));
  const bucket = Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
  const { meta } = await db.prepare(`INSERT INTO scores (name, time, bucket)
    SELECT ?, ?, ? WHERE (SELECT COUNT(*) FROM scores WHERE bucket = ?) < 5`)
    .bind(entry.name, entry.time, bucket, bucket).run();
  if (!meta.changes) return reply({ error: '提交太频繁，请稍后再试' }, 429);
  return reply({ entry }, 201);
}
