import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../../hooks/useAuth';
import type { Project, ApiResponse } from '../../types';

const navStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  padding: '0.75rem 2rem', background: '#1e293b', color: '#fff',
};
const navLink: React.CSSProperties = { color: '#cbd5e1', textDecoration: 'none', marginRight: '1.5rem', fontSize: '0.9rem' };
const navLinkActive: React.CSSProperties = { ...navLink, color: '#fff', fontWeight: 600 };
const logoutBtn: React.CSSProperties = { background: 'transparent', border: '1px solid #475569', color: '#cbd5e1', padding: '0.35rem 0.75rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' };
const container: React.CSSProperties = { maxWidth: '600px', margin: '0 auto', padding: '2rem' };
const errorBox: React.CSSProperties = { background: '#fef2f2', color: '#dc2626', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem' };
const label: React.CSSProperties = { display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.875rem' };
const input: React.CSSProperties = { width: '100%', padding: '0.6rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.95rem', marginBottom: '1rem', boxSizing: 'border-box' };
const textarea: React.CSSProperties = { ...input, minHeight: '80px', resize: 'vertical' as const, fontFamily: 'inherit' };
const button: React.CSSProperties = { padding: '0.7rem 1.5rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '1rem', fontWeight: 600, cursor: 'pointer' };
const buttonDisabled: React.CSSProperties = { ...button, opacity: 0.6, cursor: 'not-allowed' };
const cancelBtn: React.CSSProperties = { padding: '0.7rem 1.5rem', background: '#fff', color: '#374151', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '1rem', cursor: 'pointer', textDecoration: 'none', marginRight: '0.75rem' };

export function ProjectCreatePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [targetSchema, setTargetSchema] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post<ApiResponse<Project>>('/projects', {
        name,
        description: description || null,
        targetSchema,
      });
      navigate(`/projects/${res.data.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create project');
    } finally {
      setSubmitting(false);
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
          <Link to="/projects" style={navLinkActive}>Projects</Link>
          <Link to="/datasets" style={navLink}>Datasets</Link>
          <Link to="/settings/profile" style={navLink}>Settings</Link>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{user?.email}</span>
          <button style={logoutBtn} onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div style={container}>
        <Link to="/projects" style={{ color: '#2563eb', textDecoration: 'none', fontSize: '0.875rem' }}>← Back to Projects</Link>
        <h1 style={{ margin: '1rem 0 1.5rem', fontSize: '1.75rem' }}>Create New Project</h1>

        {error && <div style={errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ background: '#fff', borderRadius: '8px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', padding: '1.5rem' }}>
          <label style={label} htmlFor="name">Project Name *</label>
          <input
            id="name"
            type="text"
            style={input}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="My Data Project"
            required
          />

          <label style={label} htmlFor="description">Description</label>
          <textarea
            id="description"
            style={textarea}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional description of the project"
          />

          <label style={label} htmlFor="targetSchema">Target Schema *</label>
          <input
            id="targetSchema"
            type="text"
            style={input}
            value={targetSchema}
            onChange={(e) => setTargetSchema(e.target.value)}
            placeholder='e.g. {"type":"object","properties":{}}'
            required
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <Link to="/projects" style={cancelBtn}>Cancel</Link>
            <button
              type="submit"
              style={submitting ? buttonDisabled : button}
              disabled={submitting}
            >
              {submitting ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
