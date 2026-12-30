const express = require("express");
const request = require("supertest");
const { expect } = require("chai");
const app = require("../src/app");
const errorHandler = require("../src/middleware/errorHandler");
const { logger } = require("../src/utils/logger");

function makeAppThatThrows(error) {
  const testApp = express();
  testApp.get("/fail", () => {
    throw error;
  });
  testApp.use(errorHandler);
  return testApp;
}

describe("error handling", () => {
  it("should return 404 for an unknown route", async () => {
    const res = await request(app).get("/api/nothing-here");

    expect(res.status).to.equal(404);
    expect(res.body).to.deep.equal({ message: "Route not found" });
  });

  it("should return 400 for broken JSON", async () => {
    const res = await request(app)
      .post("/api/health")
      .set("Content-Type", "application/json")
      .send("{ bad json");

    expect(res.status).to.equal(400);
    expect(res.body).to.have.property("message");
  });

  it("should use the status and message of a client error", async () => {
    const error = new Error("Title is required");
    error.status = 400;

    const res = await request(makeAppThatThrows(error)).get("/fail");

    expect(res.status).to.equal(400);
    expect(res.body).to.deep.equal({ message: "Title is required" });
  });

  it("should hide details of a server error", async () => {
    const res = await request(makeAppThatThrows(new Error("db password wrong"))).get("/fail");

    expect(res.status).to.equal(500);
    expect(res.body).to.deep.equal({ message: "Something went wrong" });
    expect(res.text).to.not.include("db password wrong");
  });

  it("should catch errors from async routes", async () => {
    const testApp = express();
    testApp.get("/fail", async () => {
      throw new Error("async failure");
    });
    testApp.use(errorHandler);

    const res = await request(testApp).get("/fail");

    expect(res.status).to.equal(500);
    expect(res.body).to.deep.equal({ message: "Something went wrong" });
  });

  it("should turn an invalid status into 500", async () => {
    const error = new Error("odd");
    error.status = 200;

    const res = await request(makeAppThatThrows(error)).get("/fail");

    expect(res.status).to.equal(500);
  });

  describe("what gets logged", () => {
    let logged;
    let originalWarn;
    let originalError;

    beforeEach(() => {
      logged = [];
      originalWarn = logger.warn;
      originalError = logger.error;
      logger.warn = function (data) {
        logged.push({ level: "warn", data: data });
      };
      logger.error = function (data) {
        logged.push({ level: "error", data: data });
      };
    });

    afterEach(() => {
      logger.warn = originalWarn;
      logger.error = originalError;
    });

    it("should not log the body of broken JSON", async () => {
      const res = await request(app)
        .post("/api/health")
        .set("Content-Type", "application/json")
        .send('{"password":"supersecret123",');

      expect(res.status).to.equal(400);
      expect(logged.length).to.equal(1);
      expect(logged[0].level).to.equal("warn");
      expect(JSON.stringify(logged)).to.not.include("supersecret123");
    });

    it("should log a client error with only safe fields", async () => {
      const error = new Error("Title is required");
      error.status = 400;

      await request(makeAppThatThrows(error)).get("/fail");

      expect(logged[0].level).to.equal("warn");
      expect(logged[0].data).to.have.all.keys("errorType", "method", "url", "status");
    });

    it("should log a server error with the full error", async () => {
      const error = new Error("crash");

      await request(makeAppThatThrows(error)).get("/fail");

      expect(logged[0].level).to.equal("error");
      expect(logged[0].data.err).to.equal(error);
    });

    it("should not log the query string of a failed request", async () => {
      await request(makeAppThatThrows(new Error("crash"))).get("/fail?token=secret-token-123");

      expect(logged[0].data.url).to.equal("/fail");
      expect(JSON.stringify(logged[0].data.url)).to.not.include("secret-token-123");
    });
  });
});
