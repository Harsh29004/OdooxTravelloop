const miscService = require('../services/miscService');

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Budget
const getBudget = asyncHandler(async (req, res) => {
  const budget = await miscService.getBudgetBreakdown(parseInt(req.params.tripId), req.user.id);
  res.json(budget);
});

const addExpense = asyncHandler(async (req, res) => {
  const expense = await miscService.addExpense(parseInt(req.params.tripId), req.user.id, req.body);
  res.status(201).json({ expense });
});

const deleteExpense = asyncHandler(async (req, res) => {
  await miscService.deleteExpense(req.params.id, parseInt(req.params.tripId), req.user.id);
  res.json({ message: 'Expense deleted' });
});

// Checklist
const getChecklist = asyncHandler(async (req, res) => {
  const items = await miscService.getChecklist(parseInt(req.params.tripId), req.user.id);
  res.json({ items });
});

const addChecklistItem = asyncHandler(async (req, res) => {
  const item = await miscService.addChecklistItem(parseInt(req.params.tripId), req.user.id, req.body);
  res.status(201).json({ item });
});

const updateChecklistItem = asyncHandler(async (req, res) => {
  const item = await miscService.updateChecklistItem(
    req.params.id, parseInt(req.params.tripId), req.user.id, req.body
  );
  res.json({ item });
});

const deleteChecklistItem = asyncHandler(async (req, res) => {
  await miscService.deleteChecklistItem(req.params.id, parseInt(req.params.tripId), req.user.id);
  res.json({ message: 'Item deleted' });
});

const resetChecklist = asyncHandler(async (req, res) => {
  await miscService.resetChecklist(parseInt(req.params.tripId), req.user.id);
  res.json({ message: 'Checklist reset' });
});

const markAllPacked = asyncHandler(async (req, res) => {
  await miscService.markAllPacked(parseInt(req.params.tripId), req.user.id);
  res.json({ message: 'All items marked as packed' });
});

// Notes
const getNotes = asyncHandler(async (req, res) => {
  const notes = await miscService.getNotes(parseInt(req.params.tripId), req.user.id);
  res.json({ notes });
});

const addNote = asyncHandler(async (req, res) => {
  const note = await miscService.addNote(parseInt(req.params.tripId), req.user.id, req.body);
  res.status(201).json({ note });
});

const updateNote = asyncHandler(async (req, res) => {
  const note = await miscService.updateNote(
    req.params.noteId, parseInt(req.params.tripId), req.user.id, req.body
  );
  res.json({ note });
});

const deleteNote = asyncHandler(async (req, res) => {
  await miscService.deleteNote(req.params.noteId, parseInt(req.params.tripId), req.user.id);
  res.json({ message: 'Note deleted' });
});

// Admin
const getAdminStats = asyncHandler(async (req, res) => {
  const data = await miscService.getAdminStats();
  res.json(data);
});

module.exports = {
  getBudget, addExpense, deleteExpense,
  getChecklist, addChecklistItem, updateChecklistItem, deleteChecklistItem, resetChecklist, markAllPacked,
  getNotes, addNote, updateNote, deleteNote,
  getAdminStats,
};
