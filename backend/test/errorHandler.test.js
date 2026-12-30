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

  it("should log client errors as warnings and server errors as errors", async () => {
    const levels = [];
    const originalWarn = logger.warn;
    const originalError = logger.error;
    logger.warn = function () {
      levels.push("warn");
    };
    logger.error = function () {
      levels.push("error");
    };

    const clientError = new Error("Bad input");
    clientError.status = 400;

    try {
      await request(makeAppThatThrows(clientError)).get("/fail");
      await request(makeAppThatThrows(new Error("crash"))).get("/fail");
    } finally {
      logger.warn = originalWarn;
      logger.error = originalError;
    }

    expect(levels).to.deep.equal(["warn", "error"]);
  });
});
