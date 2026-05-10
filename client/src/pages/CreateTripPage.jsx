import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageWrapper } from '../components/layout/Layout';
import { FormGroup, Spinner } from '../components/common/Common';
import { useToast } from '../hooks/useToast';
import { useValidation } from '../hooks/useValidation';
import ToastContainer from '../components/common/Toast';
import { createTrip } from '../services/tripService';
import { validateTripName, validateStartDate, validateEndDate, validateBudget } from '../utils/validators';
import { tripDuration } from '../utils/formatters';
import { Plane, Calendar } from 'lucide-react';

const CreateTripPage = () => {
  const navigate = useNavigate();
  const { toasts, toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', startDate: '', endDate: '', description: '',
    totalBudget: '', coverPhoto: null,
  });
  const [preview, setPreview] = useState(null);

  const rules = {
    name: (v) => validateTripName(v),
    startDate: (v) => validateStartDate(v),
    endDate: (v) => validateEndDate(v, form.startDate),
    description: (v) => v && v.length > 1000 ? 'Description must not exceed 1000 characters' : null,
    totalBudget: (v) => validateBudget(v),
  };

  const { errors, validate, clearError } = useValidation(rules);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'coverPhoto' && files?.[0]) {
      setForm(prev => ({ ...prev, coverPhoto: files[0] }));
      setPreview(URL.createObjectURL(files[0]));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
    clearError(name);
  };

  const today = new Date().toISOString().split('T')[0];
  const duration = form.startDate && form.endDate ? tripDuration(form.startDate, form.endDate) : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate(form)) return;
    setLoading(true);

    try {
      const data = {
        name: form.name,
        startDate: form.startDate,
        endDate: form.endDate,
        description: form.description || undefined,
        totalBudget: form.totalBudget || undefined,
        coverPhoto: form.coverPhoto || undefined,
      };
      const res = await createTrip(data);
      toast.success('Trip created!');
      navigate(`/trips/${res.data.trip.id}/builder`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create trip');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageWrapper>
      <ToastContainer toasts={toasts} />
      <div id="create-trip-page" style={{ maxWidth: 600, margin: '0 auto' }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--color-muted)', marginBottom: 20 }}>
          <span onClick={() => navigate('/trips')} style={{ cursor: 'pointer', color: 'var(--color-primary)' }}>My Trips</span>
          <span>›</span>
          <span>Create Trip</span>
        </div>

        <div className="page-header">
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Plane size={28} /> Create New Trip
          </h1>
          <p className="page-subtitle">Plan your next adventure — add cities and activities next</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Trip name */}
            <FormGroup label="Trip Name" htmlFor="trip-name" error={errors.name} required>
              <input
                id="trip-name"
                name="name"
                type="text"
                className={`input ${errors.name ? 'error' : ''}`}
                placeholder="e.g. European Summer 2025"
                autoComplete="off"
                value={form.name}
                onChange={handleChange}
              />
            </FormGroup>

            {/* Dates */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <FormGroup label="Start Date" htmlFor="start-date" error={errors.startDate} required>
                <input
                  id="start-date"
                  name="startDate"
                  type="date"
                  className={`input ${errors.startDate ? 'error' : ''}`}
                  min={today}
                  value={form.startDate}
                  onChange={handleChange}
                />
              </FormGroup>
              <FormGroup
                label="End Date"
                htmlFor="end-date"
                error={errors.endDate}
                required
                hint={duration !== null && duration > 0 ? `${duration} days` : undefined}
              >
                <input
                  id="end-date"
                  name="endDate"
                  type="date"
                  className={`input ${errors.endDate ? 'error' : ''}`}
                  min={form.startDate || today}
                  disabled={!form.startDate}
                  value={form.endDate}
                  onChange={handleChange}
                />
              </FormGroup>
            </div>

            {/* Duration display */}
            {duration !== null && duration > 0 && (
              <div style={{
                background: 'var(--color-primary-light)',
                borderRadius: 10,
                padding: '10px 14px',
                fontSize: 13,
                color: 'var(--color-primary)',
                fontWeight: 500,
                marginTop: -8,
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}>
                <Calendar size={14} /> Trip duration: <strong>{duration} {duration === 1 ? 'day' : 'days'}</strong>
              </div>
            )}

            {/* Description */}
            <FormGroup
              label="Description"
              htmlFor="description"
              error={errors.description}
              hint={`${form.description.length}/1000 characters`}
            >
              <textarea
                id="description"
                name="description"
                className={`input ${errors.description ? 'error' : ''}`}
                placeholder="Describe your trip, goals, or special notes..."
                autoComplete="off"
                value={form.description}
                onChange={handleChange}
                maxLength={1000}
                rows={3}
              />
            </FormGroup>

            {/* Total budget */}
            <FormGroup label="Total Budget (USD)" htmlFor="budget" error={errors.totalBudget} hint="Optional — used for budget tracking">
              <input
                id="budget"
                name="totalBudget"
                type="number"
                className={`input ${errors.totalBudget ? 'error' : ''}`}
                placeholder="e.g. 3000"
                min="0"
                step="1"
                autoComplete="off"
                value={form.totalBudget}
                onChange={handleChange}
              />
            </FormGroup>

            {/* Cover photo */}
            <FormGroup label="Cover Photo" htmlFor="cover-photo" hint="JPEG or PNG, max 5MB">
              {preview && (
                <div style={{ marginBottom: 10, borderRadius: 10, overflow: 'hidden', height: 140 }}>
                  <img src={preview} alt="Cover preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}
              <input
                id="cover-photo"
                name="coverPhoto"
                type="file"
                accept="image/*"
                onChange={handleChange}
                style={{ fontSize: 13 }}
              />
            </FormGroup>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', paddingTop: 8 }}>
              <button type="button" className="btn btn-ghost" onClick={() => navigate('/trips')} disabled={loading}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading} id="btn-create-trip">
                {loading ? <><Spinner /> Creating...</> : <><Plane size={16} /> Create Trip</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </PageWrapper>
  );
};

export default CreateTripPage;
