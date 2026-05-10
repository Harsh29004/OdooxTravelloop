const activityService = require('../services/activityService');

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const getActivitiesForStop = asyncHandler(async (req, res) => {
  const activities = await activityService.getActivitiesForStop(
    parseInt(req.params.stopId), req.user.id
  );
  res.json({ activities });
});

const addActivityToStop = asyncHandler(async (req, res) => {
  const activity = await activityService.addActivityToStop(
    parseInt(req.params.stopId), req.user.id, req.body
  );
  res.status(201).json({ activity });
});

const removeActivityFromStop = asyncHandler(async (req, res) => {
  await activityService.removeActivityFromStop(
    parseInt(req.params.stopId), parseInt(req.params.activityId), req.user.id
  );
  res.json({ message: 'Activity removed from stop' });
});

const searchCities = asyncHandler(async (req, res) => {
  const result = await activityService.searchCities(req.query);
  res.json(result);
});

const getCityById = asyncHandler(async (req, res) => {
  const city = await activityService.getCityById(req.params.id);
  res.json({ city });
});

const searchActivities = asyncHandler(async (req, res) => {
  const activities = await activityService.searchActivities(req.query);
  res.json({ activities });
});

const getActivityById = asyncHandler(async (req, res) => {
  const activity = await activityService.getActivityById(req.params.id);
  res.json({ activity });
});

module.exports = {
  getActivitiesForStop, addActivityToStop, removeActivityFromStop,
  searchCities, getCityById, searchActivities, getActivityById,
};
