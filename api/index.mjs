import { handleApiRequest } from '../lib/handler.mjs';

export default async function handler(req, res) {
  return handleApiRequest(req, res);
}
