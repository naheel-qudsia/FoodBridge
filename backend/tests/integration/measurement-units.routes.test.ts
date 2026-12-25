import "dotenv/config";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, describe, it } from "node:test";
import app from "../../src/app";
import pool from "../../src/config/database";

interface UnitResponseItem {
  id: number;
  name: string;
  symbol: string;
  description: string;
}

interface ApiListResponse<T> {
  success: boolean;
  data: T[];
}

interface DbUnitRow {
  unit_id: number;
  unit_name: string;
  unit_symbol: string;
  description: string | null;
}

const EXPECTED_UNIT_SYMBOLS = [
  "kg",
  "g",
  "L",
  "mL",
  "pkg",
  "pcs",
  "box",
  "tray",
  "crate",
];

describe("GET /api/units (integration)", () => {
  let server: Server;
  let baseUrl = "";

  before(async () => {
    await pool.query("SELECT 1");
    server = app.listen(0);
    await new Promise<void>((resolve) => server.once("listening", resolve));
    const address = server.address();
    assert.ok(address && typeof address === "object");
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  after(async () => {
    if (server) {
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
    }
    await pool.end();
  });

  it("returns 200 with JSON envelope and exact PostgreSQL records ordered by unit_id", async () => {
    const response = await fetch(`${baseUrl}/api/units`);

    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /application\/json/i);

    const body = (await response.json()) as ApiListResponse<UnitResponseItem>;
    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.data));
    assert.ok(body.data.length >= EXPECTED_UNIT_SYMBOLS.length);

    const dbResult = await pool.query<DbUnitRow>(
      `SELECT unit_id, unit_name, unit_symbol, description
       FROM measurement_units
       ORDER BY unit_id ASC`
    );

    const expectedFromDb: UnitResponseItem[] = dbResult.rows.map((row) => ({
      id: row.unit_id,
      name: row.unit_name,
      symbol: row.unit_symbol,
      description: row.description ?? "",
    }));

    assert.deepEqual(body.data, expectedFromDb);
  });

  it("includes all 9 supported seeded units with unique IDs and symbols", async () => {
    const response = await fetch(`${baseUrl}/api/units`);
    const body = (await response.json()) as ApiListResponse<UnitResponseItem>;

    const ids = body.data.map((item) => item.id);
    const symbols = body.data.map((item) => item.symbol);

    assert.equal(new Set(ids).size, ids.length);
    assert.equal(new Set(symbols).size, symbols.length);

    for (let i = 1; i < ids.length; i += 1) {
      assert.ok(ids[i]! > ids[i - 1]!);
    }

    for (const expectedSymbol of EXPECTED_UNIT_SYMBOLS) {
      assert.ok(
        symbols.includes(expectedSymbol),
        `Expected unit symbol "${expectedSymbol}" to exist in API response.`
      );
    }
  });

  it("returns 404 for unknown unit subroutes and unsupported write methods", async () => {
    const unknownRes = await fetch(`${baseUrl}/api/units/does-not-exist`);
    assert.equal(unknownRes.status, 404);
    const unknownBody = (await unknownRes.json()) as { success: boolean };
    assert.equal(unknownBody.success, false);

    const postRes = await fetch(`${baseUrl}/api/units`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Ton", symbol: "t" }),
    });
    assert.equal(postRes.status, 404);
    const postBody = (await postRes.json()) as { success: boolean };
    assert.equal(postBody.success, false);
  });
});
