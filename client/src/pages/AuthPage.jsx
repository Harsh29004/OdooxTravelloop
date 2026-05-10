import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import { Spinner } from '../components/common/Common';
import { Globe } from 'lucide-react';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const { login: setAuthLogin } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLogin && formData.password !== formData.confirmPassword) {
      return showToast('Passwords do not match', 'error');
    }

    setLoading(true);
    try {
      const { login: apiLogin, signup: apiSignup } = await import('../services/authService');
      
      const cleanEmail = formData.email.trim();
      const cleanPassword = formData.password.trim();
      
      if (isLogin) {
        const res = await apiLogin({ email: cleanEmail, password: cleanPassword });
        setAuthLogin(res.data.token, res.data.user);
        showToast('Welcome back to Traveloop!', 'success');
      } else {
        const res = await apiSignup({ name: formData.name.trim(), email: cleanEmail, password: cleanPassword });
        setAuthLogin(res.data.token, res.data.user);
        showToast('Account created successfully!', 'success');
      }
      navigate('/dashboard');
    } catch (err) {
      showToast(err.response?.data?.error || 'Authentication failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      overflow: 'hidden'
    }}>
      {/* Visual Side (Left) */}
      <div style={{ 
        flex: 1, 
        display: 'none', 
        '@media (minWidth: 1024px)': { display: 'flex' },
        position: 'relative',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '80px',
        background: 'url("https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&q=80&w=2021") center/cover',
      }}>
        <div style={{ 
          position: 'absolute', inset: 0, 
          background: 'linear-gradient(to bottom, rgba(15,23,42,0.2), rgba(15,23,42,0.8))' 
        }} />
        
        <div style={{ position: 'relative', zIndex: 10, maxWidth: 500 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <div style={{ 
              width: 48, height: 48, borderRadius: 12, 
              background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--color-primary)'
            }}><Globe size={28} strokeWidth={2.5} /></div>
            <h1 style={{ color: 'white', fontSize: 32, fontWeight: 700 }}>Traveloop</h1>
          </div>
          <h2 style={{ color: 'white', fontSize: 42, fontWeight: 700, lineHeight: 1.1, marginBottom: 24 }}>
            Your Journey Starts <span style={{ color: 'var(--color-primary-light)' }}>Right Here.</span>
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 18, lineHeight: 1.6 }}>
            The ultimate companion for your next adventure. Plan itineraries, track budgets, and share memories.
          </p>
        </div>
      </div>

      {/* Form Side (Right) */}
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        padding: '24px',
        background: 'var(--color-bg)'
      }}>
        <div className="animate-fade-in" style={{ width: '100%', maxWidth: 440 }}>
          <div className="card" style={{ padding: 40, border: 'none', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.08)' }}>
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <h2 className="heading-lg" style={{ marginBottom: 8 }}>
                {isLogin ? 'Sign In' : 'Create Account'}
              </h2>
              <p className="text-muted">
                {isLogin ? 'Enter your details to access your trips' : 'Join thousands of travelers worldwide'}
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              {!isLogin && (
                <div className="input-group">
                  <label className="input-label">Full Name</label>
                  <input
                    type="text" name="name" required
                    className="input-field" placeholder="John Doe"
                    autoComplete="off"
                    value={formData.name} onChange={handleChange}
                  />
                </div>
              )}

              <div className="input-group">
                <label className="input-label">Email Address</label>
                <input
                  type="email" name="email" required
                  className="input-field" placeholder="name@company.com"
                  autoComplete="off"
                  value={formData.email} onChange={handleChange}
                />
              </div>

              <div className="input-group">
                <label className="input-label">Password</label>
                <input
                  type="password" name="password" required
                  className="input-field" placeholder="••••••••"
                  autoComplete="new-password"
                  value={formData.password} onChange={handleChange}
                />
              </div>

              {!isLogin && (
                <div className="input-group">
                  <label className="input-label">Confirm Password</label>
                  <input
                    type="password" name="confirmPassword" required
                    className="input-field" placeholder="••••••••"
                    autoComplete="new-password"
                    value={formData.confirmPassword} onChange={handleChange}
                  />
                </div>
              )}

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: '100%', height: 48, marginTop: 8 }}
                disabled={loading}
              >
                {loading ? <Spinner size={20} /> : (isLogin ? 'Sign In' : 'Sign Up')}
              </button>
            </form>

            <div style={{ marginTop: 32, textAlign: 'center', fontSize: 14 }}>
              <span className="text-muted">
                {isLogin ? "Don't have an account?" : "Already have an account?"}
              </span>
              {' '}
              <button 
                onClick={() => setIsLogin(!isLogin)}
                style={{ 
                  background: 'none', border: 'none', 
                  color: 'var(--color-primary)', fontWeight: 700, 
                  cursor: 'pointer', padding: 0, marginLeft: 4
                }}
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </div>
          </div>
          
          <div style={{ marginTop: 32, textAlign: 'center' }}>
            <p className="text-muted" style={{ fontSize: 12 }}>
              &copy; 2024 Traveloop. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
