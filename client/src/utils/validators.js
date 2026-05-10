// Frontend validation utilities

export const validateName = (name) => {
  if (!name || name.trim().length < 2) return 'Name must be at least 2 characters';
  if (name.trim().length > 100) return 'Name must not exceed 100 characters';
  if (!/^[a-zA-Z\s]+$/.test(name.trim())) return 'Name can only contain letters and spaces';
  return null;
};

export const validateEmail = (email) => {
  if (!email || !email.trim()) return 'Email is required';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) return 'Please enter a valid email address';
  if (email.length > 255) return 'Email must not exceed 255 characters';
  return null;
};

export const validatePassword = (password) => {
  if (!password) return 'Password is required';
  if (password.length < 8) return 'Password must be at least 8 characters';
  return null;
};

export const validateConfirmPassword = (password, confirm) => {
  if (!confirm) return 'Please confirm your password';
  if (password !== confirm) return 'Passwords do not match';
  return null;
};

export const validateTripName = (name) => {
  if (!name || name.trim().length < 2) return 'Trip name must be at least 2 characters';
  if (name.trim().length > 200) return 'Trip name must not exceed 200 characters';
  return null;
};

export const validateDate = (date, label = 'Date') => {
  if (!date) return `${label} is required`;
  if (isNaN(new Date(date).getTime())) return `${label} must be a valid date`;
  return null;
};

export const validateStartDate = (date) => {
  const err = validateDate(date, 'Start date');
  if (err) return err;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (new Date(date) < today) return 'Start date must be today or in the future';
  return null;
};

export const validateEndDate = (endDate, startDate) => {
  const err = validateDate(endDate, 'End date');
  if (err) return err;
  if (startDate && new Date(endDate) <= new Date(startDate)) {
    return 'End date must be after start date';
  }
  return null;
};

export const validateBudget = (budget) => {
  if (!budget) return null; // optional
  if (isNaN(parseFloat(budget)) || parseFloat(budget) < 0) return 'Budget must be a positive number';
  return null;
};

export const validateRequired = (value, label = 'This field') => {
  if (!value || (typeof value === 'string' && !value.trim())) return `${label} is required`;
  return null;
};

export const getPasswordStrength = (password) => {
  if (!password) return { score: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const levels = [
    { label: '', color: '' },
    { label: 'Weak', color: '#E24B4A' },
    { label: 'Fair', color: '#EF9F27' },
    { label: 'Good', color: '#3B82F6' },
    { label: 'Strong', color: '#1D9E75' },
    { label: 'Very Strong', color: '#1D9E75' },
  ];
  return { score, ...levels[Math.min(score, 5)] };
};
