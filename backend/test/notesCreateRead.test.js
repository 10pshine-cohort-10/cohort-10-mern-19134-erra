const request = require("supertest");
const { expect } = require("chai");
const app = require("../src/app");
const { clearDatabase, createUserAndLogin } = require("./helpers");

describe("notes: create and read", () => {
  let aliToken;
  let saraToken;

  beforeEach(async () => {
    await clearDatabase();
    const ali = await createUserAndLogin("Ali", "ali@test.com");
    const sara = await createUserAndLogin("Sara", "sara@test.com");
    aliToken = ali.token;
    saraToken = sara.token;
  });

  function createNote(token, data) {
    return request(app)
      .post("/api/notes")
      .set("Authorization", "Bearer " + token)
      .send(data);
  }

  describe("POST /api/notes", () => {
    it("should create a note", async () => {
      const res = await createNote(aliToken, { title: "Shopping", content: "<p>Milk and eggs</p>" });

      expect(res.status).to.equal(201);
      expect(res.body.note.title).to.equal("Shopping");
      expect(res.body.note.content).to.equal("<p>Milk and eggs</p>");
      expect(res.body.note).to.have.property("id");
      expect(res.body.note).to.have.property("created_at");
    });

    it("should remove dangerous html before saving", async () => {
      const res = await createNote(aliToken, {
        title: "Test",
        content: '<p onclick="steal()">Hi</p><script>alert(1)</script>'
      });

      expect(res.status).to.equal(201);
      expect(res.body.note.content).to.equal("<p>Hi</p>");
    });

    it("should trim the title", async () => {
      const res = await createNote(aliToken, { title: "  Shopping  ", content: "" });

      expect(res.body.note.title).to.equal("Shopping");
    });

    it("should allow a note without content", async () => {
      const res = await createNote(aliToken, { title: "Only a title" });

      expect(res.status).to.equal(201);
      expect(res.body.note.content).to.equal("");
    });

    it("should need a title", async () => {
      const res = await createNote(aliToken, { title: "   ", content: "<p>Hi</p>" });

      expect(res.status).to.equal(400);
      expect(res.body.message).to.equal("Title is required");
    });

    it("should reject a title longer than 200 characters", async () => {
      const res = await createNote(aliToken, { title: "a".repeat(201) });

      expect(res.status).to.equal(400);
    });

    it("should reject content that is not text", async () => {
      const res = await createNote(aliToken, { title: "Test", content: { html: "<p>Hi</p>" } });

      expect(res.status).to.equal(400);
      expect(res.body.message).to.equal("Content must be text");
    });

    it("should reject content that is too long", async () => {
      const res = await createNote(aliToken, { title: "Test", content: "a".repeat(100001) });

      expect(res.status).to.equal(400);
    });

    it("should need a login", async () => {
      const res = await request(app).post("/api/notes").send({ title: "Test" });

      expect(res.status).to.equal(401);
    });
  });

  describe("GET /api/notes", () => {
    it("should return an empty list for a new user", async () => {
      const res = await request(app)
        .get("/api/notes")
        .set("Authorization", "Bearer " + aliToken);

      expect(res.status).to.equal(200);
      expect(res.body.notes).to.deep.equal([]);
    });

    it("should return only my notes", async () => {
      await createNote(aliToken, { title: "Ali note 1" });
      await createNote(aliToken, { title: "Ali note 2" });
      await createNote(saraToken, { title: "Sara note" });

      const res = await request(app)
        .get("/api/notes")
        .set("Authorization", "Bearer " + aliToken);

      expect(res.status).to.equal(200);
      expect(res.body.notes.length).to.equal(2);
      for (const note of res.body.notes) {
        expect(note.title).to.include("Ali");
      }
    });

    it("should show the newest note first", async () => {
      await createNote(aliToken, { title: "Old note" });
      await createNote(aliToken, { title: "New note" });

      const res = await request(app)
        .get("/api/notes")
        .set("Authorization", "Bearer " + aliToken);

      expect(res.body.notes[0].title).to.equal("New note");
      expect(res.body.notes[1].title).to.equal("Old note");
    });

    it("should need a login", async () => {
      const res = await request(app).get("/api/notes");

      expect(res.status).to.equal(401);
    });
  });

  describe("GET /api/notes/:id", () => {
    it("should return one of my notes", async () => {
      const created = await createNote(aliToken, { title: "Shopping", content: "<p>Milk</p>" });

      const res = await request(app)
        .get("/api/notes/" + created.body.note.id)
        .set("Authorization", "Bearer " + aliToken);

      expect(res.status).to.equal(200);
      expect(res.body.note.title).to.equal("Shopping");
    });

    it("should not show someone else's note", async () => {
      const created = await createNote(saraToken, { title: "Sara secret" });

      const res = await request(app)
        .get("/api/notes/" + created.body.note.id)
        .set("Authorization", "Bearer " + aliToken);

      expect(res.status).to.equal(404);
      expect(res.body.message).to.equal("Note not found");
    });

    it("should return 404 for a note that does not exist", async () => {
      const res = await request(app)
        .get("/api/notes/999999")
        .set("Authorization", "Bearer " + aliToken);

      expect(res.status).to.equal(404);
    });

    it("should return 400 for a bad id", async () => {
      const badIds = ["abc", "1abc", "-1", "0", "1.5", "99999999999"];

      for (const badId of badIds) {
        const res = await request(app)
          .get("/api/notes/" + badId)
          .set("Authorization", "Bearer " + aliToken);

        expect(res.status, "id " + badId).to.equal(400);
      }
    });
  });
});
