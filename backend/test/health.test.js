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

describe("security headers", () => {
  it("should not send the x-powered-by header", async () => {
    const res = await request(app).get("/api/health");

    expect(res.headers).to.not.have.property("x-powered-by");
  });
});
