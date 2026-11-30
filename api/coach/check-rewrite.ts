import { handleCheckRewriteRequest } from '../../server/coachService.ts';
import {
  readJsonBody,
  sendJson,
  type VercelLikeRequest,
  type VercelLikeResponse,
} from '../_utils.ts';

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method Not Allowed' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const result = await handleCheckRewriteRequest(body);
    sendJson(res, result.status, result.body);
  } catch {
    sendJson(res, 400, { error: 'Invalid request body.' });
  }
}
