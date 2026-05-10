const prisma = require('../config/db');

const getActivitiesForStop = async (stopId, userId) => {
  const stop = await prisma.tripStop.findFirst({
    where: { id: stopId },
    include: { trip: { select: { userId: true } } },
  });
  if (!stop || stop.trip.userId !== userId) {
    throw Object.assign(new Error('Stop not found'), { status: 404 });
  }
  return prisma.stopActivity.findMany({
    where: { stopId },
    include: { activity: true },
    orderBy: { scheduledDate: 'asc' },
  });
};

const addActivityToStop = async (stopId, userId, data) => {
  const stop = await prisma.tripStop.findFirst({
    where: { id: stopId },
    include: { trip: { select: { userId: true } }, city: true },
  });
  if (!stop || stop.trip.userId !== userId) {
    throw Object.assign(new Error('Stop not found'), { status: 404 });
  }

  const activity = await prisma.activity.findFirst({
    where: { id: parseInt(data.activityId) },
  });
  if (!activity) throw Object.assign(new Error('Activity not found'), { status: 404 });

  // Check for duplicate
  const existing = await prisma.stopActivity.findUnique({
    where: { stopId_activityId: { stopId, activityId: parseInt(data.activityId) } },
  });
  if (existing) throw Object.assign(new Error('Activity already added to this stop'), { status: 409 });

  return prisma.stopActivity.create({
    data: {
      stopId,
      activityId: parseInt(data.activityId),
      scheduledDate: new Date(data.scheduledDate),
      scheduledTime: data.scheduledTime || null,
      notes: data.notes?.trim() || null,
    },
    include: { activity: true },
  });
};

const removeActivityFromStop = async (stopId, activityId, userId) => {
  const stop = await prisma.tripStop.findFirst({
    where: { id: stopId },
    include: { trip: { select: { userId: true } } },
  });
  if (!stop || stop.trip.userId !== userId) {
    throw Object.assign(new Error('Stop not found'), { status: 404 });
  }

  const sa = await prisma.stopActivity.findUnique({
    where: { stopId_activityId: { stopId, activityId: parseInt(activityId) } },
  });
  if (!sa) throw Object.assign(new Error('Activity not found on this stop'), { status: 404 });

  await prisma.stopActivity.delete({ where: { id: sa.id } });
};

const searchCities = async ({ search, region, country, page = 1, limit = 12, sort }) => {
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const where = {};

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { country: { contains: search, mode: 'insensitive' } },
    ];
  }
  if (region) where.region = { equals: region, mode: 'insensitive' };
  if (country) where.country = { equals: country, mode: 'insensitive' };

  const orderBy = sort === 'popularity'
    ? { popularityScore: 'desc' }
    : { name: 'asc' };

  const [cities, total] = await Promise.all([
    prisma.city.findMany({
      where,
      orderBy,
      skip,
      take: parseInt(limit),
      include: { _count: { select: { stops: true, activities: true } } },
    }),
    prisma.city.count({ where }),
  ]);

  return { cities, total, page: parseInt(page), limit: parseInt(limit) };
};

const getCityById = async (cityId) => {
  const city = await prisma.city.findUnique({
    where: { id: parseInt(cityId) },
    include: {
      activities: { orderBy: { type: 'asc' } },
      _count: { select: { stops: true } },
    },
  });
  if (!city) throw Object.assign(new Error('City not found'), { status: 404 });
  return city;
};

const searchActivities = async ({ cityId, type, maxCost, maxDuration }) => {
  const where = {};
  if (cityId) where.cityId = parseInt(cityId);
  if (type) where.type = type;
  if (maxCost) where.estimatedCost = { lte: parseFloat(maxCost) };
  if (maxDuration) where.durationHours = { lte: parseFloat(maxDuration) };

  return prisma.activity.findMany({
    where,
    include: { city: { select: { name: true, country: true } } },
    orderBy: { name: 'asc' },
  });
};

const getActivityById = async (activityId) => {
  const activity = await prisma.activity.findUnique({
    where: { id: parseInt(activityId) },
    include: { city: true },
  });
  if (!activity) throw Object.assign(new Error('Activity not found'), { status: 404 });
  return activity;
};

module.exports = {
  getActivitiesForStop, addActivityToStop, removeActivityFromStop,
  searchCities, getCityById, searchActivities, getActivityById,
};
