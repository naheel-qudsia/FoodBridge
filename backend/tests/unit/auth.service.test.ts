import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "../../src/utils/password";
import { signAccessToken, verifyAccessToken } from "../../src/utils/tokens";

describe("auth utilities", () => {
  it("hashes and verifies passwords consistently", async () => {
    const hash = await hashPassword("surplus-2026");
    expect(await verifyPassword("surplus-2026", hash)).toBe(true);
    expect(await verifyPassword("wrong-pass", hash)).toBe(false);
  });

  it("signs and verifies role-scoped JWT payloads", () => {
    const token = signAccessToken({
      id: 2,
      email: "bakery@freshoven.com",
      role: "business",
      accountStatus: "active",
    });
    const decoded = verifyAccessToken(token);
    expect(decoded.id).toBe(2);
    expect(decoded.role).toBe("business");
  });
});
