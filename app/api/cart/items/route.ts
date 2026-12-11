import { proxyAuthenticatedBackendRequest } from "../../../../lib/backend-proxy";

export async function POST(request: Request) {
  return proxyAuthenticatedBackendRequest("/cart/items", "POST", await request.text());
}
