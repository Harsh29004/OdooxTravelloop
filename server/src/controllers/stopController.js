const stopService = require('../services/stopService');

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const getStops = asyncHandler(async (req, res) => {
  const stops = await stopService.getStopsForTrip(parseInt(req.params.tripId), req.user.id);
  res.json({ stops });
});

const addStop = asyncHandler(async (req, res) => {
  const stop = await stopService.addStop(parseInt(req.params.tripId), req.user.id, req.body);
  res.status(201).json({ stop });
});

const updateStop = asyncHandler(async (req, res) => {
  const stop = await stopService.updateStop(
    parseInt(req.params.stopId), parseInt(req.params.tripId), req.user.id, req.body
  );
  res.json({ stop });
});

const deleteStop = asyncHandler(async (req, res) => {
  await stopService.deleteStop(
    parseInt(req.params.stopId), parseInt(req.params.tripId), req.user.id
  );
  res.json({ message: 'Stop removed successfully' });
});

const reorderStops = asyncHandler(async (req, res) => {
  await stopService.reorderStops(parseInt(req.params.tripId), req.user.id, req.body.stops);
  res.json({ message: 'Stops reordered successfully' });
});

module.exports = { getStops, addStop, updateStop, deleteStop, reorderStops };
