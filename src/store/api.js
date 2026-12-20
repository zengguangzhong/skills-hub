export function streamChat({ baseUrl, apiKey, model, messages, onDelta, onDone, onError }) {
  const controller = new AbortController();
  const isProxy = baseUrl.startsWith('/api');

  const url = isProxy
    ? baseUrl + '/chat/completions?api_key=' + encodeURIComponent(apiKey)
    : baseUrl.replace(/\/+$/, '') + '/chat/completions';

  const headers = { 'Content-Type': 'application/json' };
  if (!isProxy) {
    headers['Authorization'] = 'Bearer ' + apiKey;
  }

  fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({ model, messages, stream: true }),
    signal: controller.signal,
  })
    .then(async (res) => {
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || res.statusText);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data:')) continue;
          const data = trimmed.slice(5).trim();
          if (data === '[DONE]') continue;
          try {
            const json = JSON.parse(data);
            const delta = json.choices?.[0]?.delta;
            if (!delta) continue;
            const content = delta.content || '';
            const reasoning = delta.reasoning_content || '';
            if (content) onDelta(content, false);
            if (reasoning) onDelta(reasoning, true);
          } catch (e) { /* skip */ }
        }
      }
      onDone();
    })
    .catch((err) => {
      if (err.name === 'AbortError') return;
      onError(err);
    });

  return () => controller.abort();
}
