import api from './api';

export const signup = (data) => api.post('/auth/signup', data);
export const login = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');
export const forgotPassword = (email) => api.post('/auth/forgot-password', { email });
export const updateProfile = (data) => {
  const formData = new FormData();
  Object.entries(data).forEach(([k, v]) => { if (v !== undefined) formData.append(k, v); });
  return api.put('/auth/profile', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
};
export const deleteAccount = () => api.delete('/auth/account');
