const { Writable } = require("stream");
const pino = require("pino");
const { expect } = require("chai");
const { redact } = require("../src/utils/logger");

function makeTestLogger(lines) {
  const stream = new Writable({
    write(chunk, encoding, callback) {
      lines.push(chunk.toString());
      callback();
    }
  });
  return pino({ redact: redact }, stream);
}

describe("logger", () => {
  it("should hide passwords and tokens", () => {
    const lines = [];
    const testLogger = makeTestLogger(lines);

    testLogger.info({ email: "a@test.com", password: "secret123", token: "abc.def" }, "login");

    const output = lines.join("");
    expect(output).to.include("a@test.com");
    expect(output).to.not.include("secret123");
    expect(output).to.not.include("abc.def");
  });

  it("should hide passwords inside nested objects", () => {
    const lines = [];
    const testLogger = makeTestLogger(lines);

    testLogger.info({ body: { password: "secret123" } }, "signup");

    expect(lines.join("")).to.not.include("secret123");
  });

  it("should hide the authorization header", () => {
    const lines = [];
    const testLogger = makeTestLogger(lines);

    testLogger.info({ req: { headers: { authorization: "Bearer abc.def" } } }, "request");

    expect(lines.join("")).to.not.include("abc.def");
  });
});
