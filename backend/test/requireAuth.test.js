const request = require("supertest");
const jwt = require("jsonwebtoken");
const { expect } = require("chai");
const app = require("../src/app");
const { clearDatabase, createUserAndLogin } = require("./helpers");

describe("protected auth routes", () => {
  let token;
  let user;

  beforeEach(async () => {
    await clearDatabase();
    const result = await createUserAndLogin("Ali", "ali@test.com");
    token = result.token;
    user = result.user;
  });

  describe("GET /api/auth/me", () => {
    it("should return the logged in user", async () => {
      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer " + token);

      expect(res.status).to.equal(200);
      expect(res.body.user.id).to.equal(user.id);
      expect(res.body.user.email).to.equal("ali@test.com");
      expect(res.body.user).to.not.have.property("password_hash");
    });

    it("should return 401 without a token", async () => {
      const res = await request(app).get("/api/auth/me");

      expect(res.status).to.equal(401);
      expect(res.body.message).to.equal("Please log in first");
    });

    it("should return 401 when the header is not Bearer", async () => {
      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Basic " + token);

      expect(res.status).to.equal(401);
    });

    it("should return 401 for a made up token", async () => {
      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer not.a.token");

      expect(res.status).to.equal(401);
    });

    it("should return 401 for a token signed with another secret", async () => {
      const fakeToken = jwt.sign({ userId: user.id }, "some-other-secret");

      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer " + fakeToken);

      expect(res.status).to.equal(401);
    });

    it("should return 401 for an expired token", async () => {
      const oldTime = Math.floor(Date.now() / 1000) - 3600;
      const expiredToken = jwt.sign({ userId: user.id, exp: oldTime }, process.env.JWT_SECRET);

      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer " + expiredToken);

      expect(res.status).to.equal(401);
      expect(res.body.message).to.include("log in again");
    });

    it("should return 401 for an unsigned token", async () => {
      const unsignedToken = jwt.sign({ userId: user.id }, null, { algorithm: "none" });

      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer " + unsignedToken);

      expect(res.status).to.equal(401);
    });

    it("should return 401 when the token has no user id", async () => {
      const badToken = jwt.sign({ name: "Ali" }, process.env.JWT_SECRET);

      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer " + badToken);

      expect(res.status).to.equal(401);
    });

    it("should return 404 when the user was deleted", async () => {
      await clearDatabase();

      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer " + token);

      expect(res.status).to.equal(404);
    });
  });

  describe("POST /api/auth/logout", () => {
    it("should log out a logged in user", async () => {
      const res = await request(app)
        .post("/api/auth/logout")
        .set("Authorization", "Bearer " + token);

      expect(res.status).to.equal(200);
      expect(res.body.message).to.equal("Logged out");
    });

    it("should return 401 without a token", async () => {
      const res = await request(app).post("/api/auth/logout");

      expect(res.status).to.equal(401);
    });
  });
});
