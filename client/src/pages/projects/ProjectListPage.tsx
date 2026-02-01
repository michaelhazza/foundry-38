import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../../hooks/useAuth';
import type { Project, PaginatedResponse } from '../../types';

const navStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  padding: '0.75rem 2rem', background: '#1e293b', color: '#fff',
};
const navLink: React.CSSProperties = { color: '#cbd5e1', textDecoration: 'none', marginRight: '1.5rem', fontSize: '0.9rem' };
const navLinkActive: React.CSSProperties = { ...navLink, color: '#fff', fontWeight: 600 };
const logoutBtn: React.CSSProperties = { background: 'transparent', border: '1px solid #475569', color: '#cbd5e1', padding: '0.35rem 0.75rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' };
const container: React.CSSProperties = { maxWidth: '1000px', margin: '0 auto', padding: '2rem' };
const errorBox: React.CSSProperties = { background: '#fef2f2', color: '#dc2626', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem' };
const table: React.CSSProperties = { width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: '8px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' };
const th: React.CSSProperties = { textAlign: 'left', padding: '0.75rem 1rem', borderBottom: '2px solid #e2e8f0', fontSize: '0.8rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 };
const td: React.CSSProperties = { padding: '0.75rem 1rem', borderBottom: '1px solid #f1f5f9', fontSize: '0.9rem' };
const paginationStyle: React.CSSProperties = { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '1.5rem' };
const pageBtn: React.CSSProperties = { padding: '0.4rem 0.85rem', border: '1px solid #d1d5db', borderRadius: '4px', background: '#fff', cursor: 'pointer', fontSize: '0.85rem' };
const pageBtnDisabled: React.CSSProperties = { ...pageBtn, opacity: 0.4, cursor: 'not-allowed' };

export function ProjectListPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get<PaginatedResponse<Project>>(`/projects?page=${page}&pageSize=10`);
        setProjects(res.data);
        setTotalPages(res.pagination.totalPages);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load projects');
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, [page]);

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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{ margin: 0, fontSize: '1.75rem' }}>Projects</h1>
          <Link to="/projects/new" style={{ padding: '0.6rem 1.25rem', background: '#2563eb', color: '#fff', borderRadius: '6px', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem' }}>
            New Project
          </Link>
        </div>

        {error && <div style={errorBox}>{error}</div>}

        {loading ? (
          <p style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>Loading projects...</p>
        ) : projects.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', background: '#fff', borderRadius: '8px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
            <p style={{ color: '#64748b', marginBottom: '1rem' }}>No projects yet</p>
            <Link to="/projects/new" style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}>Create your first project</Link>
          </div>
        ) : (
          <>
            <table style={table}>
              <thead>
                <tr>
                  <th style={th}>Name</th>
                  <th style={th}>Description</th>
                  <th style={th}>Target Schema</th>
                  <th style={th}>Created</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((project) => (
                  <tr key={project.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/projects/${project.id}`)}>
                    <td style={{ ...td, fontWeight: 600, color: '#2563eb' }}>{project.name}</td>
                    <td style={td}>{project.description || '-'}</td>
                    <td style={td}>{project.targetSchema}</td>
                    <td style={td}>{new Date(project.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div style={paginationStyle}>
                <button
                  style={page <= 1 ? pageBtnDisabled : pageBtn}
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </button>
                <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Page {page} of {totalPages}</span>
                <button
                  style={page >= totalPages ? pageBtnDisabled : pageBtn}
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
