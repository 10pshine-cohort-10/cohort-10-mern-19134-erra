const noteModel = require("../models/noteModel");
const cleanHtml = require("../utils/sanitize");
const createError = require("../utils/createError");

async function createNote(userId, title, content) {
  const cleanContent = cleanHtml(content);
  const noteId = await noteModel.createNote(userId, title, cleanContent);
  return noteModel.findNoteById(noteId, userId);
}

async function getNotes(userId) {
  return noteModel.findNotesByUser(userId);
}

async function getNote(noteId, userId) {
  const note = await noteModel.findNoteById(noteId, userId);
  // Same answer for "not found" and "not yours"
  if (!note) {
    throw createError(404, "Note not found");
  }
  return note;
}

module.exports = { createNote, getNotes, getNote };
