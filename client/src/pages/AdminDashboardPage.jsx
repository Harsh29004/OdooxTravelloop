import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageWrapper } from '../components/layout/Layout';
import { Spinner, EmptyState } from '../components/common/Common';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { formatDate, formatCurrency } from '../utils/formatters';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Shield, Users, Plane, MapPin, Target, Flame, BarChart2 } from 'lucide-react';

const AdminDashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.isAdmin) {
      navigate('/dashboard');
      return;
    }
    api.get('/admin/stats').then(res => {
      setData(res.data);
      setLoading(false);
    }).catch(() => {
      navigate('/dashboard');
    });
  }, [user, navigate]);

  if (!user?.isAdmin) return null;

  if (loading) return (
    <PageWrapper>
      <div style={{ textAlign: 'center', padding: 80 }}><Spinner size={40} dark /></div>
    </PageWrapper>
  );

  return (
    <PageWrapper>
      <div id="admin-dashboard">
        <div className="page-header">
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Shield size={28} /> Admin Dashboard
          </h1>
          <p className="page-subtitle">Platform overview and management</p>
        </div>

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 28 }}>
          {[
            { icon: <Users size={24} />, label: 'Users', value: data?.stats?.users },
            { icon: <Plane size={24} />, label: 'Trips', value: data?.stats?.trips },
            { icon: <MapPin size={24} />, label: 'Cities', value: data?.stats?.cities },
            { icon: <Target size={24} />, label: 'Activities', value: data?.stats?.activities },
          ].map(s => (
            <div key={s.label} className="stat-card" style={{ padding: 24, background: 'var(--color-bg)', borderRadius: 12, border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ color: 'var(--color-primary)', marginBottom: 12 }}>{s.icon}</div>
              <div className="stat-value" style={{ fontSize: 32, fontWeight: 700, lineHeight: 1 }}>{s.value?.toLocaleString() ?? '—'}</div>
              <div className="stat-label" style={{ fontSize: 13, color: 'var(--color-muted)', marginTop: 8, fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Top cities */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
          <div className="card">
            <h3 style={{ fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Flame size={18} color="var(--color-accent)" /> Top 10 Destinations
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {data?.topCities?.map((city, i) => (
                <div key={city.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{
                    width: 24, height: 24, borderRadius: '50%',
                    background: i < 3 ? 'var(--color-accent)' : 'var(--color-bg)',
                    color: i < 3 ? 'white' : 'var(--color-muted)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, fontWeight: 700, flexShrink: 0,
                  }}>{i + 1}</span>
                  <span style={{ flex: 1, fontWeight: 500, fontSize: 14 }}>{city.name}</span>
                  <span style={{ fontSize: 12, color: 'var(--color-muted)' }}>{city.country}</span>
                  <span style={{ fontSize: 12, color: 'var(--color-primary)', fontWeight: 600 }}>
                    {city._count?.stops} trips
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <BarChart2 size={18} color="var(--color-primary)" /> Popularity Scores
            </h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={data?.topCities?.slice(0, 8).map(c => ({ name: c.name.substring(0, 8), score: c.popularityScore }))}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="score" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Users table */}
        <div className="card">
          <h3 style={{ fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Users size={18} color="var(--color-primary)" /> All Users ({data?.allUsers?.length})
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                  {['ID', 'Name', 'Email', 'Trips', 'Role', 'Joined'].map(h => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--color-muted)', textTransform: 'uppercase' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data?.allUsers?.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '10px 12px', fontSize: 13, color: 'var(--color-muted)' }}>#{u.id}</td>
                    <td style={{ padding: '10px 12px', fontWeight: 500 }}>{u.name}</td>
                    <td style={{ padding: '10px 12px', fontSize: 13, color: 'var(--color-muted)' }}>{u.email}</td>
                    <td style={{ padding: '10px 12px', textAlign: 'center' }}>{u._count?.trips}</td>
                    <td style={{ padding: '10px 12px' }}>
                      {u.isAdmin
                        ? <span className="badge badge-danger">Admin</span>
                        : <span className="badge badge-muted">User</span>}
                    </td>
                    <td style={{ padding: '10px 12px', fontSize: 13, color: 'var(--color-muted)' }}>{formatDate(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default AdminDashboardPage;
