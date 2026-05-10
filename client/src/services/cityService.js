import api from './api';

export const getCities = (params) => api.get('/cities', { params });
export const getCity = (id) => api.get(`/cities/${id}`);
export const getActivities = (params) => api.get('/activities', { params });
export const getActivity = (id) => api.get(`/activities/${id}`);
