import { format, formatDistanceToNow, differenceInDays, isAfter, isBefore, isToday } from 'date-fns';

export const formatDate = (date, fmt = 'MMM d, yyyy') => {
  if (!date) return '';
  return format(new Date(date), fmt);
};

export const formatDateRange = (start, end) => {
  if (!start || !end) return '';
  const s = new Date(start);
  const e = new Date(end);
  if (s.getFullYear() === e.getFullYear()) {
    return `${format(s, 'MMM d')} – ${format(e, 'MMM d, yyyy')}`;
  }
  return `${format(s, 'MMM d, yyyy')} – ${format(e, 'MMM d, yyyy')}`;
};

export const formatRelative = (date) => {
  if (!date) return '';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const tripDuration = (start, end) => {
  if (!start || !end) return 0;
  return differenceInDays(new Date(end), new Date(start));
};

export const getTripStatus = (start, end) => {
  const now = new Date();
  const s = new Date(start);
  const e = new Date(end);
  if (isBefore(e, now)) return 'completed';
  if (isAfter(s, now)) return 'upcoming';
  return 'ongoing';
};

export const formatCurrency = (amount, currency = 'USD') => {
  if (amount === null || amount === undefined) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(parseFloat(amount));
};

export const formatDuration = (hours) => {
  const h = parseFloat(hours);
  if (h < 1) return `${Math.round(h * 60)}m`;
  if (h === Math.floor(h)) return `${h}h`;
  const wholePart = Math.floor(h);
  const minPart = Math.round((h - wholePart) * 60);
  return `${wholePart}h ${minPart}m`;
};

export const activityTypeLabel = (type) => {
  const map = {
    sightseeing: 'Sightseeing',
    food: 'Food & Drink',
    adventure: 'Adventure',
    culture: 'Culture',
    shopping: 'Shopping',
  };
  return map[type] || type;
};

export const expenseCategoryLabel = (cat) => {
  const map = {
    transport: 'Transport',
    stay: 'Stay',
    food: 'Food',
    activity: 'Activities',
    other: 'Other',
  };
  return map[cat] || cat;
};

export const checklistCategoryLabel = (cat) => {
  const map = {
    clothing: 'Clothing',
    documents: 'Documents',
    electronics: 'Electronics',
    toiletries: 'Toiletries',
    other: 'Other',
  };
  return map[cat] || cat;
};
