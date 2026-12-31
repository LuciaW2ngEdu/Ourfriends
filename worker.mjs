import { handleEdgeApiRequest } from './lib/edge_handler.mjs';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      return handleEdgeApiRequest(request, env || {});
    }
    if (env && env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response('Not Found', { status: 404 });
  },

  // 每 3 天自动轻触一次数据库，防止免费版 Supabase 闲置 7 天自动休眠
  async scheduled(_controller, env) {
    await handleEdgeApiRequest(new Request('http://localhost/api/ping'), env || {});
  }
};
