import { handleEdgeApiRequest } from '../../lib/edge_handler.mjs';

export async function onRequest(context) {
  return handleEdgeApiRequest(context.request, context.env || {});
}
