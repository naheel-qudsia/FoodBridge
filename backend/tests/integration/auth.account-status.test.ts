import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Server } from "node:http";
import { app } from "../../src/app";
import { hashPassword } from "../../src/utils/password";
import { authRepository } from "../../src/modules/auth/auth.repository";
import { usersRepository } from "../../src/modules/users/users.repository";
import { businessesRepository } from "../../src/modules/businesses/businesses.repository";
import type { AuthUserRow } from "../../src/modules/auth/auth.types";

const account: AuthUserRow = { id: 12, full_name: "Example Partner", email: "partner@example.test", password_hash: "", role: "business", account_status: "active", status_reason: null, created_at: "2026-01-01" };
const lookupLogin = vi.spyOn(authRepository, "findByEmail");
const lookupCurrent = vi.spyOn(usersRepository, "findById");
const profile = vi.spyOn(businessesRepository, "findByUserId");
let server: Server;
let base: string;
beforeAll(async () => {
  account.password_hash = await hashPassword("example-password");
  await new Promise<void>(resolve => { server = app.listen(0, "127.0.0.1", resolve); });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Missing test address");
  base = `http://127.0.0.1:${address.port}`;
});
afterAll(async () => {
  if (server) await new Promise<void>((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
  vi.restoreAllMocks();
});
beforeEach(() => {
  lookupLogin.mockReset().mockResolvedValue(account);
  lookupCurrent.mockReset().mockResolvedValue(account);
  profile.mockReset().mockResolvedValue(null);
});
const login = (password = "example-password") => fetch(`${base}/api/auth/login`, {
  method: "POST", headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: account.email, password }),
});
const me = (token: string) => fetch(`${base}/api/users/me`, { headers: { Authorization: `Bearer ${token}` } });

describe("account status enforcement (HTTP, mocked repositories)", () => {
  it.each(["pending", "deactivated"] as const)("rejects %s login without issuing a token", async status => {
    lookupLogin.mockResolvedValue({ ...account, account_status: status });
    const invalid = await login("wrong-password");
    expect(invalid.status).toBe(401);
    const denied = await login();
    expect(denied.status).toBe(403);
    expect(denied.headers.get("cache-control")).toBe("no-store");
    const body = await denied.json();
    expect(body.details.code).toBe(status === "pending" ? "ACCOUNT_PENDING" : "ACCOUNT_INACTIVE");
    expect(body.data).toBeUndefined();
    expect(profile).not.toHaveBeenCalled();
  });
  it("issues an active session and denies it after account deactivation", async () => {
    const response = await login();
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    const body = await response.json();
    const token = body.data.accessToken;
    expect(typeof token).toBe("string");
    expect((await me(token)).status).toBe(200);
    lookupCurrent.mockResolvedValue({ ...account, account_status: "deactivated" });
    const denied = await me(token);
    expect(denied.status).toBe(403);
    expect((await denied.json()).details.code).toBe("ACCOUNT_INACTIVE");
  });
});
