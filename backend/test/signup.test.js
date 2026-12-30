const request = require("supertest");
const { expect } = require("chai");
const app = require("../src/app");
const db = require("../src/utils/db");
const { clearDatabase } = require("./helpers");

describe("POST /api/auth/signup", () => {
  beforeEach(async () => {
    await clearDatabase();
  });

  it("should create a new user", async () => {
    const res = await request(app)
      .post("/api/auth/signup")
      .send({ name: "Ali", email: "ali@test.com", password: "password123" });

    expect(res.status).to.equal(201);
    expect(res.body.user.name).to.equal("Ali");
    expect(res.body.user.email).to.equal("ali@test.com");
    expect(res.body.user).to.have.property("id");
  });

  it("should not send the password back", async () => {
    const res = await request(app)
      .post("/api/auth/signup")
      .send({ name: "Ali", email: "ali@test.com", password: "password123" });

    expect(res.text).to.not.include("password123");
    expect(res.body.user).to.not.have.property("password_hash");
  });

  it("should save a hashed password, not the real one", async () => {
    await request(app)
      .post("/api/auth/signup")
      .send({ name: "Ali", email: "ali@test.com", password: "password123" });

    const [rows] = await db.execute("SELECT password_hash FROM users WHERE email = ?", ["ali@test.com"]);
    expect(rows[0].password_hash).to.not.equal("password123");
    expect(rows[0].password_hash.startsWith("$2b$")).to.equal(true);
  });

  it("should trim the name and lowercase the email", async () => {
    const res = await request(app)
      .post("/api/auth/signup")
      .send({ name: "  Ali  ", email: "  ALI@Test.com ", password: "password123" });

    expect(res.status).to.equal(201);
    expect(res.body.user.name).to.equal("Ali");
    expect(res.body.user.email).to.equal("ali@test.com");
  });

  it("should not allow the same email twice", async () => {
    await request(app)
      .post("/api/auth/signup")
      .send({ name: "Ali", email: "ali@test.com", password: "password123" });

    const res = await request(app)
      .post("/api/auth/signup")
      .send({ name: "Other Ali", email: "ALI@test.com", password: "password456" });

    expect(res.status).to.equal(409);
    expect(res.body.message).to.equal("Email is already registered");
  });

  it("should return 400 when fields are missing", async () => {
    const res = await request(app).post("/api/auth/signup").send({});

    expect(res.status).to.equal(400);
    expect(res.body.message).to.equal("Name is required");
  });

  it("should return 400 when there is no body at all", async () => {
    const res = await request(app).post("/api/auth/signup");

    expect(res.status).to.equal(400);
  });

  it("should return 400 for a bad email", async () => {
    const res = await request(app)
      .post("/api/auth/signup")
      .send({ name: "Ali", email: "not-an-email", password: "password123" });

    expect(res.status).to.equal(400);
    expect(res.body.message).to.equal("Email is not valid");
  });

  it("should return 400 for a short password", async () => {
    const res = await request(app)
      .post("/api/auth/signup")
      .send({ name: "Ali", email: "ali@test.com", password: "123" });

    expect(res.status).to.equal(400);
    expect(res.body.message).to.include("at least 8");
  });
});
