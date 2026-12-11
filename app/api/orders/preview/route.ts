import { proxyAuthenticatedBackendRequest } from "../../../../lib/backend-proxy";

export async function POST(request: Request) {
  return proxyAuthenticatedBackendRequest("/orders/preview", "POST", await request.text());
}
