import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getTrips } from '../services/tripService';
import { getCities } from '../services/cityService';
import { PageWrapper } from '../components/layout/Layout';
import { EmptyState, Spinner } from '../components/common/Common';
import { formatDateRange, getTripStatus, formatCurrency, tripDuration } from '../utils/formatters';

const GREETINGS = ['Good morning', 'Good afternoon', 'Good evening'];

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return GREETINGS[0];
  if (h < 17) return GREETINGS[1];
  return GREETINGS[2];
};

const TripCard = ({ trip }) => {
  const navigate = useNavigate();
  const status = getTripStatus(trip.startDate, trip.endDate);
  const statusColors = { upcoming: 'status-upcoming', ongoing: 'status-ongoing', completed: 'status-completed' };
  const primaryCity = trip.stops?.[0]?.city?.name;

  return (
    <div
      className="card"
      style={{ cursor: 'pointer', transition: 'transform 0.15s, box-shadow 0.15s', padding: 0, overflow: 'hidden' }}
      onClick={() => navigate(`/trips/${trip.id}/view`)}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
    >
      {/* Cover photo or gradient */}
      <div style={{
        height: 100,
        background: trip.coverPhoto
          ? `url(${trip.coverPhoto}) center/cover no-repeat`
          : 'linear-gradient(135deg, #1D9E75, #185FA5)',
        position: 'relative',
      }}>
        <span className={`badge ${statusColors[status]}`} style={{ position: 'absolute', top: 10, right: 10 }}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      </div>
      <div style={{ padding: '14px 16px' }}>
        <h3 style={{ fontWeight: 600, fontSize: 15, marginBottom: 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {trip.name}
        </h3>
        <p style={{ fontSize: 12, color: 'var(--color-muted)', marginBottom: 6 }}>
          {formatDateRange(trip.startDate, trip.endDate)} · {tripDuration(trip.startDate, trip.endDate)} days
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--color-muted)' }}>
            🏙 {trip._count?.stops || 0} {trip._count?.stops === 1 ? 'city' : 'cities'}
            {primaryCity && ` · ${primaryCity}`}
          </span>
          {trip.totalBudget && (
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-primary)' }}>
              {formatCurrency(trip.totalBudget)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

const CityCard = ({ city }) => (
  <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '14px 16px' }}>
    <div style={{
      width: 50, height: 50, borderRadius: 10, flexShrink: 0,
      background: 'linear-gradient(135deg, var(--color-primary-light), #EEF4FF)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22,
    }}>🏙</div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <p style={{ fontWeight: 600, fontSize: 14 }}>{city.name}</p>
      <p style={{ fontSize: 12, color: 'var(--color-muted)' }}>{city.country}</p>
      {city.costIndex && (
        <p style={{ fontSize: 11, color: 'var(--color-accent)', fontWeight: 500 }}>
          ~{formatCurrency(city.costIndex)}/day
        </p>
      )}
    </div>
    <div style={{ fontSize: 11, color: 'var(--color-muted)', textAlign: 'right' }}>
      ⭐ {city.popularityScore}
    </div>
  </div>
);

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [cities, setCities] = useState([]);
  const [loadingTrips, setLoadingTrips] = useState(true);
  const [loadingCities, setLoadingCities] = useState(true);

  useEffect(() => {
    getTrips().then(res => {
      setTrips(res.data.trips || []);
      setLoadingTrips(false);
    }).catch(() => setLoadingTrips(false));

    getCities({ sort: 'popularity', limit: 6 }).then(res => {
      setCities(res.data.cities || []);
      setLoadingCities(false);
    }).catch(() => setLoadingCities(false));
  }, []);

  const upcoming = trips.filter(t => getTripStatus(t.startDate, t.endDate) !== 'completed');
  const recentTrips = trips.slice(0, 3);
  const totalBudget = trips.reduce((s, t) => s + (parseFloat(t.totalBudget) || 0), 0);

  return (
    <PageWrapper>
      <div id="dashboard-page">
        {/* Welcome banner */}
        <div style={{
          background: 'linear-gradient(135deg, #0F3D2E 0%, #1D9E75 60%, #185FA5 100%)',
          borderRadius: 16,
          padding: '28px 32px',
          marginBottom: 28,
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', right: -20, top: -20, fontSize: 100, opacity: 0.1 }}>🌍</div>
          <p style={{ fontSize: 14, opacity: 0.85, marginBottom: 4 }}>{getGreeting()},</p>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 12 }}>{user?.name?.split(' ')[0]}! 👋</h1>
          <p style={{ fontSize: 14, opacity: 0.8, marginBottom: 20 }}>
            {upcoming.length > 0
              ? `You have ${upcoming.length} upcoming ${upcoming.length === 1 ? 'trip' : 'trips'}. Ready to explore?`
              : 'No upcoming trips. Time to plan your next adventure!'}
          </p>
          <button
            className="btn"
            style={{ background: 'white', color: 'var(--color-primary)', fontWeight: 600 }}
            onClick={() => navigate('/trips/create')}
            id="btn-plan-new-trip"
          >
            ✈️ Plan New Trip
          </button>
        </div>

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 16, marginBottom: 28 }}>
          <div className="stat-card">
            <div style={{ fontSize: 24 }}>✈️</div>
            <div className="stat-value">{trips.length}</div>
            <div className="stat-label">Total Trips</div>
          </div>
          <div className="stat-card">
            <div style={{ fontSize: 24 }}>📅</div>
            <div className="stat-value">{upcoming.length}</div>
            <div className="stat-label">Upcoming</div>
          </div>
          <div className="stat-card">
            <div style={{ fontSize: 24 }}>💰</div>
            <div className="stat-value">{formatCurrency(totalBudget)}</div>
            <div className="stat-label">Total Budget</div>
          </div>
          <div className="stat-card">
            <div style={{ fontSize: 24 }}>🏙</div>
            <div className="stat-value">{trips.reduce((s, t) => s + (t._count?.stops || 0), 0)}</div>
            <div className="stat-label">Cities Visited</div>
          </div>
        </div>

        {/* Recent trips */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 18, fontWeight: 600 }}>Recent Trips</h2>
            <Link to="/trips" style={{ fontSize: 13, color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 500 }}>
              View all →
            </Link>
          </div>
          {loadingTrips ? (
            <div style={{ textAlign: 'center', padding: 40 }}><Spinner size={32} dark /></div>
          ) : recentTrips.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
              {recentTrips.map(trip => <TripCard key={trip.id} trip={trip} />)}
            </div>
          ) : (
            <EmptyState
              icon="✈️"
              title="No trips yet"
              description="Create your first trip and start planning your adventure!"
              action={<button className="btn btn-primary" onClick={() => navigate('/trips/create')}>Create Trip</button>}
            />
          )}
        </div>

        {/* Recommended cities */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 18, fontWeight: 600 }}>🔥 Popular Destinations</h2>
          </div>
          {loadingCities ? (
            <div style={{ textAlign: 'center', padding: 40 }}><Spinner size={32} dark /></div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
              {cities.map(city => <CityCard key={city.id} city={city} />)}
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};

export default DashboardPage;
