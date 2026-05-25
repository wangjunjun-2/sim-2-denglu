import { isAuthenticated, json } from './auth/_shared.js';

const STATE_KEY = 'state.json';

function defaultState() {
  return {
    seq: 1,
    companies: [],
  };
}

function validateState(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return '状态数据必须是对象';
  }
  if (typeof payload.seq !== 'number' || !Number.isFinite(payload.seq) || payload.seq < 1) {
    return 'seq 必须是大于等于 1 的数字';
  }
  if (!Array.isArray(payload.companies)) {
    return 'companies 必须是数组';
  }
  return '';
}

function getStore(context) {
  const store = context.env.APP_STATE;
  if (!store) {
    throw new Error('Cloudflare KV 未绑定。请在 Pages 项目中绑定 APP_STATE，并重新部署。');
  }
  return store;
}

export async function onRequestGet(context) {
  try {
    if (!(await isAuthenticated(context.request))) {
      return json({ ok: false, error: '请先登录' }, 401);
    }
    const store = getStore(context);
    const raw = await store.get(STATE_KEY, 'text');
    const state = raw ? JSON.parse(raw) : defaultState();
    return json({ ok: true, state });
  } catch (error) {
    return json({ ok: false, error: error.message || '读取云端数据失败' }, 500);
  }
}

export async function onRequestPost(context) {
  try {
    if (!(await isAuthenticated(context.request))) {
      return json({ ok: false, error: '请先登录' }, 401);
    }
    const store = getStore(context);
    const payload = await context.request.json();
    const validationError = validateState(payload);
    if (validationError) {
      return json({ ok: false, error: validationError }, 400);
    }

    await store.put(STATE_KEY, JSON.stringify(payload));
    return json({ ok: true });
  } catch (error) {
    return json({ ok: false, error: error.message || '保存云端数据失败' }, 500);
  }
}
