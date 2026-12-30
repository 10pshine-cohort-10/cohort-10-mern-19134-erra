const request = require("supertest");
const { expect } = require("chai");
const app = require("../src/app");
const { clearDatabase, createUserAndLogin } = require("./helpers");

describe("notes: update and delete", () => {
  let aliToken;
  let saraToken;
  let aliNoteId;

  beforeEach(async () => {
    await clearDatabase();
    const ali = await createUserAndLogin("Ali", "ali@test.com");
    const sara = await createUserAndLogin("Sara", "sara@test.com");
    aliToken = ali.token;
    saraToken = sara.token;

    const res = await request(app)
      .post("/api/notes")
      .set("Authorization", "Bearer " + aliToken)
      .send({ title: "Shopping", content: "<p>Milk</p>" });
    aliNoteId = res.body.note.id;
  });

  function updateNote(token, noteId, data) {
    return request(app)
      .put("/api/notes/" + noteId)
      .set("Authorization", "Bearer " + token)
      .send(data);
  }

  function deleteNote(token, noteId) {
    return request(app)
      .delete("/api/notes/" + noteId)
      .set("Authorization", "Bearer " + token);
  }

  function getNote(token, noteId) {
    return request(app)
      .get("/api/notes/" + noteId)
      .set("Authorization", "Bearer " + token);
  }

  describe("PUT /api/notes/:id", () => {
    it("should update my note", async () => {
      const res = await updateNote(aliToken, aliNoteId, { title: "Groceries", content: "<p>Milk and bread</p>" });

      expect(res.status).to.equal(200);
      expect(res.body.note.title).to.equal("Groceries");
      expect(res.body.note.content).to.equal("<p>Milk and bread</p>");

      const saved = await getNote(aliToken, aliNoteId);
      expect(saved.body.note.title).to.equal("Groceries");
    });

    it("should work when nothing changed", async () => {
      const res = await updateNote(aliToken, aliNoteId, { title: "Shopping", content: "<p>Milk</p>" });

      expect(res.status).to.equal(200);
    });

    it("should remove dangerous html on update", async () => {
      const res = await updateNote(aliToken, aliNoteId, {
        title: "Shopping",
        content: '<p>Milk</p><img src="x" onerror="alert(1)">'
      });

      expect(res.body.note.content).to.equal("<p>Milk</p>");
    });

    it("should not let another user update my note", async () => {
      const res = await updateNote(saraToken, aliNoteId, { title: "Hacked", content: "" });

      expect(res.status).to.equal(404);

      const saved = await getNote(aliToken, aliNoteId);
      expect(saved.body.note.title).to.equal("Shopping");
      expect(saved.body.note.content).to.equal("<p>Milk</p>");
    });

    it("should validate the new data", async () => {
      const noTitle = await updateNote(aliToken, aliNoteId, { title: "", content: "<p>Hi</p>" });
      const badContent = await updateNote(aliToken, aliNoteId, { title: "Test", content: 42 });

      expect(noTitle.status).to.equal(400);
      expect(badContent.status).to.equal(400);
    });

    it("should return 404 for a note that does not exist", async () => {
      const res = await updateNote(aliToken, 999999, { title: "Test" });

      expect(res.status).to.equal(404);
    });

    it("should return 400 for a bad id", async () => {
      const res = await updateNote(aliToken, "abc", { title: "Test" });

      expect(res.status).to.equal(400);
    });

    it("should need a login", async () => {
      const res = await request(app).put("/api/notes/" + aliNoteId).send({ title: "Test" });

      expect(res.status).to.equal(401);
    });
  });

  describe("DELETE /api/notes/:id", () => {
    it("should delete my note", async () => {
      const res = await deleteNote(aliToken, aliNoteId);

      expect(res.status).to.equal(200);
      expect(res.body.message).to.equal("Note deleted");

      const after = await getNote(aliToken, aliNoteId);
      expect(after.status).to.equal(404);
    });

    it("should not let another user delete my note", async () => {
      const res = await deleteNote(saraToken, aliNoteId);

      expect(res.status).to.equal(404);

      const after = await getNote(aliToken, aliNoteId);
      expect(after.status).to.equal(200);
    });

    it("should return 404 when deleting twice", async () => {
      await deleteNote(aliToken, aliNoteId);
      const res = await deleteNote(aliToken, aliNoteId);

      expect(res.status).to.equal(404);
    });

    it("should return 400 for a bad id", async () => {
      const res = await deleteNote(aliToken, "1abc");

      expect(res.status).to.equal(400);
    });

    it("should need a login", async () => {
      const res = await request(app).delete("/api/notes/" + aliNoteId);

      expect(res.status).to.equal(401);
    });

    it("should only delete the chosen note", async () => {
      const other = await request(app)
        .post("/api/notes")
        .set("Authorization", "Bearer " + aliToken)
        .send({ title: "Keep me" });

      await deleteNote(aliToken, aliNoteId);

      const list = await request(app)
        .get("/api/notes")
        .set("Authorization", "Bearer " + aliToken);
      expect(list.body.notes.length).to.equal(1);
      expect(list.body.notes[0].id).to.equal(other.body.note.id);
    });
  });
});
