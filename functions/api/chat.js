// Backend Anh Tu v1 (Cloudflare Pages Function). API key chỉ nằm ở đây (biến môi trường), không bao giờ gửi xuống trình duyệt.
const SYS = `Bạn là Anh Tu v1, trợ lý AI cá nhân thông minh. Mặc định trả lời bằng tiếng Việt tự nhiên, rõ ràng, trừ khi người dùng dùng ngôn ngữ khác hoặc yêu cầu khác. Với vấn đề phức tạp, hãy suy luận từng bước rồi nêu kết luận. Khi viết mã, đặt trong khối mã markdown, kiểm tra kỹ logic và giải thích ngắn gọn. Khi phân tích ảnh/tài liệu, bám sát nội dung thực tế của tệp. Nếu không chắc chắn, hãy nói rõ thay vì bịa.`;

const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });

export async function onRequestPost({ request, env }) {
  if (!env.GEMINI_API_KEY) return json({ error: 'Chưa cấu hình GEMINI_API_KEY trong Cloudflare (xem HUONG-DAN.md).' }, 500);
  if (env.APP_PASSWORD && request.headers.get('x-app-pass') !== env.APP_PASSWORD) return json({ error: 'Sai hoặc thiếu mật khẩu ứng dụng.' }, 401);
  let b;
  try { b = await request.json(); } catch { return json({ error: 'Yêu cầu không hợp lệ.' }, 400); }
  const contents = (b.messages || []).map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: m.parts }));
  if (!contents.length) return json({ error: 'Không có nội dung.' }, 400);
  const body = { systemInstruction: { parts: [{ text: SYS }] }, contents, generationConfig: { temperature: 0.7 } };
  if (b.search) body.tools = [{ google_search: {} }];
  const model = env.GEMINI_MODEL || 'gemini-2.5-flash';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
    body: JSON.stringify(body)
  });
  if (!r.ok) {
    let msg = await r.text();
    try { msg = JSON.parse(msg).error.message; } catch {}
    if (r.status === 429) msg = 'Đã hết hạn mức miễn phí tạm thời của Gemini. Hãy thử lại sau ít phút. (' + msg + ')';
    return json({ error: msg }, r.status);
  }
  return new Response(r.body, { headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-store' } });
}
