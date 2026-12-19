const request = require("supertest");
const { expect } = require("chai");
const app = require("../src/app");

describe("GET /api/health", () => {
  it("should return status ok", async () => {
    const res = await request(app).get("/api/health");

    expect(res.status).to.equal(200);
    expect(res.body).to.deep.equal({ status: "ok" });
  });
});
