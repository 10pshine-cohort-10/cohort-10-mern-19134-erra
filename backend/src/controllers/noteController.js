const noteService = require("../services/noteService");
const { getText, validateNote, getNoteId } = require("../utils/validators");
const createError = require("../utils/createError");
const { logger } = require("../utils/logger");

function readNoteBody(req) {
  const body = req.body || {};
  const title = getText(body.title);
  let content = body.content;
  if (content === undefined || content === null) {
    content = "";
  }

  const errorMessage = validateNote(title, content);
  if (errorMessage) {
    throw createError(400, errorMessage);
  }

  return { title: title, content: content };
}

function readNoteId(req) {
  const noteId = getNoteId(req.params.id);
  if (!noteId) {
    throw createError(400, "Note id is not valid");
  }
  return noteId;
}

async function createNote(req, res) {
  const data = readNoteBody(req);
  const note = await noteService.createNote(req.user.id, data.title, data.content);
  logger.info({ userId: req.user.id, noteId: note.id }, "note created");

  res.status(201).json({ note: note });
}

async function getNotes(req, res) {
  const notes = await noteService.getNotes(req.user.id);
  res.status(200).json({ notes: notes });
}

async function getNote(req, res) {
  const noteId = readNoteId(req);
  const note = await noteService.getNote(noteId, req.user.id);
  res.status(200).json({ note: note });
}

async function updateNote(req, res) {
  const noteId = readNoteId(req);
  const data = readNoteBody(req);
  const note = await noteService.updateNote(noteId, req.user.id, data.title, data.content);
  logger.info({ userId: req.user.id, noteId: noteId }, "note updated");

  res.status(200).json({ note: note });
}

async function deleteNote(req, res) {
  const noteId = readNoteId(req);
  await noteService.deleteNote(noteId, req.user.id);
  logger.info({ userId: req.user.id, noteId: noteId }, "note deleted");

  res.status(200).json({ message: "Note deleted" });
}

module.exports = { createNote, getNotes, getNote, updateNote, deleteNote };
