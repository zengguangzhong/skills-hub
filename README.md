# Skills Hub

AI 专家角色广场：挑选一张专家卡片，一键开启深度对话。

在线体验：https://skills-hub-alpha.vercel.app

## 功能

- 专家广场：按分类筛选 / 搜索，查看角色卡片与系统提示词，一键复制或下载
- 专家对话：流式输出（SSE），支持推理过程展示、对话记录保存
- API 设置：自定义 Base URL、API Key、模型名称（Key 仅保存在浏览器 localStorage）

## 本地开发

```bash
npm install
npm run dev
```

`npm run dev` 时 `/api` 请求由 `vite.config.js` 的 proxy 转发到火山方舟（`https://ark.cn-beijing.volces.com`）。

## 构建与部署

```bash
npm run build     # 产物输出到 dist/
```

部署在 Vercel，`api/chat/completions.js` 是生产环境的 `/api/chat/completions` 代理函数。

## 技术栈

React 19 + Vite 8 + React Router 7 + lucide-react

## 环境变量

线上 `/api/chat/completions` 使用请求里带的 `api_key`（页面设置中填写），无需在 Vercel 配环境变量。模型名同样来自页面设置，默认 `deepseek-v4-1-flash-economy-261017`。
