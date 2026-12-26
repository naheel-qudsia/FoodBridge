import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Server } from "node:http";
import { app } from "../../src/app";
import { signAccessToken } from "../../src/utils/tokens";
import { usersRepository } from "../../src/modules/users/users.repository";
import { adminRepository } from "../../src/modules/admin/admin.repository";
import type { UserRole } from "../../src/types/common.types";

const admin = { id: 1, full_name: "Admin", email: "admin@example.test", role: "admin" as const, account_status: "active" as const, created_at: "2026-01-01" };
const list = vi.spyOn(adminRepository, "listAccounts");
const lookup = vi.spyOn(usersRepository, "findById");
let server: Server;
let base: string;
function token(role: UserRole = "admin") {
  return signAccessToken({ id: 1, email: admin.email, role, accountStatus: "active" });
}
function get(t?: string, pending = false) {
  return fetch(`${base}/api/admin/accounts${pending ? "/pending" : ""}`, { headers: t ? { Authorization: `Bearer ${t}` } : {} });
}
beforeAll(async () => {
  await new Promise<void>((resolve) => { server = app.listen(0, "127.0.0.1", resolve); });
  const addr = server.address();
  if (!addr || typeof addr === "string") throw new Error("Missing test address");
  base = `http://127.0.0.1:${addr.port}`;
});
afterAll(async () => { await new Promise<void>((resolve, reject) => server.close(err => err ? reject(err) : resolve())); vi.restoreAllMocks(); });
beforeEach(() => { list.mockReset().mockResolvedValue([]); lookup.mockReset().mockResolvedValue(admin); });
describe("GET /api/admin/accounts (mock repositories)", () => {
  it("rejects missing and malformed credentials", async () => {
    expect((await get()).status).toBe(401);
    expect((await get("invalid")).status).toBe(401);
    expect(list).not.toHaveBeenCalled();
  });
  it.each(["business", "receiving_organization"] as const)("rejects %s", async role => {
    expect((await get(token(role))).status).toBe(403);
    expect(list).not.toHaveBeenCalled();
  });
  it("rejects stale administrator permissions", async () => {
    lookup.mockResolvedValueOnce({...admin, role: "business"});
    expect((await get(token())).status).toBe(403);
    lookup.mockResolvedValueOnce({...admin, account_status: "deactivated"});
    expect((await get(token())).status).toBe(403);
    lookup.mockResolvedValueOnce(null);
    expect((await get(token())).status).toBe(401);
    expect(list).not.toHaveBeenCalled();
  });
  it("returns all roles and statuses without secrets, with no-store", async () => {
    const rows = [admin, {...admin, id: 2, role: "business" as const, account_status: "pending" as const}, {...admin, id: 3, role: "receiving_organization" as const, account_status: "deactivated" as const}].map(r => ({...r, status_reason: null, profile_name: null, profile_type: null, phone: null, address: null, city: null, country: null, password_hash: "never-return"}));
    list.mockResolvedValueOnce(rows);
    const res = await get(token());
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.map((r: {id: number}) => r.id)).toEqual([1,2,3]);
    expect(JSON.stringify(body)).not.toContain("never-return");
    expect(JSON.stringify(body)).not.toContain("password_hash");
  });
  it("returns an empty array", async () => {
    expect(await (await get(token())).json()).toEqual({ success: true, data: [] });
  });
  it("does not expose database error details", async () => {
    list.mockRejectedValueOnce(new Error("private database details"));
    const res = await get(token());
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ success: false, message: "Internal server error." });
  });
});


describe("GET /api/admin/accounts/pending (mock repositories)", () => {
  it("requires valid admin credentials and current active permissions", async () => {
    expect((await get(undefined, true)).status).toBe(401);
    expect((await get("invalid", true)).status).toBe(401);
    expect((await get(token("business"), true)).status).toBe(403);
    expect((await get(token("receiving_organization"), true)).status).toBe(403);
    lookup.mockResolvedValueOnce({...admin, account_status: "deactivated"});
    expect((await get(token(), true)).status).toBe(403);
    lookup.mockResolvedValueOnce({...admin, role: "business"});
    expect((await get(token(), true)).status).toBe(403);
    lookup.mockResolvedValueOnce(null);
    expect((await get(token(), true)).status).toBe(401);
    expect(list).not.toHaveBeenCalled();
  });
  it("requests pending status and returns safe mapped accounts", async () => {
    const rows = (["business", "receiving_organization"] as const).map((role, i) => ({...admin, id: i+2, role, account_status: "pending" as const, status_reason: null, profile_name: null, profile_type: null, phone: null, address: null, city: null, country: null, password_hash: "never-return"}));
    list.mockResolvedValueOnce(rows);
    const res = await get(token(), true);
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(list).toHaveBeenCalledWith("pending");
    const body = await res.json();
    expect(body.data.map((row: {accountStatus: string}) => row.accountStatus)).toEqual(["pending", "pending"]);
    expect(JSON.stringify(body)).not.toContain("never-return");
  });
  it("returns an empty array when there are no pending accounts", async () => {
    expect(await (await get(token(), true)).json()).toEqual({success: true, data: []});
  });
  it("returns a generic error on database failure", async () => {
    list.mockRejectedValueOnce(new Error("private database details"));
    const res = await get(token(), true);
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({success: false, message: "Internal server error."});
  });
});

describe("GET /api/admin/accounts/:id (mock repositories)", () => {
  const details = vi.spyOn(adminRepository, "findAccountById");
  const getDetails = (id: string, t?: string) => fetch(`${base}/api/admin/accounts/${id}`, { headers: t ? { Authorization: `Bearer ${t}` } : {} });
  beforeEach(() => { details.mockReset().mockResolvedValue(null); });
  it("rejects unauthorized callers without looking up target", async () => {
    expect((await getDetails("2")).status).toBe(401);
    expect((await getDetails("2", token("business"))).status).toBe(403);
    lookup.mockResolvedValueOnce({...admin, account_status: "deactivated"});
    expect((await getDetails("2", token())).status).toBe(403);
    expect(details).not.toHaveBeenCalled();
  });
  it.each(["0", "-1", "1.5", "2e0", "2147483648"])("rejects invalid ID %s", async id => {
    expect((await getDetails(id, token())).status).toBe(400);
    expect(details).not.toHaveBeenCalled();
  });
  it("returns 404 for an unknown ID", async () => {
    expect((await getDetails("99", token())).status).toBe(404);
  });
  it("returns a single sanitized account and prevents caching", async () => {
    const row = {...admin, id: 2, role: "business" as const, account_status: "pending" as const, status_reason: null, profile_name: "Example", profile_type: "bakery", phone: null, address: null, city: null, country: null, password_hash: "never-return"};
    details.mockResolvedValueOnce(row);
    const res = await getDetails("2", token());
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const body = await res.json();
    expect(body.data.id).toBe(2);
    expect(body.data.accountStatus).toBe("pending");
    expect(JSON.stringify(body)).not.toContain("never-return");
    expect(details).toHaveBeenCalledWith(2);
  });
  it("does not shadow the pending endpoint", async () => {
    expect((await get(undefined, true)).status).toBe(401);
    expect((await get(token(), true)).status).toBe(200);
    expect(details).not.toHaveBeenCalled();
  });
  it("returns a generic database error", async () => {
    details.mockRejectedValueOnce(new Error("private database details"));
    const res = await getDetails("2", token());
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({success: false, message: "Internal server error."});
  });
});
