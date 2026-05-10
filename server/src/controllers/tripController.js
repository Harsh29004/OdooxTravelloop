const tripService = require('../services/tripService');

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const getTrips = asyncHandler(async (req, res) => {
  const trips = await tripService.getTripsForUser(req.user.id);
  res.json({ trips });
});

const getTripStats = asyncHandler(async (req, res) => {
  const stats = await tripService.getTripStats(req.user.id);
  res.json(stats);
});

const getTrip = asyncHandler(async (req, res) => {
  const trip = await tripService.getTripById(parseInt(req.params.id), req.user.id);
  res.json({ trip });
});

const getSharedTrip = asyncHandler(async (req, res) => {
  const trip = await tripService.getTripByToken(req.params.token);
  res.json({ trip });
});

const createTrip = asyncHandler(async (req, res) => {
  const coverPhoto = req.file ? `/uploads/${req.file.filename}` : undefined;
  const trip = await tripService.createTrip(req.user.id, { ...req.body, coverPhoto });
  res.status(201).json({ trip });
});

const updateTrip = asyncHandler(async (req, res) => {
  const coverPhoto = req.file ? `/uploads/${req.file.filename}` : undefined;
  const trip = await tripService.updateTrip(
    parseInt(req.params.id), req.user.id, { ...req.body, ...(coverPhoto && { coverPhoto }) }
  );
  res.json({ trip });
});

const deleteTrip = asyncHandler(async (req, res) => {
  await tripService.deleteTrip(parseInt(req.params.id), req.user.id);
  res.json({ message: 'Trip deleted successfully' });
});

const toggleShare = asyncHandler(async (req, res) => {
  const trip = await tripService.toggleShare(parseInt(req.params.id), req.user.id);
  const shareUrl = trip.isPublic
    ? `${process.env.CLIENT_URL}/share/${trip.shareToken}`
    : null;
  res.json({ trip, shareUrl });
});

module.exports = { getTrips, getTripStats, getTrip, getSharedTrip, createTrip, updateTrip, deleteTrip, toggleShare };
