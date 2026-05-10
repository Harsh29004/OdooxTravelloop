import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Spinner, EmptyState } from '../components/common/Common';
import { getSharedTrip } from '../services/tripService';
import { formatDateRange, formatCurrency, activityTypeLabel, tripDuration, formatDate } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';

const SharedItineraryPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    getSharedTrip(token).then(res => {
      setTrip(res.data.trip);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [token]);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const totalCost = trip?.stops?.reduce((sum, stop) =>
    sum + (stop.activities || []).reduce((s, sa) => s + parseFloat(sa.activity?.estimatedCost || 0), 0), 0) || 0;

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
      <Spinner size={40} dark />
    </div>
  );

  if (!trip) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: 16 }}>
      <div style={{ fontSize: 48 }}>🔒</div>
      <h2>Trip not found or not public</h2>
      <Link to="/" className="btn btn-primary">Go Home</Link>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      {/* Navbar */}
      <div style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)', padding: '14px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/dashboard" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 20 }}>🌍</span>
          <span style={{ fontWeight: 700, color: 'var(--color-primary)', fontSize: 16 }}>Traveloop</span>
        </Link>
        {isAuthenticated ? (
          <Link to="/trips/create" className="btn btn-primary btn-sm">Copy This Trip</Link>
        ) : (
          <Link to="/auth" className="btn btn-primary btn-sm">Plan Your Own Trip →</Link>
        )}
      </div>

      <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 20px' }}>
        {/* Trip header */}
        <div style={{
          background: trip.coverPhoto
            ? `linear-gradient(135deg, rgba(79,70,229,0.7) 0%, rgba(109,40,217,0.6) 100%), url(${trip.coverPhoto}) center/cover`
            : 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #6d28d9 100%)',
          borderRadius: 16,
          padding: '32px',
          color: 'white',
          marginBottom: 24,
          overflow: 'hidden',
          position: 'relative',
        }}>
          <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 8 }}>
            Shared by {trip.user?.name}
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 10 }}>{trip.name}</h1>
          <p style={{ opacity: 0.85 }}>
            📅 {formatDateRange(trip.startDate, trip.endDate)} · {tripDuration(trip.startDate, trip.endDate)} days
          </p>
          {trip.description && (
            <p style={{ marginTop: 10, opacity: 0.8, fontSize: 14, lineHeight: 1.6 }}>{trip.description}</p>
          )}
        </div>

        {/* Share actions */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
          <button className="btn btn-secondary btn-sm" onClick={copyLink}>
            {copied ? '✓ Copied!' : '🔗 Copy Link'}
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`Check out my trip: ${window.location.href}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm"
          >
            📱 Share on WhatsApp
          </a>
        </div>

        {/* Stops */}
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
              </div>

              {stop.activities?.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {stop.activities.map(sa => (
                    <div key={sa.id} style={{
                      background: 'var(--color-bg)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 10,
                      padding: '12px 14px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}>
                      <div>
                        <span style={{ fontWeight: 500, fontSize: 14 }}>{sa.activity?.name}</span>
                        <span className={`badge type-${sa.activity?.type}`} style={{ marginLeft: 8, fontSize: 11 }}>
                          {activityTypeLabel(sa.activity?.type)}
                        </span>
                        {sa.scheduledTime && (
                          <span style={{ fontSize: 12, color: 'var(--color-muted)', marginLeft: 8 }}>🕐 {sa.scheduledTime}</span>
                        )}
                      </div>
                      <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>
                        {formatCurrency(sa.activity?.estimatedCost)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--color-muted)', fontSize: 13, fontStyle: 'italic' }}>No activities added</p>
              )}
            </div>
          ))}
        </div>

        {/* Total & CTA */}
        <div className="card" style={{ marginTop: 24, textAlign: 'center', background: 'var(--color-primary-light)', border: 'none' }}>
          <p style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-primary)', marginBottom: 8 }}>
            Total Estimated Cost: {formatCurrency(totalCost)}
          </p>
          <p style={{ color: 'var(--color-muted)', marginBottom: 16, fontSize: 14 }}>
            Want to plan your own trip like this?
          </p>
          <Link to="/auth" className="btn btn-primary">
            🌍 Start Planning Free →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SharedItineraryPage;
