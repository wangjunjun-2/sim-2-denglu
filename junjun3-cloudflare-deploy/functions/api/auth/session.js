import { isAuthenticated, json } from './_shared.js';

export async function onRequestGet(context) {
  try {
    return json({
      ok: true,
      authenticated: await isAuthenticated(context.request),
    });
  } catch (error) {
    return json({ ok: false, authenticated: false, error: error.message || '登录状态检查失败' }, 500);
  }
}
