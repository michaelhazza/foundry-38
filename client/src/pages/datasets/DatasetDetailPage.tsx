import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../../hooks/useAuth';
import type { Dataset, ApiResponse } from '../../types';

const navStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  padding: '0.75rem 2rem', background: '#1e293b', color: '#fff',
};
const navLink: React.CSSProperties = { color: '#cbd5e1', textDecoration: 'none', marginRight: '1.5rem', fontSize: '0.9rem' };
const navLinkActive: React.CSSProperties = { ...navLink, color: '#fff', fontWeight: 600 };
const logoutBtn: React.CSSProperties = { background: 'transparent', border: '1px solid #475569', color: '#cbd5e1', padding: '0.35rem 0.75rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' };
const container: React.CSSProperties = { maxWidth: '800px', margin: '0 auto', padding: '2rem' };
const errorBox: React.CSSProperties = { background: '#fef2f2', color: '#dc2626', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem' };
const card: React.CSSProperties = { background: '#fff', borderRadius: '8px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', padding: '1.5rem', marginBottom: '1rem' };
const detailRow: React.CSSProperties = { display: 'flex', borderBottom: '1px solid #f1f5f9', padding: '0.75rem 0' };
const detailLabel: React.CSSProperties = { width: '160px', fontWeight: 600, fontSize: '0.85rem', color: '#64748b', textTransform: 'uppercase' as const, flexShrink: 0 };
const detailValue: React.CSSProperties = { fontSize: '0.95rem', color: '#1e293b' };
const downloadBtn: React.CSSProperties = { display: 'inline-block', padding: '0.65rem 1.5rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '0.95rem', fontWeight: 600, cursor: 'pointer', textDecoration: 'none' };

export function DatasetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDataset = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get<ApiResponse<Dataset>>(`/datasets/${id}`);
        setDataset(res.data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load dataset');
      } finally {
        setLoading(false);
      }
    };
    fetchDataset();
  }, [id]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleDownload = () => {
    const token = localStorage.getItem('accessToken');
    const url = `/api/datasets/${id}/download`;
    const link = document.createElement('a');
    link.href = url;
    if (token) {
      // Use a form-based approach or open in new tab with token
      window.open(`${url}?token=${encodeURIComponent(token)}`, '_blank');
    } else {
      link.click();
    }
  };

  return (
    <div>
      <nav style={navStyle}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span style={{ fontWeight: 700, fontSize: '1.1rem', marginRight: '2rem' }}>Foundry</span>
          <Link to="/" style={navLink}>Dashboard</Link>
          <Link to="/projects" style={navLink}>Projects</Link>
          <Link to="/datasets" style={navLinkActive}>Datasets</Link>
          <Link to="/settings/profile" style={navLink}>Settings</Link>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{user?.email}</span>
          <button style={logoutBtn} onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div style={container}>
        <Link to="/datasets" style={{ color: '#2563eb', textDecoration: 'none', fontSize: '0.875rem' }}>← Back to Datasets</Link>

        {error && <div style={{ ...errorBox, marginTop: '1rem' }}>{error}</div>}

        {loading ? (
          <p style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>Loading dataset...</p>
        ) : dataset ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '1rem 0 1.5rem' }}>
              <h1 style={{ margin: 0, fontSize: '1.75rem' }}>{dataset.name}</h1>
              <button style={downloadBtn} onClick={handleDownload}>Download Dataset</button>
            </div>

            <div style={card}>
              <div style={detailRow}>
                <span style={detailLabel}>ID</span>
                <span style={detailValue}>{dataset.id}</span>
              </div>
              <div style={detailRow}>
                <span style={detailLabel}>Format</span>
                <span style={detailValue}>{dataset.format}</span>
              </div>
              <div style={detailRow}>
                <span style={detailLabel}>Records</span>
                <span style={detailValue}>{dataset.recordCount.toLocaleString()}</span>
              </div>
              <div style={detailRow}>
                <span style={detailLabel}>Project ID</span>
                <span style={detailValue}>
                  <Link to={`/projects/${dataset.projectId}`} style={{ color: '#2563eb', textDecoration: 'none' }}>
                    {dataset.projectId}
                  </Link>
                </span>
              </div>
              <div style={detailRow}>
                <span style={detailLabel}>Job ID</span>
                <span style={detailValue}>{dataset.processingJobId}</span>
              </div>
              <div style={detailRow}>
                <span style={detailLabel}>File Path</span>
                <span style={detailValue}>{dataset.filePath}</span>
              </div>
              <div style={detailRow}>
                <span style={detailLabel}>Created</span>
                <span style={detailValue}>{new Date(dataset.createdAt).toLocaleString()}</span>
              </div>
              <div style={detailRow}>
                <span style={detailLabel}>Updated</span>
                <span style={detailValue}>{new Date(dataset.updatedAt).toLocaleString()}</span>
              </div>
              {dataset.metadata && (
                <div style={{ ...detailRow, borderBottom: 'none', flexDirection: 'column' }}>
                  <span style={{ ...detailLabel, marginBottom: '0.5rem' }}>Metadata</span>
                  <pre style={{ margin: 0, padding: '0.75rem', background: '#f8fafc', borderRadius: '4px', fontSize: '0.85rem', overflow: 'auto' }}>
                    {JSON.stringify(dataset.metadata, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
