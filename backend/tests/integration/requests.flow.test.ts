import { describe, expect, it } from "vitest";
import { ApiError } from "../../src/utils/api-error";

describe("donation request domain invariants", () => {
  it("creates structured ApiError statuses for business rule checks", () => {
    const err = new ApiError(409, "Only approved requests can confirm collection.");
    expect(err.statusCode).toBe(409);
    expect(err.message).toContain("confirm collection");
  });
});
