import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageWrapper } from '../components/layout/Layout';
import { EmptyState, Spinner, ConfirmModal, Badge } from '../components/common/Common';
import ToastContainer from '../components/common/Toast';
import { useToast } from '../hooks/useToast';
import { FormGroup } from '../components/common/Common';
import {
  getTrip, addStop, deleteStop, reorderStops,
  addStopActivity, removeStopActivity,
} from '../services/tripService';
import { getCities, getActivities } from '../services/cityService';
import { formatDate, formatDateRange, formatCurrency, activityTypeLabel } from '../utils/formatters';

// City Search Modal
const CitySearchModal = ({ tripId, trip, onClose, onAdd }) => {
  const [search, setSearch] = useState('');
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ cityId: '', arrivalDate: '', departureDate: '' });
  const [errors, setErrors] = useState({});
  const [adding, setAdding] = useState(false);
  const { toasts, toast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (search.length >= 1 || cities.length === 0) {
        setLoading(true);
        getCities({ search, limit: 12 }).then(res => {
          setCities(res.data.cities || []);
          setLoading(false);
        });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const selectCity = (city) => {
    setForm(prev => ({ ...prev, cityId: city.id, cityName: city.name }));
  };

  const validate = () => {
    const e = {};
    if (!form.cityId) e.cityId = 'Please select a city';
    if (!form.arrivalDate) e.arrivalDate = 'Arrival date is required';
    if (!form.departureDate) e.departureDate = 'Departure date is required';
    if (form.arrivalDate && form.departureDate && new Date(form.departureDate) <= new Date(form.arrivalDate)) {
      e.departureDate = 'Departure must be after arrival';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleAdd = async () => {
    if (!validate()) return;
    setAdding(true);
    try {
      const res = await addStop(tripId, {
        cityId: form.cityId,
        arrivalDate: form.arrivalDate,
        departureDate: form.departureDate,
      });
      onAdd(res.data.stop);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add stop');
    } finally {
      setAdding(false);
    }
  };

  const tripStart = trip?.startDate?.split('T')[0] || '';
  const tripEnd = trip?.endDate?.split('T')[0] || '';

  return (
    <div className="modal-overlay" onClick={onClose}>
      <ToastContainer toasts={toasts} />
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 560 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontWeight: 600 }}>Add City Stop</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--color-muted)' }}>×</button>
        </div>

        <input
          type="text"
          className="input"
          placeholder="Search cities..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ marginBottom: 12 }}
          autoFocus
        />

        <div style={{ maxHeight: 200, overflowY: 'auto', marginBottom: 16, borderRadius: 8, border: '1px solid var(--color-border)' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 20 }}><Spinner size={24} dark /></div>
          ) : cities.map(city => (
            <div
              key={city.id}
              onClick={() => selectCity(city)}
              style={{
                padding: '10px 14px',
                cursor: 'pointer',
                borderBottom: '1px solid var(--color-border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: form.cityId === city.id ? 'var(--color-primary-light)' : 'white',
                transition: 'background 0.1s',
              }}
              onMouseEnter={e => { if (form.cityId !== city.id) e.currentTarget.style.background = 'var(--color-bg)'; }}
              onMouseLeave={e => { if (form.cityId !== city.id) e.currentTarget.style.background = 'white'; }}
            >
              <div>
                <span style={{ fontWeight: 500, fontSize: 14 }}>{city.name}</span>
                <span style={{ fontSize: 12, color: 'var(--color-muted)', marginLeft: 8 }}>{city.country}</span>
              </div>
              {city.costIndex && (
                <span style={{ fontSize: 12, color: 'var(--color-accent)' }}>~{formatCurrency(city.costIndex)}/day</span>
              )}
            </div>
          ))}
        </div>

        {form.cityName && (
          <div style={{ background: 'var(--color-primary-light)', padding: '8px 12px', borderRadius: 8, marginBottom: 14, fontSize: 13, color: 'var(--color-primary)' }}>
            Selected: <strong>{form.cityName}</strong>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          <FormGroup label="Arrival Date" error={errors.arrivalDate} required>
            <input
              type="date"
              className={`input ${errors.arrivalDate ? 'error' : ''}`}
              value={form.arrivalDate}
              min={tripStart}
              max={tripEnd}
              onChange={e => { setForm(p => ({ ...p, arrivalDate: e.target.value })); setErrors(p => ({ ...p, arrivalDate: '' })); }}
            />
          </FormGroup>
          <FormGroup label="Departure Date" error={errors.departureDate} required>
            <input
              type="date"
              className={`input ${errors.departureDate ? 'error' : ''}`}
              value={form.departureDate}
              min={form.arrivalDate || tripStart}
              max={tripEnd}
              onChange={e => { setForm(p => ({ ...p, departureDate: e.target.value })); setErrors(p => ({ ...p, departureDate: '' })); }}
            />
          </FormGroup>
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleAdd} disabled={adding}>
            {adding ? <Spinner /> : '+ Add Stop'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Activity Search Modal
const ActivitySearchModal = ({ stop, onClose, onAdd }) => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');
  const [maxCost, setMaxCost] = useState('');
  const [form, setForm] = useState({ activityId: null, scheduledDate: '', scheduledTime: '' });
  const [adding, setAdding] = useState(false);
  const { toasts, toast } = useToast();

  const TYPES = ['sightseeing', 'food', 'adventure', 'culture', 'shopping'];

  useEffect(() => {
    if (!stop?.city?.id) return;
    setLoading(true);
    const params = { cityId: stop.city.id };
    if (typeFilter) params.type = typeFilter;
    if (maxCost) params.maxCost = maxCost;
    getActivities(params).then(res => {
      setActivities(res.data.activities || []);
      setLoading(false);
    });
  }, [stop, typeFilter, maxCost]);

  const handleAdd = async () => {
    if (!form.activityId) return;
    if (!form.scheduledDate) { toast.error('Please select a scheduled date'); return; }
    setAdding(true);
    try {
      const res = await addStopActivity(stop.id, {
        activityId: form.activityId,
        scheduledDate: form.scheduledDate,
        scheduledTime: form.scheduledTime || undefined,
      });
      onAdd(stop.id, res.data.activity);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add activity');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <ToastContainer toasts={toasts} />
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 600 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontWeight: 600 }}>Add Activity — {stop?.city?.name}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--color-muted)' }}>×</button>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
          <button
            className={`btn btn-sm ${!typeFilter ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setTypeFilter('')}
          >All</button>
          {TYPES.map(t => (
            <button
              key={t}
              className={`btn btn-sm ${typeFilter === t ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setTypeFilter(t)}
            >
              {activityTypeLabel(t)}
            </button>
          ))}
          <input
            type="number"
            className="input"
            placeholder="Max cost $"
            value={maxCost}
            onChange={e => setMaxCost(e.target.value)}
            style={{ width: 110, height: 32, padding: '0 10px', fontSize: 13 }}
          />
        </div>

        {/* Activity list */}
        <div style={{ maxHeight: 240, overflowY: 'auto', marginBottom: 14, borderRadius: 8, border: '1px solid var(--color-border)' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 20 }}><Spinner size={24} dark /></div>
          ) : activities.length > 0 ? activities.map(act => (
            <div
              key={act.id}
              onClick={() => setForm(p => ({ ...p, activityId: act.id, activityName: act.name }))}
              style={{
                padding: '10px 14px',
                cursor: 'pointer',
                borderBottom: '1px solid var(--color-border)',
                background: form.activityId === act.id ? 'var(--color-primary-light)' : 'white',
                transition: 'background 0.1s',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontWeight: 500, fontSize: 14 }}>{act.name}</span>
                  <span className={`badge type-${act.type}`} style={{ marginLeft: 8, fontSize: 11 }}>
                    {activityTypeLabel(act.type)}
                  </span>
                </div>
                <div style={{ textAlign: 'right', fontSize: 12 }}>
                  <div style={{ color: 'var(--color-primary)', fontWeight: 600 }}>{formatCurrency(act.estimatedCost)}</div>
                  <div style={{ color: 'var(--color-muted)' }}>{act.durationHours}h</div>
                </div>
              </div>
            </div>
          )) : (
            <div style={{ textAlign: 'center', padding: 20, color: 'var(--color-muted)', fontSize: 13 }}>
              No activities found
            </div>
          )}
        </div>

        {/* Schedule */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          <FormGroup label="Scheduled Date" required>
            <input
              type="date"
              className="input"
              value={form.scheduledDate}
              min={stop?.arrivalDate?.split('T')[0]}
              max={stop?.departureDate?.split('T')[0]}
              onChange={e => setForm(p => ({ ...p, scheduledDate: e.target.value }))}
            />
          </FormGroup>
          <FormGroup label="Time (optional)">
            <input
              type="time"
              className="input"
              value={form.scheduledTime}
              onChange={e => setForm(p => ({ ...p, scheduledTime: e.target.value }))}
            />
          </FormGroup>
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleAdd} disabled={adding || !form.activityId}>
            {adding ? <Spinner /> : '+ Add Activity'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Main Itinerary Builder Page ──
const ItineraryBuilderPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toasts, toast } = useToast();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCityModal, setShowCityModal] = useState(false);
  const [showActivityModal, setShowActivityModal] = useState(null);
  const [removeActivity, setRemoveActivity] = useState(null);

  const fetchTrip = useCallback(() => {
    getTrip(id).then(res => {
      setTrip(res.data.trip);
      setLoading(false);
    }).catch(() => {
      toast.error('Failed to load trip');
      setLoading(false);
    });
  }, [id]);

  useEffect(() => { fetchTrip(); }, [fetchTrip]);

  const handleStopAdded = (stop) => {
    setTrip(prev => ({
      ...prev,
      stops: [...(prev.stops || []), { ...stop, activities: [] }],
    }));
    toast.success(`${stop.city.name} added!`);
  };

  const handleDeleteStop = async (stop) => {
    try {
      await deleteStop(id, stop.id);
      setTrip(prev => ({ ...prev, stops: prev.stops.filter(s => s.id !== stop.id) }));
      toast.success('Stop removed');
    } catch {
      toast.error('Failed to remove stop');
    }
  };

  const handleActivityAdded = (stopId, activity) => {
    setTrip(prev => ({
      ...prev,
      stops: prev.stops.map(s => s.id === stopId
        ? { ...s, activities: [...(s.activities || []), activity] }
        : s),
    }));
  };

  const handleRemoveActivity = async () => {
    const { stopId, activityId } = removeActivity;
    try {
      await removeStopActivity(stopId, activityId);
      setTrip(prev => ({
        ...prev,
        stops: prev.stops.map(s => s.id === stopId
          ? { ...s, activities: s.activities.filter(a => a.activityId !== activityId) }
          : s),
      }));
      toast.success('Activity removed');
    } catch {
      toast.error('Failed to remove activity');
    }
    setRemoveActivity(null);
  };

  const moveStop = async (idx, dir) => {
    const stops = [...trip.stops];
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= stops.length) return;
    [stops[idx], stops[newIdx]] = [stops[newIdx], stops[idx]];
    const reordered = stops.map((s, i) => ({ ...s, orderIndex: i }));
    setTrip(prev => ({ ...prev, stops: reordered }));
    try {
      await reorderStops(id, reordered.map(s => ({ id: s.id, orderIndex: s.orderIndex })));
    } catch {
      toast.error('Failed to reorder stops');
      fetchTrip();
    }
  };

  const totalCost = trip?.stops?.reduce((sum, stop) =>
    sum + (stop.activities || []).reduce((s, sa) =>
      s + parseFloat(sa.activity?.estimatedCost || 0), 0), 0) || 0;

  if (loading) return (
    <PageWrapper>
      <div style={{ textAlign: 'center', padding: 80 }}><Spinner size={40} dark /></div>
    </PageWrapper>
  );

  return (
    <PageWrapper>
      <ToastContainer toasts={toasts} />

      <ConfirmModal
        isOpen={!!removeActivity}
        title="Remove Activity"
        message="Are you sure you want to remove this activity from the stop?"
        onConfirm={handleRemoveActivity}
        onCancel={() => setRemoveActivity(null)}
        confirmLabel="Remove"
      />

      {showCityModal && (
        <CitySearchModal
          tripId={id}
          trip={trip}
          onClose={() => setShowCityModal(false)}
          onAdd={handleStopAdded}
        />
      )}

      {showActivityModal && (
        <ActivitySearchModal
          stop={showActivityModal}
          onClose={() => setShowActivityModal(null)}
          onAdd={handleActivityAdded}
        />
      )}

      <div id="itinerary-builder-page">
        {/* Trip header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--color-muted)', marginBottom: 6 }}>
              <span onClick={() => navigate('/trips')} style={{ cursor: 'pointer', color: 'var(--color-primary)' }}>My Trips</span>
              <span>›</span>
              <span>Builder</span>
            </div>
            <h1 className="page-title">{trip?.name}</h1>
            <p className="page-subtitle">
              📅 {formatDateRange(trip?.startDate, trip?.endDate)} · {trip?.stops?.length || 0} cities
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {totalCost > 0 && (
              <div style={{ background: 'var(--color-primary-light)', padding: '8px 14px', borderRadius: 10, fontSize: 13, color: 'var(--color-primary)' }}>
                💰 Est. {formatCurrency(totalCost)}
              </div>
            )}
            <button
              className="btn btn-secondary"
              onClick={() => navigate(`/trips/${id}/view`)}
            >
              👁 View Itinerary
            </button>
            <button
              className="btn btn-primary"
              onClick={() => setShowCityModal(true)}
              id="btn-add-stop"
            >
              + Add City
            </button>
          </div>
        </div>

        {/* Stops */}
        {trip?.stops?.length === 0 ? (
          <EmptyState
            icon="🗺️"
            title="No cities added yet"
            description="Start building your itinerary by adding your first destination"
            action={<button className="btn btn-primary" onClick={() => setShowCityModal(true)}>+ Add First City</button>}
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {trip.stops.map((stop, idx) => (
              <div key={stop.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                {/* Stop header */}
                <div style={{
                  background: 'linear-gradient(135deg, var(--color-text), #374151)',
                  color: 'white',
                  padding: '14px 18px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: 8,
                      background: 'rgba(255,255,255,0.15)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 700, fontSize: 14,
                    }}>
                      {idx + 1}
                    </div>
                    <div>
                      <h3 style={{ fontWeight: 600, fontSize: 16 }}>{stop.city?.name}</h3>
                      <p style={{ fontSize: 12, opacity: 0.8 }}>
                        {stop.city?.country} · {formatDateRange(stop.arrivalDate, stop.departureDate)}
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        disabled={idx === 0}
                        onClick={() => moveStop(idx, -1)}
                        style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', borderRadius: 6, width: 28, height: 28, cursor: idx === 0 ? 'not-allowed' : 'pointer', opacity: idx === 0 ? 0.4 : 1 }}
                      >↑</button>
                      <button
                        disabled={idx === trip.stops.length - 1}
                        onClick={() => moveStop(idx, 1)}
                        style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', borderRadius: 6, width: 28, height: 28, cursor: idx === trip.stops.length - 1 ? 'not-allowed' : 'pointer', opacity: idx === trip.stops.length - 1 ? 0.4 : 1 }}
                      >↓</button>
                    </div>
                    <button
                      onClick={() => handleDeleteStop(stop)}
                      style={{ background: 'rgba(226,75,74,0.25)', border: 'none', color: 'white', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontSize: 13 }}
                    >
                      ✕ Remove
                    </button>
                  </div>
                </div>

                {/* Activities */}
                <div style={{ padding: '16px 18px' }}>
                  {stop.activities?.length === 0 ? (
                    <p style={{ color: 'var(--color-muted)', fontSize: 13, fontStyle: 'italic', marginBottom: 12 }}>
                      No activities added yet. Add some to build your day!
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                      {stop.activities.map(sa => (
                        <div key={sa.id} style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '10px 14px',
                          background: 'var(--color-bg)',
                          borderRadius: 8,
                          border: '1px solid var(--color-border)',
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div>
                              <span style={{ fontWeight: 500, fontSize: 14 }}>{sa.activity?.name}</span>
                              <span className={`badge type-${sa.activity?.type}`} style={{ marginLeft: 8, fontSize: 11 }}>
                                {activityTypeLabel(sa.activity?.type)}
                              </span>
                            </div>
                            <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>
                              {sa.scheduledTime && `🕐 ${sa.scheduledTime}`}
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <span style={{ fontWeight: 600, color: 'var(--color-primary)', fontSize: 14 }}>
                              {formatCurrency(sa.activity?.estimatedCost)}
                            </span>
                            <button
                              onClick={() => setRemoveActivity({ stopId: stop.id, activityId: sa.activity.id })}
                              style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}
                            >✕</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setShowActivityModal(stop)}
                    id={`btn-add-activity-${stop.id}`}
                  >
                    + Add Activity
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageWrapper>
  );
};

export default ItineraryBuilderPage;
