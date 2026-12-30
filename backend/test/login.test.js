const request = require("supertest");
const jwt = require("jsonwebtoken");
const { expect } = require("chai");
const app = require("../src/app");
const { clearDatabase } = require("./helpers");

describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    await clearDatabase();
    await request(app)
      .post("/api/auth/signup")
      .send({ name: "Ali", email: "ali@test.com", password: "password123" });
  });

  it("should log in and return a token", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "ali@test.com", password: "password123" });

    expect(res.status).to.equal(200);
    expect(res.body.token).to.be.a("string");
    expect(res.body.user.email).to.equal("ali@test.com");
    expect(res.body.user).to.not.have.property("password_hash");
  });

  it("should put the user id inside the token", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "ali@test.com", password: "password123" });

    const payload = jwt.verify(res.body.token, process.env.JWT_SECRET);
    expect(payload.userId).to.equal(res.body.user.id);
    expect(payload).to.have.property("exp");
  });

  it("should accept the email in any case", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: " ALI@test.com ", password: "password123" });

    expect(res.status).to.equal(200);
  });

  it("should reject a wrong password", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "ali@test.com", password: "wrongpass1" });

    expect(res.status).to.equal(401);
    expect(res.body.message).to.equal("Invalid email or password");
  });

  it("should give the same message for an unknown email", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@test.com", password: "password123" });

    expect(res.status).to.equal(401);
    expect(res.body.message).to.equal("Invalid email or password");
  });

  it("should return 400 when email or password is missing", async () => {
    const noEmail = await request(app).post("/api/auth/login").send({ password: "password123" });
    const noPassword = await request(app).post("/api/auth/login").send({ email: "ali@test.com" });
    const noBody = await request(app).post("/api/auth/login");

    expect(noEmail.status).to.equal(400);
    expect(noPassword.status).to.equal(400);
    expect(noBody.status).to.equal(400);
  });

  it("should return 400 when the password is not text", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "ali@test.com", password: { a: 1 } });

    expect(res.status).to.equal(400);
  });
});
