import { sendJson, type VercelLikeRequest, type VercelLikeResponse } from './_utils.ts';

export default function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method Not Allowed' });
    return;
  }
  sendJson(res, 200, { ok: true });
}
