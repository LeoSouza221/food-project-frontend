import { NextResponse } from "next/server";
import { proxyAuthenticatedBackendRequest } from "../../../../../lib/backend-proxy";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type RouteContext = { params: Promise<{ productId: string }> };

async function getProductId(context: RouteContext) {
  const { productId } = await context.params;
  if (!uuidPattern.test(productId)) {
    return null;
  }
  return productId;
}

export async function PATCH(request: Request, context: RouteContext) {
  const productId = await getProductId(context);
  if (!productId) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }
  return proxyAuthenticatedBackendRequest(
    `/cart/items/${encodeURIComponent(productId)}`,
    "PATCH",
    await request.text(),
  );
}

export async function DELETE(_request: Request, context: RouteContext) {
  const productId = await getProductId(context);
  if (!productId) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }
  return proxyAuthenticatedBackendRequest(
    `/cart/items/${encodeURIComponent(productId)}`,
    "DELETE",
  );
}
