// Thin client for the /api routes (see ../../api).
async function call(path, method = 'GET', body) {
  const r = await fetch(`/api/${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  const data = await r.json().catch(() => null);
  if (!r.ok) throw Object.assign(new Error((data && data.error) || `Lỗi ${r.status}`), { status: r.status });
  return data;
}

export const me = () => call('me');
export const login = (username, password) => call('login', 'POST', { username, password });
export const register = (username, password) => call('register', 'POST', { username, password });
export const logout = () => call('logout', 'POST', {});
export const getProgress = () => call('progress');
export const putProgress = (done) => call('progress', 'PUT', { done });
