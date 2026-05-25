import { createSessionCookie, getSessionToken, json } from './_shared.js';

export async function onRequestPost(context) {
  try {
    const payload = await context.request.json();
    const password = typeof payload.password === 'string' ? payload.password : '';
    if (!password) {
      return json({ ok: false, error: '请输入密码' }, 400);
    }

    const expected = await getSessionToken();
    const input = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`sim-card-system:${password}`));
    const inputHex = [...new Uint8Array(input)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
    if (inputHex !== expected) {
      return json({ ok: false, error: '密码不正确' }, 401);
    }

    return json({ ok: true }, 200, {
      'set-cookie': await createSessionCookie(),
    });
  } catch (error) {
    return json({ ok: false, error: error.message || '登录失败' }, 500);
  }
}
