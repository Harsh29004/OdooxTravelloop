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
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Calendar, Wallet, Eye, Map, Clock, X } from 'lucide-react';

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
          autoComplete="off"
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
                background: form.cityId === city.id ? 'rgba(79,70,229,0.2)' : 'transparent',
                borderLeft: form.cityId === city.id ? '3px solid #7c3aed' : '3px solid transparent',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { if (form.cityId !== city.id) e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
              onMouseLeave={e => { if (form.cityId !== city.id) e.currentTarget.style.background = 'transparent'; }}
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
          <div style={{ background: 'rgba(79,70,229,0.15)', border: '1px solid rgba(109,40,217,0.4)', padding: '8px 12px', borderRadius: 8, marginBottom: 14, fontSize: 13, color: '#a78bfa', display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ opacity: 0.7 }}>✓</span> Selected: <strong style={{ color: 'white' }}>{form.cityName}</strong>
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
                background: form.activityId === act.id ? 'rgba(79,70,229,0.2)' : 'transparent',
                borderLeft: form.activityId === act.id ? '3px solid #7c3aed' : '3px solid transparent',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { if (form.activityId !== act.id) e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
              onMouseLeave={e => { if (form.activityId !== act.id) e.currentTarget.style.background = 'transparent'; }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {act.imageUrl && (
                      <img src={act.imageUrl} alt="" style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover' }} />
                    )}
                    <div>
                      <div style={{ fontWeight: 500, fontSize: 14 }}>{act.name}</div>
                      <div className={`badge type-${act.type}`} style={{ fontSize: 11, marginTop: 4, display: 'inline-block' }}>
                        {activityTypeLabel(act.type)}
                      </div>
                    </div>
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

  const onDragEnd = async (result) => {
    if (!result.destination) return;
    const sourceIdx = result.source.index;
    const destIdx = result.destination.index;
    if (sourceIdx === destIdx) return;

    const stops = Array.from(trip.stops);
    const [moved] = stops.splice(sourceIdx, 1);
    stops.splice(destIdx, 0, moved);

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
            <p className="page-subtitle" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Calendar size={14} /> {formatDateRange(trip?.startDate, trip?.endDate)} · {trip?.stops?.length || 0} cities
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {totalCost > 0 && (
              <div style={{ background: 'var(--color-primary-light)', padding: '8px 14px', borderRadius: 10, fontSize: 13, color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Wallet size={14} /> Est. {formatCurrency(totalCost)}
              </div>
            )}
            <button
              className="btn btn-secondary"
              onClick={() => navigate(`/trips/${id}/view`)}
            >
              <Eye size={14} /> View Itinerary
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
            icon={<Map size={40} strokeWidth={1} />}
            title="No cities added yet"
            description="Start building your itinerary by adding your first destination"
            action={<button className="btn btn-primary" onClick={() => setShowCityModal(true)}>+ Add First City</button>}
          />
        ) : (
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="stops-list">
              {(provided) => (
                <div 
                  {...provided.droppableProps} 
                  ref={provided.innerRef}
                  style={{ display: 'flex', flexDirection: 'column', gap: 20 }}
                >
                  {trip.stops.map((stop, idx) => (
                    <Draggable key={stop.id.toString()} draggableId={stop.id.toString()} index={idx}>
                      {(provided, snapshot) => (
                        <div 
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className="card" 
                          style={{ 
                            padding: 0, 
                            overflow: 'hidden',
                            ...provided.draggableProps.style,
                            boxShadow: snapshot.isDragging ? '0 10px 25px rgba(0,0,0,0.1)' : undefined
                          }}
                        >
                          {/* Stop header - Premium gradient card */}
                          <div style={{
                            background: stop.city?.imageUrl
                              ? `linear-gradient(135deg, rgba(79,70,229,0.85) 0%, rgba(109,40,217,0.75) 100%), url(${stop.city.imageUrl}) center/cover no-repeat`
                              : `linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #6d28d9 100%)`,
                            color: 'white',
                            padding: '18px 20px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            position: 'relative',
                            overflow: 'hidden',
                          }}>
                            {/* Radial glow overlay */}
                            <div style={{
                              position: 'absolute', inset: 0,
                              background: 'radial-gradient(ellipse at 20% 50%, rgba(255,255,255,0.08) 0%, transparent 60%)',
                              pointerEvents: 'none',
                            }} />
                            <div style={{ display: 'flex', alignItems: 'center', gap: 14, position: 'relative' }}>
                              {/* Glowing index badge */}
                              <div style={{
                                width: 36, height: 36, borderRadius: 10,
                                background: 'rgba(255,255,255,0.18)',
                                backdropFilter: 'blur(8px)',
                                border: '1px solid rgba(255,255,255,0.3)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontWeight: 700, fontSize: 15,
                                boxShadow: '0 0 12px rgba(255,255,255,0.15)',
                                flexShrink: 0,
                              }}>
                                {idx + 1}
                              </div>
                              <div>
                                <h3 style={{ fontWeight: 700, fontSize: 17, letterSpacing: '-0.01em', textShadow: '0 1px 4px rgba(0,0,0,0.3)' }}>{stop.city?.name}</h3>
                                <p style={{ fontSize: 12, opacity: 0.85, marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                                  <span style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 4, padding: '1px 6px', fontSize: 11 }}>{stop.city?.country}</span>
                                  <span style={{ opacity: 0.6 }}>·</span>
                                  {formatDateRange(stop.arrivalDate, stop.departureDate)}
                                </p>
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: 8, alignItems: 'center', position: 'relative' }}>
                              <div
                                {...provided.dragHandleProps}
                                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.6)', padding: '6px', cursor: 'grab', borderRadius: 6, background: 'rgba(255,255,255,0.08)' }}
                                title="Drag to reorder"
                              >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
                              </div>
                              <button
                                onClick={() => handleDeleteStop(stop)}
                                style={{ background: 'rgba(239,68,68,0.25)', backdropFilter: 'blur(4px)', border: '1px solid rgba(239,68,68,0.4)', color: 'white', borderRadius: 8, padding: '5px 12px', cursor: 'pointer', fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 5, transition: 'background 0.2s' }}
                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.45)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.25)'}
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
                                      {sa.activity?.imageUrl && (
                                        <img src={sa.activity.imageUrl} alt="" style={{ width: 40, height: 40, borderRadius: 6, objectFit: 'cover' }} />
                                      )}
                                      <div>
                                        <span style={{ fontWeight: 500, fontSize: 14, display: 'block' }}>{sa.activity?.name}</span>
                                        <span className={`badge type-${sa.activity?.type}`} style={{ fontSize: 11, marginTop: 4, display: 'inline-block' }}>
                                          {activityTypeLabel(sa.activity?.type)}
                                        </span>
                                      </div>
                                      <div style={{ fontSize: 12, color: 'var(--color-muted)', marginLeft: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
                                        {sa.scheduledTime && <><Clock size={12} /> {sa.scheduledTime}</>}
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
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        )}
      </div>
    </PageWrapper>
  );
};

export default ItineraryBuilderPage;
