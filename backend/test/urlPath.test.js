const { expect } = require("chai");
const getPathOnly = require("../src/utils/urlPath");

describe("getPathOnly", () => {
  it("should remove the query string", () => {
    expect(getPathOnly("/api/health?token=abc&x=1")).to.equal("/api/health");
  });

  it("should keep a url without a query", () => {
    expect(getPathOnly("/api/health")).to.equal("/api/health");
  });

  it("should handle a url that is only a query", () => {
    expect(getPathOnly("/?token=abc")).to.equal("/");
  });
});
