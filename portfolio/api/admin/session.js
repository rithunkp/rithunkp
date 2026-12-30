// GET    /api/admin/session -> { authenticated, exp?, configured }
// DELETE /api/admin/session -> logs off (clears the session cookie)
import { configured, getSession, clearCookie } from '../_lib/auth.js';
import { send, methodNotAllowed, sameOrigin } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method === 'DELETE') {
    if (!sameOrigin(req)) return send(res, 403, { error: 'bad_origin' });
    return send(res, 200, { ok: true }, { 'Set-Cookie': clearCookie() });
  }
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET', 'DELETE']);
  const s = configured() ? getSession(req) : null;
  send(res, 200, { authenticated: Boolean(s), exp: s?.exp ?? null, configured: configured() });
}
