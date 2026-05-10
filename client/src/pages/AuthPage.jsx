import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { signup as apiSignup, login as apiLogin } from '../services/authService';
import { FormGroup, Spinner } from '../components/common/Common';
import ToastContainer from '../components/common/Toast';
import { useToast } from '../hooks/useToast';
import { useValidation } from '../hooks/useValidation';
import {
  validateName, validateEmail, validatePassword,
  validateConfirmPassword, getPasswordStrength,
} from '../utils/validators';

const AuthPage = () => {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const { toasts, toast } = useToast();
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });

  const signupRules = {
    name: (v) => validateName(v),
    email: (v) => validateEmail(v),
    password: (v) => validatePassword(v),
    confirmPassword: (v, data) => validateConfirmPassword(data.password, v),
  };
  const loginRules = {
    email: (v) => validateEmail(v),
    password: (v) => !v ? 'Password is required' : null,
  };

  const { errors, validate, clearError, setErrors } = useValidation(mode === 'signup' ? signupRules : loginRules);
  const strength = getPasswordStrength(form.password);

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const switchMode = (newMode) => {
    setMode(newMode);
    setForm({ name: '', email: '', password: '', confirmPassword: '' });
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    clearError(name);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate(form)) return;
    setLoading(true);

    try {
      let res;
      if (mode === 'signup') {
        res = await apiSignup({ name: form.name, email: form.email, password: form.password });
      } else {
        res = await apiLogin({ email: form.email, password: form.password });
      }
      login(res.data.token, res.data.user);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const data = err.response?.data;
      if (data?.fields) {
        const fieldErrors = {};
        data.fields.forEach(f => { fieldErrors[f.field] = f.message; });
        setErrors(fieldErrors);
      } else {
        toast.error(data?.error || 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0F3D2E 0%, #1D9E75 40%, #185FA5 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
    }}>
      <ToastContainer toasts={toasts} />

      <div style={{
        background: 'white',
        borderRadius: 20,
        padding: '40px',
        width: '100%',
        maxWidth: 440,
        boxShadow: '0 24px 80px rgba(0,0,0,0.25)',
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🌍</div>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: 'var(--color-text)' }}>Traveloop</h1>
          <p style={{ color: 'var(--color-muted)', fontSize: 14, marginTop: 4 }}>
            {mode === 'login' ? 'Welcome back, explorer!' : 'Start your adventure today'}
          </p>
        </div>

        {/* Mode tabs */}
        <div style={{
          display: 'flex',
          background: 'var(--color-bg)',
          borderRadius: 10,
          padding: 4,
          marginBottom: 24,
        }}>
          {['login', 'signup'].map(m => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              style={{
                flex: 1,
                padding: '8px 0',
                border: 'none',
                borderRadius: 8,
                fontWeight: 600,
                fontSize: 14,
                cursor: 'pointer',
                transition: 'all 0.2s',
                background: mode === m ? 'white' : 'transparent',
                color: mode === m ? 'var(--color-primary)' : 'var(--color-muted)',
                boxShadow: mode === m ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
              }}
            >
              {m === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Name (signup only) */}
          {mode === 'signup' && (
            <FormGroup label="Full Name" htmlFor="name" error={errors.name} required>
              <input
                id="name"
                name="name"
                type="text"
                className={`input ${errors.name ? 'error' : ''}`}
                placeholder="Jane Smith"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
              />
            </FormGroup>
          )}

          {/* Email */}
          <FormGroup label="Email Address" htmlFor="email" error={errors.email} required>
            <input
              id="email"
              name="email"
              type="email"
              className={`input ${errors.email ? 'error' : ''}`}
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
            />
          </FormGroup>

          {/* Password */}
          <FormGroup label="Password" htmlFor="password" error={errors.password} required>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className={`input ${errors.password ? 'error' : ''}`}
                placeholder="Min 8 characters"
                value={form.password}
                onChange={handleChange}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                style={{ paddingRight: 44 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(p => !p)}
                style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: 'var(--color-muted)',
                }}
                aria-label="Toggle password visibility"
              >
                {showPassword ? '🙈' : '👁'}
              </button>
            </div>
            {/* Password strength meter */}
            {mode === 'signup' && form.password && (
              <div style={{ marginTop: 8 }}>
                <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                  {[1,2,3,4,5].map(i => (
                    <div key={i} style={{
                      flex: 1, height: 4, borderRadius: 2,
                      background: i <= strength.score ? strength.color : 'var(--color-border)',
                      transition: 'background 0.2s',
                    }} />
                  ))}
                </div>
                {strength.label && (
                  <p style={{ fontSize: 11, color: strength.color, fontWeight: 500 }}>
                    {strength.label}
                  </p>
                )}
              </div>
            )}
          </FormGroup>

          {/* Confirm Password (signup only) */}
          {mode === 'signup' && (
            <FormGroup label="Confirm Password" htmlFor="confirmPassword" error={errors.confirmPassword} required>
              <div style={{ position: 'relative' }}>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirm ? 'text' : 'password'}
                  className={`input ${errors.confirmPassword ? 'error' : ''}`}
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(p => !p)}
                  style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: 'var(--color-muted)',
                  }}
                >
                  {showConfirm ? '🙈' : '👁'}
                </button>
              </div>
            </FormGroup>
          )}

          {/* Forgot password (login only) */}
          {mode === 'login' && (
            <div style={{ textAlign: 'right', marginTop: -8 }}>
              <button type="button" style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>
                Forgot password?
              </button>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={loading}
            style={{ width: '100%', marginTop: 4 }}
            id={mode === 'login' ? 'btn-login' : 'btn-signup'}
          >
            {loading ? <Spinner /> : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--color-muted)' }}>
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button
            type="button"
            onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}
            style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}
          >
            {mode === 'login' ? 'Sign up free' : 'Sign in'}
          </button>
        </p>

        {/* Demo credentials */}
        <div style={{
          marginTop: 20,
          padding: '12px 14px',
          background: 'var(--color-primary-light)',
          borderRadius: 10,
          fontSize: 12,
          color: 'var(--color-primary)',
        }}>
          <strong>Demo:</strong> demo@traveloop.com / password123
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
