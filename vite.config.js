import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://ark.cn-beijing.volces.com',
        changeOrigin: true,
        rewrite: (path) => {
          // 从 path 中提取 api_key query 参数，注入到 Authorization 头
          // path 格式: /api/chat/completions?api_key=xxx
          return path.replace(/^\/api/, '/api/coding/v3');
        },
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            // 从 query string 中提取 api_key
            const url = new URL(req.url, 'http://localhost');
            const apiKey = url.searchParams.get('api_key');
            if (apiKey) {
              proxyReq.setHeader('Authorization', 'Bearer ' + apiKey);
              // 删除 query 中的 api_key，避免传到上游
              url.searchParams.delete('api_key');
              req.url = url.pathname + url.search;
            }
          });
        },
      },
    },
  },
})
