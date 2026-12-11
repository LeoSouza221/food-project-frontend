import { proxyAuthenticatedBackendRequest } from "../../../lib/backend-proxy";

export async function GET() {
  return proxyAuthenticatedBackendRequest("/cart");
}

export async function DELETE() {
  return proxyAuthenticatedBackendRequest("/cart", "DELETE");
}
