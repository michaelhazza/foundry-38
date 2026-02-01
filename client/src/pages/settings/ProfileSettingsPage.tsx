import { useState, useEffect, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../../hooks/useAuth';

const navStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  padding: '0.75rem 2rem', background: '#1e293b', color: '#fff',
};
const navLink: React.CSSProperties = { color: '#cbd5e1', textDecoration: 'none', marginRight: '1.5rem', fontSize: '0.9rem' };
const navLinkActive: React.CSSProperties = { ...navLink, color: '#fff', fontWeight: 600 };
const logoutBtn: React.CSSProperties = { background: 'transparent', border: '1px solid #475569', color: '#cbd5e1', padding: '0.35rem 0.75rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' };
const container: React.CSSProperties = { maxWidth: '600px', margin: '0 auto', padding: '2rem' };
const card: React.CSSProperties = { background: '#fff', borderRadius: '8px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', padding: '1.5rem', marginBottom: '1.5rem' };
const label: React.CSSProperties = { display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.875rem' };
const input: React.CSSProperties = { width: '100%', padding: '0.6rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.95rem', marginBottom: '1rem', boxSizing: 'border-box' };
const button: React.CSSProperties = { padding: '0.6rem 1.25rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer' };
const buttonDisabled: React.CSSProperties = { ...button, opacity: 0.6, cursor: 'not-allowed' };
const errorBox: React.CSSProperties = { background: '#fef2f2', color: '#dc2626', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.875rem' };
const successBox: React.CSSProperties = { background: '#f0fdf4', color: '#16a34a', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.875rem' };

export function ProfileSettingsPage() {
  const { user, logout, refetch } = useAuth();
  const navigate = useNavigate();

  // Profile form
  const [name, setName] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileSubmitting, setProfileSubmitting] = useState(false);

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);

  useEffect(() => {
    if (user?.name) {
      setName(user.name);
    }
  }, [user]);

  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');
    setProfileSubmitting(true);
    try {
      await api.patch('/auth/profile', { name });
      setProfileSuccess('Profile updated successfully');
      await refetch();
    } catch (err: unknown) {
      setProfileError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setProfileSubmitting(false);
    }
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }

    setPasswordSubmitting(true);
    try {
      await api.post('/auth/change-password', {
        currentPassword,
        newPassword,
      });
      setPasswordSuccess('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      setPasswordError(err instanceof Error ? err.message : 'Failed to change password');
    } finally {
      setPasswordSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div>
      <nav style={navStyle}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span style={{ fontWeight: 700, fontSize: '1.1rem', marginRight: '2rem' }}>Foundry</span>
          <Link to="/" style={navLink}>Dashboard</Link>
          <Link to="/projects" style={navLink}>Projects</Link>
          <Link to="/datasets" style={navLink}>Datasets</Link>
          <Link to="/settings/profile" style={navLinkActive}>Settings</Link>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{user?.email}</span>
          <button style={logoutBtn} onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div style={container}>
        <h1 style={{ margin: '0 0 1.5rem', fontSize: '1.75rem' }}>Profile Settings</h1>

        {/* Profile Section */}
        <div style={card}>
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.15rem' }}>Profile Information</h2>

          {profileError && <div style={errorBox}>{profileError}</div>}
          {profileSuccess && <div style={successBox}>{profileSuccess}</div>}

          <form onSubmit={handleProfileSubmit}>
            <label style={label}>Email</label>
            <input
              type="email"
              style={{ ...input, background: '#f8fafc', color: '#64748b' }}
              value={user?.email || ''}
              disabled
            />

            <label style={label} htmlFor="name">Name</label>
            <input
              id="name"
              type="text"
              style={input}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />

            <button
              type="submit"
              style={profileSubmitting ? buttonDisabled : button}
              disabled={profileSubmitting}
            >
              {profileSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Password Section */}
        <div style={card}>
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.15rem' }}>Change Password</h2>

          {passwordError && <div style={errorBox}>{passwordError}</div>}
          {passwordSuccess && <div style={successBox}>{passwordSuccess}</div>}

          <form onSubmit={handlePasswordSubmit}>
            <label style={label} htmlFor="currentPassword">Current Password</label>
            <input
              id="currentPassword"
              type="password"
              style={input}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              required
            />

            <label style={label} htmlFor="newPassword">New Password</label>
            <input
              id="newPassword"
              type="password"
              style={input}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min 8 characters"
              required
              minLength={8}
            />

            <label style={label} htmlFor="confirmNewPassword">Confirm New Password</label>
            <input
              id="confirmNewPassword"
              type="password"
              style={input}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat new password"
              required
              minLength={8}
            />

            <button
              type="submit"
              style={passwordSubmitting ? buttonDisabled : button}
              disabled={passwordSubmitting}
            >
              {passwordSubmitting ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
