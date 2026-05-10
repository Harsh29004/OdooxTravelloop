const prisma = require('../config/db');

const getStopsForTrip = async (tripId, userId) => {
  // Verify trip ownership
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });

  return prisma.tripStop.findMany({
    where: { tripId },
    include: {
      city: true,
      activities: {
        include: { activity: true },
        orderBy: { scheduledDate: 'asc' },
      },
    },
    orderBy: { orderIndex: 'asc' },
  });
};

const addStop = async (tripId, userId, data) => {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });

  const city = await prisma.city.findUnique({ where: { id: parseInt(data.cityId) } });
  if (!city) throw Object.assign(new Error('City not found'), { status: 404 });

  const arrivalDate = new Date(data.arrivalDate);
  const departureDate = new Date(data.departureDate);

  if (arrivalDate < trip.startDate || departureDate > trip.endDate) {
    throw Object.assign(
      new Error('Stop dates must be within the trip date range'),
      { status: 422 }
    );
  }

  // Get next order index
  const lastStop = await prisma.tripStop.findFirst({
    where: { tripId },
    orderBy: { orderIndex: 'desc' },
  });
  const orderIndex = lastStop ? lastStop.orderIndex + 1 : 0;

  // Update city popularity
  await prisma.city.update({
    where: { id: parseInt(data.cityId) },
    data: { popularityScore: { increment: 1 } },
  });

  return prisma.tripStop.create({
    data: {
      tripId,
      cityId: parseInt(data.cityId),
      arrivalDate,
      departureDate,
      orderIndex,
      notes: data.notes?.trim() || null,
    },
    include: { city: true },
  });
};

const updateStop = async (stopId, tripId, userId, data) => {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });

  const stop = await prisma.tripStop.findFirst({ where: { id: stopId, tripId } });
  if (!stop) throw Object.assign(new Error('Stop not found'), { status: 404 });

  const updateData = {};
  if (data.arrivalDate) updateData.arrivalDate = new Date(data.arrivalDate);
  if (data.departureDate) updateData.departureDate = new Date(data.departureDate);
  if (data.notes !== undefined) updateData.notes = data.notes?.trim() || null;

  return prisma.tripStop.update({
    where: { id: stopId },
    data: updateData,
    include: { city: true },
  });
};

const deleteStop = async (stopId, tripId, userId) => {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });

  const stop = await prisma.tripStop.findFirst({ where: { id: stopId, tripId } });
  if (!stop) throw Object.assign(new Error('Stop not found'), { status: 404 });

  await prisma.tripStop.delete({ where: { id: stopId } });
};

const reorderStops = async (tripId, userId, stops) => {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw Object.assign(new Error('Trip not found'), { status: 404 });

  const updates = stops.map(({ id, orderIndex }) =>
    prisma.tripStop.update({
      where: { id: parseInt(id), tripId },
      data: { orderIndex: parseInt(orderIndex) },
    })
  );

  await prisma.$transaction(updates);
};

module.exports = { getStopsForTrip, addStop, updateStop, deleteStop, reorderStops };
