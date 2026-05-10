const { v4: uuidv4 } = require('uuid');
const prisma = require('../config/db');

const getTripsForUser = async (userId) => {
  return prisma.trip.findMany({
    where: { userId },
    include: {
      _count: { select: { stops: true } },
      stops: {
        include: { city: { select: { name: true, country: true } } },
        orderBy: { orderIndex: 'asc' },
        take: 1,
      },
    },
    orderBy: { createdAt: 'desc' },
  });
};

const getTripStats = async (userId) => {
  const trips = await prisma.trip.findMany({
    where: { userId },
    select: { id: true, totalBudget: true }
  });
  
  const totalTrips = trips.length;
  const totalBudget = trips.reduce((sum, trip) => sum + (trip.totalBudget || 0), 0);
  
  const stops = await prisma.tripStop.findMany({
    where: { trip: { userId } },
    select: { cityId: true },
    distinct: ['cityId']
  });
  const citiesVisited = stops.length;
  
  return { totalTrips, totalBudget, citiesVisited };
};

const getTripById = async (tripId, userId) => {
  const id = parseInt(tripId);
  if (isNaN(id)) throw Object.assign(new Error('Invalid Trip ID'), { status: 400 });

  const trip = await prisma.trip.findFirst({
    where: { id, userId },
    include: {
      stops: {
        orderBy: { orderIndex: 'asc' },
        include: {
          city: true,
          activities: {
            include: { activity: true },
            orderBy: { scheduledDate: 'asc' },
          },
        },
      },
      expenses: { orderBy: { date: 'asc' } },
    },
  });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });
  return trip;
};

const getTripByToken = async (shareToken) => {
  const trip = await prisma.trip.findFirst({
    where: { shareToken, isPublic: true },
    include: {
      user: { select: { name: true, profilePhoto: true } },
      stops: {
        orderBy: { orderIndex: 'asc' },
        include: {
          city: true,
          activities: {
            include: { activity: true },
            orderBy: { scheduledDate: 'asc' },
          },
        },
      },
    },
  });
  if (!trip) throw Object.assign(new Error('Shared trip not found or not public'), { status: 404 });
  return trip;
};

const createTrip = async (userId, data) => {
  return prisma.trip.create({
    data: {
      userId,
      name: data.name.trim(),
      description: data.description?.trim() || null,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      totalBudget: data.totalBudget ? parseFloat(data.totalBudget) : null,
      coverPhoto: data.coverPhoto || null,
    },
  });
};

const updateTrip = async (tripId, userId, data) => {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });

  const updateData = {};
  if (data.name !== undefined) updateData.name = data.name.trim();
  if (data.description !== undefined) updateData.description = data.description?.trim() || null;
  if (data.startDate !== undefined) updateData.startDate = new Date(data.startDate);
  if (data.endDate !== undefined) updateData.endDate = new Date(data.endDate);
  if (data.totalBudget !== undefined) updateData.totalBudget = data.totalBudget ? parseFloat(data.totalBudget) : null;
  if (data.coverPhoto !== undefined) updateData.coverPhoto = data.coverPhoto;
  if (data.isPublic !== undefined) updateData.isPublic = data.isPublic;

  return prisma.trip.update({ where: { id: tripId }, data: updateData });
};

const deleteTrip = async (tripId, userId) => {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });
  await prisma.trip.delete({ where: { id: tripId } });
};

const toggleShare = async (tripId, userId) => {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });

  if (trip.isPublic && trip.shareToken) {
    // Disable sharing
    return prisma.trip.update({
      where: { id: tripId },
      data: { isPublic: false, shareToken: null },
    });
  } else {
    // Enable sharing
    const shareToken = uuidv4();
    return prisma.trip.update({
      where: { id: tripId },
      data: { isPublic: true, shareToken },
    });
  }
};

module.exports = {
  getTripsForUser, getTripStats, getTripById, getTripByToken,
  createTrip, updateTrip, deleteTrip, toggleShare,
};
