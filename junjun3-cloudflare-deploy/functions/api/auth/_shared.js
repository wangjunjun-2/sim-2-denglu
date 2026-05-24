const SESSION_COOKIE = 'sim_card_session';
const APP_PASSWORD = 'wangjunjun';

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...headers,
    },
  });
}

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function getCookie(request, name) {
  const cookie = request.headers.get('cookie') || '';
  return cookie
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1) || '';
}

async function getSessionToken() {
  return sha256Hex(`sim-card-system:${APP_PASSWORD}`);
}

async function isAuthenticated(request) {
  const expected = await getSessionToken();
  return getCookie(request, SESSION_COOKIE) === expected;
}

async function createSessionCookie() {
  const token = await getSessionToken();
  return `${SESSION_COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`;
}

function clearSessionCookie() {
  return `${SESSION_COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;
}

export {
  clearSessionCookie,
  createSessionCookie,
  getSessionToken,
  isAuthenticated,
  json,
};
