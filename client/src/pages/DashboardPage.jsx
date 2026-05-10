import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageWrapper } from '../components/layout/Layout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Spinner } from '../components/common/Common';
import { formatCurrency, formatDate, getTripStatus } from '../utils/formatters';
import { Plane, Wallet, MapPin, Calendar, Globe2 } from 'lucide-react';

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentTrips, setRecentTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, tripsRes] = await Promise.all([
          api.get('/trips/stats'),
          api.get('/trips?limit=3')
        ]);
        setStats(statsRes.data);
        setRecentTrips(tripsRes.data.trips);
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Spinner size={48} dark />
    </div>
  );

  return (
    <PageWrapper>
      <div className="animate-fade-in">
        {/* Header Section */}
        <header style={{ marginBottom: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <p className="text-muted" style={{ marginBottom: 4, fontWeight: 500 }}>Welcome back,</p>
            <h1 className="heading-xl" style={{ color: 'var(--color-text)' }}>
              Hello, {user?.name.split(' ')[0]}! 👋
            </h1>
          </div>
          <Link to="/trips/create" className="btn btn-primary">
            <span>+</span> Start New Adventure
          </Link>
        </header>

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 24, marginBottom: 48 }}>
          <div className="card" style={{ background: 'var(--color-primary)', color: 'white', border: 'none' }}>
            <div style={{ marginBottom: 12, opacity: 0.9 }}><Plane size={28} /></div>
            <h3 style={{ fontSize: 32, fontWeight: 700 }}>{stats?.totalTrips || 0}</h3>
            <p style={{ opacity: 0.7, fontSize: 14, fontWeight: 600 }}>Total Journeys</p>
          </div>
          
          <div className="card">
            <div style={{ marginBottom: 12, color: 'var(--color-primary)' }}><Wallet size={28} /></div>
            <h3 style={{ fontSize: 28, fontWeight: 700, color: 'var(--color-text)' }}>
              {formatCurrency(stats?.totalBudget || 0)}
            </h3>
            <p className="text-muted" style={{ fontWeight: 600 }}>Total Planned Budget</p>
          </div>

          <div className="card">
            <div style={{ marginBottom: 12, color: 'var(--color-primary)' }}><MapPin size={28} /></div>
            <h3 style={{ fontSize: 32, fontWeight: 700 }}>{stats?.citiesVisited || 0}</h3>
            <p className="text-muted" style={{ fontWeight: 600 }}>Cities to Explore</p>
          </div>
        </div>

        {/* Recent Trips Section */}
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <h2 className="heading-md">Recent Itineraries</h2>
            <Link to="/trips" style={{ color: 'var(--color-primary)', fontWeight: 700, textDecoration: 'none', fontSize: 14 }}>
              View all trips →
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: 24 }}>
            {recentTrips.length > 0 ? (
              recentTrips.map(trip => (
                <div key={trip.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                  <div style={{ 
                    height: 180, 
                    background: trip.coverPhoto ? `url(${trip.coverPhoto}) center/cover` : `linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #6d28d9 100%)`,
                    position: 'relative'
                  }}>
                    <div style={{ 
                      position: 'absolute', top: 16, right: 16, 
                      background: 'rgba(255,255,255,0.9)', padding: '4px 12px', 
                      borderRadius: 20, fontSize: 11, fontWeight: 800, color: 'var(--color-primary-dark)',
                      textTransform: 'uppercase'
                    }}>
                      {getTripStatus(trip.startDate, trip.endDate)}
                    </div>
                  </div>
                  <div style={{ padding: 24 }}>
                    <h3 className="heading-md" style={{ marginBottom: 8 }}>{trip.name}</h3>
                    <p className="text-muted" style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Calendar size={14} /> {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
                        {formatCurrency(trip.totalBudget)}
                      </span>
                      <button 
                        onClick={() => navigate(`/trips/${trip.id}/view`)}
                        className="btn btn-secondary" 
                        style={{ padding: '8px 16px' }}
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="card" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px 20px', borderStyle: 'dashed' }}>
                <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'center', color: 'var(--color-muted)' }}><Globe2 size={48} strokeWidth={1} /></div>
                <h3 className="heading-md">No trips planned yet</h3>
                <p className="text-muted" style={{ marginBottom: 24 }}>Your next adventure is just a click away!</p>
                <Link to="/trips/create" className="btn btn-primary">Create Your First Trip</Link>
              </div>
            )}
          </div>
        </section>
      </div>
    </PageWrapper>
  );
};

export default DashboardPage;
