// Vercel Serverless Function: 代理聊天请求到火山方舟
// 路由: POST /api/chat/completions?api_key=xxx
// 本地 `npm run dev` 时由 vite.config.js 的 proxy 处理；线上由本函数处理

const UPSTREAM = 'https://ark.cn-beijing.volces.com/api/coding/v3/chat/completions';

function fail(res, status, message) {
  res.status(status).json({ error: { message } });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return fail(res, 405, 'Method Not Allowed');
  }

  let apiKey = '';
  try {
    const url = new URL(req.url, 'http://localhost');
    apiKey = url.searchParams.get('api_key') || '';
  } catch (e) { /* ignore */ }
  const auth = req.headers.authorization || '';
  if (!apiKey && auth.startsWith('Bearer ')) apiKey = auth.slice(7).trim();
  if (!apiKey) return fail(res, 401, '缺少 API Key，请在页面设置中配置');

  // 取原始请求体（Vercel 默认会解析 JSON；流式请求需要原样透传）
  let body = '';
  if (typeof req.body === 'string') {
    body = req.body;
  } else if (req.body && typeof req.body === 'object') {
    body = JSON.stringify(req.body);
  } else {
    body = await readRawBody(req);
  }

  let upstream;
  try {
    upstream = await fetch(UPSTREAM, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + apiKey,
      },
      body,
    });
  } catch (e) {
    return fail(res, 502, '上游请求失败: ' + (e.message || String(e)));
  }

  if (!upstream.ok) {
    const text = await upstream.text();
    res.status(upstream.status);
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json; charset=utf-8');
    return res.send(text || JSON.stringify({ error: { message: upstream.statusText } }));
  }

  // 透传 SSE 流
  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  if (typeof res.flushHeaders === 'function') res.flushHeaders();

  const reader = upstream.body.getReader();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(Buffer.from(value));
    }
  } catch (e) {
    // 客户端断开或上游中断，结束响应即可
  } finally {
    res.end();
  }
}

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => { data += chunk; });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}
