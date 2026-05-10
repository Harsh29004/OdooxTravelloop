import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Plane, User, Shield, Globe, LogOut } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { to: '/trips', label: 'My Trips', icon: <Plane size={20} /> },
  { to: '/profile', label: 'Profile', icon: <User size={20} /> },
];

const Sidebar = () => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const navItems = [
    ...NAV_ITEMS,
    ...(user?.isAdmin ? [{ to: '/admin', label: 'Admin', icon: <Shield size={20} /> }] : []),
  ];

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div style={{ padding: '24px 20px 16px', borderBottom: '1px solid var(--color-border)' }}>
        <Link to="/dashboard" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'var(--color-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white',
          }}><Globe size={20} strokeWidth={2.5} /></div>
          <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--color-primary)' }}>Traveloop</span>
        </Link>
      </div>

      {/* Nav links */}
      <nav style={{ padding: '12px 12px', flex: 1 }}>
        {navItems.map(item => {
          const active = pathname === item.to || (item.to !== '/dashboard' && pathname.startsWith(item.to));
          return (
            <Link
              key={item.to}
              to={item.to}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 14px',
                borderRadius: 8,
                textDecoration: 'none',
                fontSize: 14,
                fontWeight: active ? 600 : 400,
                color: active ? 'var(--color-primary)' : 'var(--color-muted)',
                background: active ? 'var(--color-primary-light)' : 'transparent',
                marginBottom: 4,
                transition: 'all 0.15s',
              }}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User section */}
      <div style={{ borderTop: '1px solid var(--color-border)', padding: '16px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'var(--color-primary-light)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 14, fontWeight: 600, color: 'var(--color-primary)',
            overflow: 'hidden',
          }}>
            {user?.profilePhoto
              ? <img src={user.profilePhoto} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : user?.name?.[0]?.toUpperCase() || '?'}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <p style={{ fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</p>
            <p style={{ fontSize: 11, color: 'var(--color-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="btn btn-ghost" style={{ width: '100%', fontSize: 13, display: 'flex', justifyContent: 'center', gap: 6 }}>
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </aside>
  );
};

// Bottom nav for mobile
export const BottomNav = () => {
  const { pathname } = useLocation();
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="bottom-nav">
      {NAV_ITEMS.map(item => {
        const active = pathname === item.to || (item.to !== '/dashboard' && pathname.startsWith(item.to));
        return (
          <Link key={item.to} to={item.to} className={active ? 'active' : ''}>
            <span style={{ fontSize: 20 }}>{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        );
      })}
      <button
        onClick={() => { logout(); navigate('/auth'); }}
        style={{ flex: 1, background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, padding: '6px 0', fontSize: 11, color: 'var(--color-muted)', cursor: 'pointer' }}
      >
        <span style={{ fontSize: 20 }}>🚪</span>
        <span>Logout</span>
      </button>
    </nav>
  );
};

export const PageWrapper = ({ children }) => (
  <div className="app-container">
    <Sidebar />
    <main className="main-content">
      {children}
    </main>
  </div>
);

export default Sidebar;
