const { expect } = require("chai");
const {
  getText,
  isValidEmail,
  validateSignup,
  validateLogin,
  validateNote,
  getNoteId
} = require("../src/utils/validators");

describe("validators", () => {
  describe("getText", () => {
    it("should trim strings", () => {
      expect(getText("  hello  ")).to.equal("hello");
    });

    it("should return empty text for non strings", () => {
      expect(getText(123)).to.equal("");
      expect(getText(undefined)).to.equal("");
      expect(getText({ a: 1 })).to.equal("");
    });
  });

  describe("isValidEmail", () => {
    it("should accept normal emails", () => {
      expect(isValidEmail("ali@test.com")).to.equal(true);
      expect(isValidEmail("ali.khan@mail.co.uk")).to.equal(true);
    });

    it("should reject bad emails", () => {
      expect(isValidEmail("alitest.com")).to.equal(false);
      expect(isValidEmail("@test.com")).to.equal(false);
      expect(isValidEmail("ali@test")).to.equal(false);
      expect(isValidEmail("ali@test.")).to.equal(false);
      expect(isValidEmail("ali@@test.com")).to.equal(false);
      expect(isValidEmail("ali @test.com")).to.equal(false);
    });
  });

  describe("validateSignup", () => {
    it("should pass good data", () => {
      expect(validateSignup("Ali", "ali@test.com", "password123")).to.equal(null);
    });

    it("should need a name", () => {
      expect(validateSignup("", "ali@test.com", "password123")).to.equal("Name is required");
    });

    it("should reject a very long name", () => {
      expect(validateSignup("a".repeat(101), "ali@test.com", "password123")).to.include("100");
    });

    it("should need a valid email", () => {
      expect(validateSignup("Ali", "", "password123")).to.equal("Email is required");
      expect(validateSignup("Ali", "bad-email", "password123")).to.equal("Email is not valid");
    });

    it("should need a password of at least 8 characters", () => {
      expect(validateSignup("Ali", "ali@test.com", "short")).to.include("at least 8");
      expect(validateSignup("Ali", "ali@test.com", 12345678)).to.include("at least 8");
    });

    it("should reject a password longer than 72 bytes", () => {
      expect(validateSignup("Ali", "ali@test.com", "a".repeat(73))).to.equal("Password is too long");
    });
  });

  describe("validateLogin", () => {
    it("should pass good data", () => {
      expect(validateLogin("ali@test.com", "password123")).to.equal(null);
    });

    it("should need an email and a password", () => {
      expect(validateLogin("", "password123")).to.equal("Email is required");
      expect(validateLogin("ali@test.com", "")).to.equal("Password is required");
      expect(validateLogin("ali@test.com", undefined)).to.equal("Password is required");
    });
  });

  describe("validateNote", () => {
    it("should pass good data", () => {
      expect(validateNote("Shopping", "<p>Milk</p>")).to.equal(null);
      expect(validateNote("Shopping", "")).to.equal(null);
    });

    it("should need a title", () => {
      expect(validateNote("", "<p>Milk</p>")).to.equal("Title is required");
    });

    it("should check title and content length", () => {
      expect(validateNote("a".repeat(201), "")).to.include("200");
      expect(validateNote("Test", "a".repeat(100001))).to.equal("Content is too long");
    });

    it("should need content to be text", () => {
      expect(validateNote("Test", 123)).to.equal("Content must be text");
    });
  });

  describe("getNoteId", () => {
    it("should return a number for a good id", () => {
      expect(getNoteId("5")).to.equal(5);
      expect(getNoteId("123")).to.equal(123);
    });

    it("should return null for a bad id", () => {
      expect(getNoteId("abc")).to.equal(null);
      expect(getNoteId("0")).to.equal(null);
      expect(getNoteId("-3")).to.equal(null);
      expect(getNoteId("2.5")).to.equal(null);
      expect(getNoteId("99999999999")).to.equal(null);
    });
  });
});
