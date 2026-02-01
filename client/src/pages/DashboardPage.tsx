import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../hooks/useAuth';
import type { DashboardStats, ApiResponse } from '../types';

const navStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  padding: '0.75rem 2rem', background: '#1e293b', color: '#fff',
};
const navLink: React.CSSProperties = { color: '#cbd5e1', textDecoration: 'none', marginRight: '1.5rem', fontSize: '0.9rem' };
const navLinkActive: React.CSSProperties = { ...navLink, color: '#fff', fontWeight: 600 };
const logoutBtn: React.CSSProperties = { background: 'transparent', border: '1px solid #475569', color: '#cbd5e1', padding: '0.35rem 0.75rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' };
const container: React.CSSProperties = { maxWidth: '1000px', margin: '0 auto', padding: '2rem' };
const statsGrid: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' };
const statCard: React.CSSProperties = { background: '#fff', borderRadius: '8px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', padding: '1.5rem' };
const statValue: React.CSSProperties = { fontSize: '2rem', fontWeight: 700, margin: 0, color: '#1e293b' };
const statLabel: React.CSSProperties = { fontSize: '0.875rem', color: '#64748b', margin: '0.25rem 0 0' };
const errorBox: React.CSSProperties = { background: '#fef2f2', color: '#dc2626', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem' };

export function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get<ApiResponse<DashboardStats>>('/dashboard/stats');
        setStats(res.data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div>
      <nav style={navStyle}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span style={{ fontWeight: 700, fontSize: '1.1rem', marginRight: '2rem' }}>Foundry</span>
          <Link to="/" style={navLinkActive}>Dashboard</Link>
          <Link to="/projects" style={navLink}>Projects</Link>
          <Link to="/datasets" style={navLink}>Datasets</Link>
          <Link to="/settings/profile" style={navLink}>Settings</Link>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{user?.email}</span>
          <button style={logoutBtn} onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div style={container}>
        <h1 style={{ margin: '0 0 0.5rem', fontSize: '1.75rem' }}>Dashboard</h1>
        <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Welcome back{user?.name ? `, ${user.name}` : ''}!</p>

        {error && <div style={errorBox}>{error}</div>}

        {loading ? (
          <p style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>Loading dashboard...</p>
        ) : stats ? (
          <>
            <div style={statsGrid}>
              <div style={statCard}>
                <p style={statValue}>{stats.projectCount}</p>
                <p style={statLabel}>Projects</p>
              </div>
              <div style={statCard}>
                <p style={statValue}>{stats.dataSourceCount}</p>
                <p style={statLabel}>Data Sources</p>
              </div>
              <div style={statCard}>
                <p style={statValue}>{stats.processingJobCount}</p>
                <p style={statLabel}>Processing Jobs</p>
              </div>
              <div style={statCard}>
                <p style={statValue}>{stats.datasetCount}</p>
                <p style={statLabel}>Datasets</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <Link to="/projects/new" style={{ display: 'inline-block', padding: '0.6rem 1.25rem', background: '#2563eb', color: '#fff', borderRadius: '6px', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem' }}>
                New Project
              </Link>
              <Link to="/projects" style={{ display: 'inline-block', padding: '0.6rem 1.25rem', background: '#fff', color: '#2563eb', borderRadius: '6px', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem', border: '1px solid #2563eb' }}>
                View All Projects
              </Link>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
