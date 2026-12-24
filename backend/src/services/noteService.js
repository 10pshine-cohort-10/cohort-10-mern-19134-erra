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

async function updateNote(noteId, userId, title, content) {
  const cleanContent = cleanHtml(content);
  const changedRows = await noteModel.updateNote(noteId, userId, title, cleanContent);
  if (changedRows === 0) {
    throw createError(404, "Note not found");
  }
  return noteModel.findNoteById(noteId, userId);
}

async function deleteNote(noteId, userId) {
  const deletedRows = await noteModel.deleteNote(noteId, userId);
  if (deletedRows === 0) {
    throw createError(404, "Note not found");
  }
}

module.exports = { createNote, getNotes, getNote, updateNote, deleteNote };
