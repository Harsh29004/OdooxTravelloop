import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageWrapper } from '../components/layout/Layout';
import { FormGroup, Spinner } from '../components/common/Common';
import ToastContainer from '../components/common/Toast';
import { useToast } from '../hooks/useToast';
import { useAuth } from '../context/AuthContext';
import { updateProfile, deleteAccount } from '../services/authService';
import { formatDate } from '../utils/formatters';

const ProfilePage = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const { toasts, toast } = useToast();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const [changingPwd, setChangingPwd] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(user?.profilePhoto || null);
  const fileRef = useRef();

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = { name: form.name };
      if (photo) data.profilePhoto = photo;
      const res = await updateProfile(data);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (passwords.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    setChangingPwd(true);
    try {
      await updateProfile({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      toast.success('Password changed successfully!');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    } finally {
      setChangingPwd(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== 'DELETE') return;
    try {
      await deleteAccount();
      logout();
      navigate('/auth');
    } catch {
      toast.error('Failed to delete account');
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  return (
    <PageWrapper>
      <ToastContainer toasts={toasts} />
      <div id="profile-page" style={{ maxWidth: 680, margin: '0 auto' }}>
        <div className="page-header">
          <h1 className="page-title">👤 Profile & Settings</h1>
          <p className="page-subtitle">Manage your account information</p>
        </div>

        {/* Profile photo + basic info */}
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ fontWeight: 600, marginBottom: 20 }}>Profile Information</h3>
          <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap' }}>
            {/* Photo */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <div
                onClick={() => fileRef.current?.click()}
                style={{
                  width: 90, height: 90, borderRadius: '50%',
                  background: 'var(--color-primary-light)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 32, fontWeight: 700, color: 'var(--color-primary)',
                  overflow: 'hidden', cursor: 'pointer',
                  border: '2px dashed var(--color-primary)',
                  position: 'relative',
                }}
              >
                {photoPreview
                  ? <img src={photoPreview} alt="profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : (user?.name?.[0]?.toUpperCase() || '?')}
                <div style={{
                  position: 'absolute', bottom: 0, left: 0, right: 0,
                  background: 'rgba(0,0,0,0.4)',
                  color: 'white', fontSize: 10, textAlign: 'center', padding: '4px 0',
                }}>Change</div>
              </div>
              <input type="file" accept="image/*" ref={fileRef} onChange={handlePhotoChange} style={{ display: 'none' }} />
              <span style={{ fontSize: 11, color: 'var(--color-muted)' }}>Click to change</span>
            </div>

            {/* Stats */}
            <div style={{ flex: 1, minWidth: 200 }}>
              <p style={{ fontWeight: 600, fontSize: 18 }}>{user?.name}</p>
              <p style={{ color: 'var(--color-muted)', fontSize: 14 }}>{user?.email}</p>
              <p style={{ color: 'var(--color-muted)', fontSize: 13, marginTop: 6 }}>
                Member since {formatDate(user?.createdAt, 'MMMM yyyy')}
              </p>
              <p style={{ color: 'var(--color-primary)', fontSize: 13, marginTop: 4 }}>
                {user?._count?.trips || 0} trips created
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <FormGroup label="Full Name" required>
              <input
                type="text"
                className="input"
                value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              />
            </FormGroup>
            <FormGroup label="Email Address" hint="Contact support to change your email">
              <input type="email" className="input" value={form.email} disabled style={{ opacity: 0.7 }} />
            </FormGroup>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? <Spinner /> : '💾 Save Changes'}
              </button>
            </div>
          </form>
        </div>

        {/* Change password */}
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ fontWeight: 600, marginBottom: 20 }}>🔒 Change Password</h3>
          <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <FormGroup label="Current Password" required>
              <input
                type="password"
                className="input"
                value={passwords.currentPassword}
                onChange={e => setPasswords(p => ({ ...p, currentPassword: e.target.value }))}
                autoComplete="current-password"
              />
            </FormGroup>
            <FormGroup label="New Password" required>
              <input
                type="password"
                className="input"
                value={passwords.newPassword}
                onChange={e => setPasswords(p => ({ ...p, newPassword: e.target.value }))}
                autoComplete="new-password"
              />
            </FormGroup>
            <FormGroup label="Confirm New Password" required>
              <input
                type="password"
                className="input"
                value={passwords.confirmPassword}
                onChange={e => setPasswords(p => ({ ...p, confirmPassword: e.target.value }))}
                autoComplete="new-password"
              />
            </FormGroup>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-secondary" disabled={changingPwd || !passwords.currentPassword}>
                {changingPwd ? <Spinner dark /> : '🔑 Update Password'}
              </button>
            </div>
          </form>
        </div>

        {/* Danger zone */}
        <div className="card" style={{ border: '1px solid var(--color-danger)', borderRadius: 12 }}>
          <h3 style={{ fontWeight: 600, marginBottom: 8, color: 'var(--color-danger)' }}>⚠️ Danger Zone</h3>
          <p style={{ color: 'var(--color-muted)', fontSize: 14, marginBottom: 16 }}>
            Permanently delete your account and all trip data. This cannot be undone.
          </p>
          {!showDeleteModal ? (
            <button className="btn btn-danger btn-sm" onClick={() => setShowDeleteModal(true)}>
              🗑 Delete Account
            </button>
          ) : (
            <div style={{ background: 'var(--color-danger-light)', borderRadius: 10, padding: '16px' }}>
              <p style={{ fontSize: 14, marginBottom: 10, color: 'var(--color-danger)', fontWeight: 600 }}>
                Type DELETE to confirm:
              </p>
              <input
                type="text"
                className="input"
                placeholder='Type "DELETE"'
                value={deleteConfirm}
                onChange={e => setDeleteConfirm(e.target.value)}
                style={{ marginBottom: 12, borderColor: 'var(--color-danger)' }}
              />
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => { setShowDeleteModal(false); setDeleteConfirm(''); }}>
                  Cancel
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  disabled={deleteConfirm !== 'DELETE'}
                  onClick={handleDeleteAccount}
                >
                  Permanently Delete Account
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};

export default ProfilePage;
