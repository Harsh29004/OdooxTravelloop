import api from './api';

export const getTrips = () => api.get('/trips');
export const getTrip = (id) => api.get(`/trips/${id}`);
export const getSharedTrip = (token) => api.get(`/trips/shared/${token}`);
export const createTrip = (data) => {
  const formData = new FormData();
  Object.entries(data).forEach(([k, v]) => { if (v !== undefined && v !== null) formData.append(k, v); });
  return api.post('/trips', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
};
export const updateTrip = (id, data) => {
  const formData = new FormData();
  Object.entries(data).forEach(([k, v]) => { if (v !== undefined) formData.append(k, v); });
  return api.put(`/trips/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
};
export const deleteTrip = (id) => api.delete(`/trips/${id}`);
export const toggleShare = (id) => api.post(`/trips/${id}/share`);

// Stops
export const getStops = (tripId) => api.get(`/trips/${tripId}/stops`);
export const addStop = (tripId, data) => api.post(`/trips/${tripId}/stops`, data);
export const updateStop = (tripId, stopId, data) => api.put(`/trips/${tripId}/stops/${stopId}`, data);
export const deleteStop = (tripId, stopId) => api.delete(`/trips/${tripId}/stops/${stopId}`);
export const reorderStops = (tripId, stops) => api.put(`/trips/${tripId}/stops/reorder`, { stops });

// Stop activities
export const getStopActivities = (stopId) => api.get(`/stops/${stopId}/activities`);
export const addStopActivity = (stopId, data) => api.post(`/stops/${stopId}/activities`, data);
export const removeStopActivity = (stopId, activityId) => api.delete(`/stops/${stopId}/activities/${activityId}`);

// Budget
export const getBudget = (tripId) => api.get(`/trips/${tripId}/budget`);
export const addExpense = (tripId, data) => api.post(`/trips/${tripId}/budget/expenses`, data);
export const deleteExpense = (tripId, id) => api.delete(`/trips/${tripId}/budget/expenses/${id}`);

// Checklist
export const getChecklist = (tripId) => api.get(`/trips/${tripId}/checklist`);
export const addChecklistItem = (tripId, data) => api.post(`/trips/${tripId}/checklist`, data);
export const updateChecklistItem = (tripId, id, data) => api.put(`/trips/${tripId}/checklist/${id}`, data);
export const deleteChecklistItem = (tripId, id) => api.delete(`/trips/${tripId}/checklist/${id}`);
export const resetChecklist = (tripId) => api.put(`/trips/${tripId}/checklist/reset`);
export const markAllPacked = (tripId) => api.put(`/trips/${tripId}/checklist/mark-all-packed`);

// Notes
export const getNotes = (tripId) => api.get(`/trips/${tripId}/notes`);
export const addNote = (tripId, data) => api.post(`/trips/${tripId}/notes`, data);
export const updateNote = (tripId, noteId, data) => api.put(`/trips/${tripId}/notes/${noteId}`, data);
export const deleteNote = (tripId, noteId) => api.delete(`/trips/${tripId}/notes/${noteId}`);
