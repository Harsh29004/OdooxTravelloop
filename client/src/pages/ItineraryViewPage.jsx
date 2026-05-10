import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageWrapper } from '../components/layout/Layout';
import { Spinner, Badge, EmptyState } from '../components/common/Common';
import { getTrip, toggleShare } from '../services/tripService';
import { formatDate, formatDateRange, formatCurrency, activityTypeLabel, tripDuration } from '../utils/formatters';
import { useToast } from '../hooks/useToast';
import ToastContainer from '../components/common/Toast';

const ItineraryViewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toasts, toast } = useToast();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('timeline');
  const [shareUrl, setShareUrl] = useState('');

  useEffect(() => {
    getTrip(id).then(res => {
      setTrip(res.data.trip);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  const handleShare = async () => {
    try {
      const res = await toggleShare(id);
      setTrip(prev => ({ ...prev, isPublic: res.data.trip.isPublic, shareToken: res.data.trip.shareToken }));
      if (res.data.trip.isPublic) {
        const url = `${window.location.origin}/share/${res.data.trip.shareToken}`;
        setShareUrl(url);
        navigator.clipboard.writeText(url);
        toast.success('Share link copied to clipboard!');
      } else {
        toast.success('Sharing disabled');
      }
    } catch {
      toast.error('Failed to update sharing');
    }
  };

  const totalCost = trip?.stops?.reduce((sum, stop) =>
    sum + (stop.activities || []).reduce((s, sa) => s + parseFloat(sa.activity?.estimatedCost || 0), 0), 0) || 0;

  if (loading) return (
    <PageWrapper>
      <div style={{ textAlign: 'center', padding: 80 }}><Spinner size={40} dark /></div>
    </PageWrapper>
  );

  if (!trip) return (
    <PageWrapper>
      <EmptyState icon="🚫" title="Trip not found" action={<button className="btn btn-primary" onClick={() => navigate('/trips')}>Back to Trips</button>} />
    </PageWrapper>
  );

  // Build timeline: each day across entire trip
  const buildTimeline = () => {
    const days = [];
    const start = new Date(trip.startDate);
    const end = new Date(trip.endDate);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dayStr = d.toISOString().split('T')[0];
      const stop = trip.stops.find(s => {
        const arr = s.arrivalDate.split('T')[0];
        const dep = s.departureDate.split('T')[0];
        return dayStr >= arr && dayStr < dep;
      });
      const activities = stop
        ? (stop.activities || []).filter(sa => sa.scheduledDate?.split('T')[0] === dayStr)
        : [];
      days.push({ date: new Date(d), dayStr, stop, activities });
    }
    return days;
  };

  const timeline = buildTimeline();

  return (
    <PageWrapper>
      <ToastContainer toasts={toasts} />
      <div id="itinerary-view-page">
        {/* Header */}
        <div style={{
          background: trip.coverPhoto
            ? `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.7)), url(${trip.coverPhoto}) center/cover`
            : 'linear-gradient(135deg, #0F3D2E, #1D9E75)',
          borderRadius: 16,
          padding: '32px',
          color: 'white',
          marginBottom: 24,
          position: 'relative',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>{trip.name}</h1>
              <p style={{ opacity: 0.85, marginBottom: 6 }}>
                📅 {formatDateRange(trip.startDate, trip.endDate)} · {tripDuration(trip.startDate, trip.endDate)} days
              </p>
              <p style={{ opacity: 0.75, fontSize: 14 }}>
                🏙 {trip.stops?.length} {trip.stops?.length === 1 ? 'city' : 'cities'} · 💰 Est. {formatCurrency(totalCost)}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}
                onClick={handleShare}>
                {trip.isPublic ? '🔗 Unshare' : '🔗 Share'}
              </button>
              <button className="btn" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}
                onClick={() => navigate(`/trips/${id}/builder`)}>
                ✏️ Edit
              </button>
              <button className="btn" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}
                onClick={() => navigate(`/trips/${id}/budget`)}>
                💰 Budget
              </button>
            </div>
          </div>
        </div>

        {/* Quick links */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/trips/${id}/checklist`)}>☑ Checklist</button>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/trips/${id}/notes`)}>📝 Notes</button>
        </div>

        {/* View toggle */}
        <div style={{ display: 'flex', gap: 0, background: 'var(--color-bg)', borderRadius: 10, padding: 4, marginBottom: 24, alignSelf: 'flex-start', width: 'fit-content' }}>
          {['timeline', 'by-city'].map(v => (
            <button
              key={v}
              onClick={() => setViewMode(v)}
              style={{
                padding: '7px 18px',
                border: 'none',
                borderRadius: 8,
                fontWeight: 600,
                fontSize: 13,
                cursor: 'pointer',
                background: viewMode === v ? 'white' : 'transparent',
                color: viewMode === v ? 'var(--color-primary)' : 'var(--color-muted)',
                boxShadow: viewMode === v ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
              }}
            >
              {v === 'timeline' ? '📅 Timeline' : '🏙 By City'}
            </button>
          ))}
        </div>

        {/* Timeline view */}
        {viewMode === 'timeline' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {timeline.map((day, i) => (
              <div key={day.dayStr} style={{ display: 'flex', gap: 16 }}>
                {/* Day indicator */}
                <div style={{ width: 64, flexShrink: 0, textAlign: 'center' }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: '50%', margin: '0 auto',
                    background: day.stop ? 'var(--color-primary)' : 'var(--color-border)',
                    color: day.stop ? 'white' : 'var(--color-muted)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: 14,
                  }}>
                    {i + 1}
                  </div>
                  <p style={{ fontSize: 11, color: 'var(--color-muted)', marginTop: 4 }}>
                    {formatDate(day.date, 'EEE')}
                  </p>
                </div>

                {/* Day content */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: day.activities.length > 0 ? 10 : 0 }}>
                    <div>
                      <h4 style={{ fontWeight: 600, fontSize: 15 }}>
                        {formatDate(day.date, 'EEE, MMM d')}
                      </h4>
                      {day.stop && (
                        <p style={{ fontSize: 12, color: 'var(--color-primary)' }}>
                          📍 {day.stop.city?.name}, {day.stop.city?.country}
                        </p>
                      )}
                    </div>
                  </div>

                  {day.activities.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {day.activities
                        .sort((a, b) => (a.scheduledTime || '00:00').localeCompare(b.scheduledTime || '00:00'))
                        .map(sa => (
                        <div key={sa.id} style={{
                          background: 'white',
                          border: '1px solid var(--color-border)',
                          borderRadius: 10,
                          padding: '12px 16px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}>
                          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                            {sa.scheduledTime && (
                              <span style={{ fontSize: 12, color: 'var(--color-muted)', fontWeight: 600, minWidth: 40 }}>
                                {sa.scheduledTime}
                              </span>
                            )}
                            <div>
                              <span style={{ fontWeight: 500 }}>{sa.activity?.name}</span>
                              <span className={`badge type-${sa.activity?.type}`} style={{ marginLeft: 8, fontSize: 11 }}>
                                {activityTypeLabel(sa.activity?.type)}
                              </span>
                              <p style={{ fontSize: 12, color: 'var(--color-muted)' }}>
                                ⏱ {sa.activity?.durationHours}h
                              </p>
                            </div>
                          </div>
                          <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>
                            {formatCurrency(sa.activity?.estimatedCost)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{
                      background: 'white',
                      border: '1px dashed var(--color-border)',
                      borderRadius: 10,
                      padding: '12px 16px',
                      color: 'var(--color-muted)',
                      fontSize: 13,
                    }}>
                      No activities scheduled — free day! 🌴
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          // By city view
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {trip.stops?.map((stop, idx) => (
              <div key={stop.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div>
                    <h3 style={{ fontWeight: 600, fontSize: 18 }}>
                      <span style={{ color: 'var(--color-primary)', marginRight: 8 }}>{idx + 1}.</span>
                      {stop.city?.name}
                    </h3>
                    <p style={{ color: 'var(--color-muted)', fontSize: 13 }}>
                      {stop.city?.country} · {formatDateRange(stop.arrivalDate, stop.departureDate)}
                    </p>
                  </div>
                  {stop.city?.costIndex && (
                    <span style={{ fontSize: 13, color: 'var(--color-accent)', fontWeight: 500 }}>
                      ~{formatCurrency(stop.city.costIndex)}/day
                    </span>
                  )}
                </div>

                {stop.activities?.length > 0 ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
                    {stop.activities.map(sa => (
                      <div key={sa.id} style={{
                        border: '1px solid var(--color-border)',
                        borderRadius: 10,
                        padding: '12px',
                        background: 'var(--color-bg)',
                      }}>
                        <div className={`badge type-${sa.activity?.type}`} style={{ marginBottom: 6, fontSize: 11 }}>
                          {activityTypeLabel(sa.activity?.type)}
                        </div>
                        <p style={{ fontWeight: 500, fontSize: 14, marginBottom: 4 }}>{sa.activity?.name}</p>
                        <p style={{ fontSize: 12, color: 'var(--color-muted)' }}>
                          📅 {formatDate(sa.scheduledDate)} {sa.scheduledTime && `· 🕐 ${sa.scheduledTime}`}
                        </p>
                        <p style={{ fontWeight: 600, color: 'var(--color-primary)', fontSize: 14, marginTop: 6 }}>
                          {formatCurrency(sa.activity?.estimatedCost)}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--color-muted)', fontSize: 13, fontStyle: 'italic' }}>
                    No activities added for this city yet.
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Total cost */}
        <div className="card" style={{ marginTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--color-primary-light)', border: 'none' }}>
          <span style={{ fontWeight: 600, fontSize: 16 }}>Total Estimated Cost</span>
          <span style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-primary)' }}>
            {formatCurrency(totalCost)}
          </span>
        </div>
      </div>
    </PageWrapper>
  );
};

export default ItineraryViewPage;
