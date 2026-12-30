const request = require("supertest");
const { expect } = require("chai");
const app = require("../src/app");
const { logger } = require("../src/utils/logger");

describe("request logger", () => {
  let calls;
  let originalInfo;

  beforeEach(() => {
    calls = [];
    originalInfo = logger.info;
    logger.info = function (data) {
      calls.push(data);
    };
  });

  afterEach(() => {
    logger.info = originalInfo;
  });

  it("should log method, url and status for each request", async () => {
    await request(app).get("/api/health");

    expect(calls.length).to.equal(1);
    expect(calls[0].method).to.equal("GET");
    expect(calls[0].url).to.equal("/api/health");
    expect(calls[0].status).to.equal(200);
  });

  it("should not log the request body", async () => {
    await request(app).post("/api/health").send({ password: "secret123" });

    expect(JSON.stringify(calls)).to.not.include("secret123");
  });

  it("should not log the query string", async () => {
    await request(app).get("/api/health?token=secret-token-123");

    expect(calls[0].url).to.equal("/api/health");
    expect(JSON.stringify(calls)).to.not.include("secret-token-123");
  });
});
