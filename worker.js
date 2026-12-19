// Điểm vào cho Cloudflare Workers: /api/chat chạy backend, còn lại trả về giao diện tĩnh.
import { onRequestPost } from './functions/api/chat.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/chat') {
      if (request.method === 'POST') return onRequestPost({ request, env });
      return new Response('Method Not Allowed', { status: 405 });
    }
    return env.ASSETS.fetch(request);
  }
};
