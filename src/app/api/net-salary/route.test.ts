import { describe, expect, it } from "vitest";
import { GET } from "./route";

const call = (query: string) =>
  GET(new Request(`http://localhost/api/net-salary${query}`));

describe("GET /api/net-salary", () => {
  it("returns the breakdown for a valid gross salary", async () => {
    const res = await call("?gross=1000");
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({
      rules: { id: "xk-2026" },
      currency: "EUR",
      gross: 1000,
      employeePension: 50,
      incomeTax: 66,
      net: 884,
    });
    expect(body.brackets).toHaveLength(3);
  });

  it.each(["", "?gross=", "?gross=abc", "?gross=-10", "?gross=1e9"])(
    "rejects %s with 400",
    async (query) => {
      const res = await call(query);
      expect(res.status).toBe(400);
      expect((await res.json()).error).toMatch(/gross/);
    },
  );
});
