// Vercel Serverless Function: 代理聊天请求到火山方舟
// 路由: POST /api/chat/completions?api_key=xxx
// 说明: 本地 dev 时由 vite.config.js 的 proxy 处理；线上由本函数处理

const UPSTREAM = 'https://ark.cn-beijing.volces.com/api/coding/v3/chat/completions';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

export default async function handler(request) {
  if (request.method !== 'POST') {
    return json({ error: { message: 'Method Not Allowed' } }, 405);
  }

  const url = new URL(request.url);
  let apiKey = url.searchParams.get('api_key') || '';
  const auth = request.headers.get('authorization') || '';
  if (!apiKey && auth.startsWith('Bearer ')) apiKey = auth.slice(7).trim();
  if (!apiKey) {
    return json({ error: { message: '缺少 API Key，请在页面设置中配置' } }, 401);
  }

  let body;
  try {
    body = await request.text();
  } catch (e) {
    return json({ error: { message: '读取请求体失败' } }, 400);
  }

  let upstream;
  try {
    upstream = await fetch(UPSTREAM, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey,
      },
      body,
    });
  } catch (e) {
    return json({ error: { message: '上游请求失败: ' + (e.message || String(e)) } }, 502);
  }

  if (!upstream.ok) {
    const text = await upstream.text();
    return new Response(text || JSON.stringify({ error: { message: upstream.statusText } }), {
      status: upstream.status,
      headers: { 'Content-Type': upstream.headers.get('content-type') || 'application/json; charset=utf-8' },
    });
  }

  // 透传 SSE 流
  return new Response(upstream.body, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
