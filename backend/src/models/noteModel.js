const db = require("../utils/db");

async function createNote(userId, title, content) {
  const [result] = await db.execute(
    "INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)",
    [userId, title, content]
  );
  return result.insertId;
}

async function findNotesByUser(userId) {
  const [rows] = await db.execute(
    "SELECT id, title, content, created_at, updated_at FROM notes WHERE user_id = ? ORDER BY updated_at DESC, id DESC",
    [userId]
  );
  return rows;
}

async function findNoteById(noteId, userId) {
  const [rows] = await db.execute(
    "SELECT id, title, content, created_at, updated_at FROM notes WHERE id = ? AND user_id = ?",
    [noteId, userId]
  );
  if (rows.length === 0) {
    return null;
  }
  return rows[0];
}

async function updateNote(noteId, userId, title, content) {
  const [result] = await db.execute(
    "UPDATE notes SET title = ?, content = ? WHERE id = ? AND user_id = ?",
    [title, content, noteId, userId]
  );
  return result.affectedRows;
}

async function deleteNote(noteId, userId) {
  const [result] = await db.execute(
    "DELETE FROM notes WHERE id = ? AND user_id = ?",
    [noteId, userId]
  );
  return result.affectedRows;
}

module.exports = { createNote, findNotesByUser, findNoteById, updateNote, deleteNote };
