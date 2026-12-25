import "dotenv/config";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { after, before, describe, it } from "node:test";
import app from "../../src/app";
import pool from "../../src/config/database";

interface CategoryResponseItem {
  id: number;
  name: string;
  description: string;
}

interface ApiListResponse<T> {
  success: boolean;
  data: T[];
}

interface DbCategoryRow {
  category_id: number;
  category_name: string;
  description: string | null;
}

const EXPECTED_CATEGORY_NAMES = [
  "Bakery",
  "Fruits & Vegetables",
  "Dairy",
  "Meat & Poultry",
  "Prepared Meals",
  "Canned & Packaged",
  "Grains & Pasta",
  "Beverages",
  "Other",
];

describe("GET /api/categories (integration)", () => {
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

  it("returns 200 with JSON envelope and exact PostgreSQL records ordered by category_id", async () => {
    const response = await fetch(`${baseUrl}/api/categories`);

    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /application\/json/i);

    const body = (await response.json()) as ApiListResponse<CategoryResponseItem>;
    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.data));
    assert.ok(body.data.length >= EXPECTED_CATEGORY_NAMES.length);

    const dbResult = await pool.query<DbCategoryRow>(
      `SELECT category_id, category_name, description
       FROM food_categories
       ORDER BY category_id ASC`
    );

    const expectedFromDb: CategoryResponseItem[] = dbResult.rows.map((row) => ({
      id: row.category_id,
      name: row.category_name,
      description: row.description ?? "",
    }));

    assert.deepEqual(body.data, expectedFromDb);
  });

  it("includes all 9 supported seeded categories with unique IDs and names", async () => {
    const response = await fetch(`${baseUrl}/api/categories`);
    const body = (await response.json()) as ApiListResponse<CategoryResponseItem>;

    const ids = body.data.map((item) => item.id);
    const names = body.data.map((item) => item.name);

    assert.equal(new Set(ids).size, ids.length);
    assert.equal(new Set(names).size, names.length);

    for (let i = 1; i < ids.length; i += 1) {
      assert.ok(ids[i]! > ids[i - 1]!);
    }

    for (const expectedName of EXPECTED_CATEGORY_NAMES) {
      assert.ok(
        names.includes(expectedName),
        `Expected category "${expectedName}" to exist in API response.`
      );
    }
  });

  it("returns 404 for unknown category subroutes and unsupported write methods", async () => {
    const unknownRes = await fetch(`${baseUrl}/api/categories/does-not-exist`);
    assert.equal(unknownRes.status, 404);
    const unknownBody = (await unknownRes.json()) as { success: boolean };
    assert.equal(unknownBody.success, false);

    const postRes = await fetch(`${baseUrl}/api/categories`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Test" }),
    });
    assert.equal(postRes.status, 404);
    const postBody = (await postRes.json()) as { success: boolean };
    assert.equal(postBody.success, false);
  });
});
