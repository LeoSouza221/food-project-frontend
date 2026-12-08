import { describe, expect, it } from "vitest";
import { getAllowedOrderTransitions } from "./order-status";

describe("getAllowedOrderTransitions", () => {
  it.each([
    ["pending", ["confirmed", "cancelled"]],
    ["confirmed", ["preparing", "cancelled"]],
    ["preparing", ["ready", "cancelled"]],
    ["ready", ["completed", "cancelled"]],
    ["completed", []],
    ["cancelled", []],
  ] as const)("returns backend-supported transitions for %s", (status, expected) => {
    expect(getAllowedOrderTransitions(status)).toEqual(expected);
  });
});
