const prisma = require('../config/db');

const getBudgetBreakdown = async (tripId, userId) => {
  const trip = await prisma.trip.findFirst({
    where: { id: tripId, userId },
    include: {
      expenses: { orderBy: { date: 'asc' } },
      stops: {
        include: {
          activities: { include: { activity: { select: { estimatedCost: true } } } },
        },
      },
    },
  });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });

  const totalExpenses = trip.expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);

  const byCategory = trip.expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + parseFloat(e.amount);
    return acc;
  }, {});

  const estimatedActivitiesCost = trip.stops.reduce((sum, stop) =>
    sum + stop.activities.reduce((s, sa) => s + parseFloat(sa.activity.estimatedCost), 0),
    0
  );

  const tripDays = Math.max(1, Math.ceil(
    (new Date(trip.endDate) - new Date(trip.startDate)) / (1000 * 60 * 60 * 24)
  ));

  return {
    totalBudget: trip.totalBudget ? parseFloat(trip.totalBudget) : null,
    totalExpenses,
    estimatedActivitiesCost,
    isOverBudget: trip.totalBudget ? totalExpenses > parseFloat(trip.totalBudget) : false,
    avgDailyCost: totalExpenses / tripDays,
    byCategory,
    expenses: trip.expenses,
    tripDays,
  };
};

const addExpense = async (tripId, userId, data) => {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });

  return prisma.tripExpense.create({
    data: {
      tripId,
      category: data.category,
      label: data.label.trim(),
      amount: parseFloat(data.amount),
      date: new Date(data.date),
    },
  });
};

const deleteExpense = async (expenseId, tripId, userId) => {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });

  const expense = await prisma.tripExpense.findFirst({
    where: { id: parseInt(expenseId), tripId },
  });
  if (!expense) throw Object.assign(new Error('Expense not found'), { status: 404 });

  await prisma.tripExpense.delete({ where: { id: parseInt(expenseId) } });
};

const getChecklist = async (tripId, userId) => {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });

  return prisma.checklistItem.findMany({
    where: { tripId },
    orderBy: [{ category: 'asc' }, { createdAt: 'asc' }],
  });
};

const addChecklistItem = async (tripId, userId, data) => {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });

  return prisma.checklistItem.create({
    data: {
      tripId,
      userId,
      itemName: data.itemName.trim(),
      category: data.category,
    },
  });
};

const updateChecklistItem = async (itemId, tripId, userId, data) => {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });

  const item = await prisma.checklistItem.findFirst({ where: { id: parseInt(itemId), tripId } });
  if (!item) throw Object.assign(new Error('Item not found'), { status: 404 });

  return prisma.checklistItem.update({
    where: { id: parseInt(itemId) },
    data: {
      isPacked: data.isPacked !== undefined ? data.isPacked : item.isPacked,
      itemName: data.itemName ? data.itemName.trim() : item.itemName,
      category: data.category || item.category,
    },
  });
};

const deleteChecklistItem = async (itemId, tripId, userId) => {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });

  const item = await prisma.checklistItem.findFirst({ where: { id: parseInt(itemId), tripId } });
  if (!item) throw Object.assign(new Error('Item not found'), { status: 404 });

  await prisma.checklistItem.delete({ where: { id: parseInt(itemId) } });
};

const resetChecklist = async (tripId, userId) => {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });

  await prisma.checklistItem.updateMany({
    where: { tripId },
    data: { isPacked: false },
  });
};

const markAllPacked = async (tripId, userId) => {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });

  await prisma.checklistItem.updateMany({
    where: { tripId },
    data: { isPacked: true },
  });
};

const getNotes = async (tripId, userId) => {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });

  return prisma.tripNote.findMany({
    where: { tripId },
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
  });
};

const addNote = async (tripId, userId, data) => {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });

  return prisma.tripNote.create({
    data: {
      tripId,
      userId,
      stopId: data.stopId ? parseInt(data.stopId) : null,
      content: data.content.trim(),
    },
    include: { user: { select: { name: true } } },
  });
};

const updateNote = async (noteId, tripId, userId, data) => {
  const note = await prisma.tripNote.findFirst({
    where: { id: parseInt(noteId), tripId, userId },
  });
  if (!note) throw Object.assign(new Error('Note not found'), { status: 404 });

  return prisma.tripNote.update({
    where: { id: parseInt(noteId) },
    data: { content: data.content.trim() },
    include: { user: { select: { name: true } } },
  });
};

const deleteNote = async (noteId, tripId, userId) => {
  const note = await prisma.tripNote.findFirst({
    where: { id: parseInt(noteId), tripId, userId },
  });
  if (!note) throw Object.assign(new Error('Note not found'), { status: 404 });

  await prisma.tripNote.delete({ where: { id: parseInt(noteId) } });
};

const getAdminStats = async () => {
  const [users, trips, cities, activities] = await Promise.all([
    prisma.user.count(),
    prisma.trip.count(),
    prisma.city.count(),
    prisma.activity.count(),
  ]);

  const topCities = await prisma.city.findMany({
    orderBy: {
      stops: {
        _count: 'desc',
      },
    },
    take: 10,
    select: { id: true, name: true, country: true, popularityScore: true, _count: { select: { stops: true } } },
  });

  const allUsers = await prisma.user.findMany({
    select: {
      id: true, name: true, email: true, isAdmin: true, createdAt: true,
      _count: { select: { trips: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return { stats: { users, trips, cities, activities }, topCities, allUsers };
};

module.exports = {
  getBudgetBreakdown, addExpense, deleteExpense,
  getChecklist, addChecklistItem, updateChecklistItem, deleteChecklistItem, resetChecklist, markAllPacked,
  getNotes, addNote, updateNote, deleteNote,
  getAdminStats,
};
