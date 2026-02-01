import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../../hooks/useAuth';
import type { Project, DataSource, SchemaMapping, DeidentificationRule, Dataset, ApiResponse, PaginatedResponse } from '../../types';

const navStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  padding: '0.75rem 2rem', background: '#1e293b', color: '#fff',
};
const navLink: React.CSSProperties = { color: '#cbd5e1', textDecoration: 'none', marginRight: '1.5rem', fontSize: '0.9rem' };
const navLinkActive: React.CSSProperties = { ...navLink, color: '#fff', fontWeight: 600 };
const logoutBtn: React.CSSProperties = { background: 'transparent', border: '1px solid #475569', color: '#cbd5e1', padding: '0.35rem 0.75rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' };
const container: React.CSSProperties = { maxWidth: '1000px', margin: '0 auto', padding: '2rem' };
const errorBox: React.CSSProperties = { background: '#fef2f2', color: '#dc2626', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem' };
const tabBar: React.CSSProperties = { display: 'flex', borderBottom: '2px solid #e2e8f0', marginBottom: '1.5rem', gap: '0' };
const tabStyle = (active: boolean): React.CSSProperties => ({
  padding: '0.75rem 1.25rem', cursor: 'pointer', background: 'none', border: 'none',
  borderBottom: active ? '2px solid #2563eb' : '2px solid transparent',
  marginBottom: '-2px', color: active ? '#2563eb' : '#64748b', fontWeight: active ? 600 : 400, fontSize: '0.9rem',
});
const card: React.CSSProperties = { background: '#fff', borderRadius: '8px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)', padding: '1.5rem', marginBottom: '1rem' };
const table: React.CSSProperties = { width: '100%', borderCollapse: 'collapse' };
const th: React.CSSProperties = { textAlign: 'left', padding: '0.6rem 0.75rem', borderBottom: '2px solid #e2e8f0', fontSize: '0.8rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 };
const td: React.CSSProperties = { padding: '0.6rem 0.75rem', borderBottom: '1px solid #f1f5f9', fontSize: '0.875rem' };
const badge = (color: string): React.CSSProperties => ({
  display: 'inline-block', padding: '0.15rem 0.5rem', borderRadius: '9999px',
  fontSize: '0.75rem', fontWeight: 600, background: color === 'green' ? '#dcfce7' : color === 'blue' ? '#dbeafe' : color === 'yellow' ? '#fef9c3' : '#f3f4f6',
  color: color === 'green' ? '#16a34a' : color === 'blue' ? '#2563eb' : color === 'yellow' ? '#ca8a04' : '#374151',
});

type Tab = 'details' | 'datasources' | 'mappings' | 'rules' | 'datasets';

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('details');
  const [project, setProject] = useState<Project | null>(null);
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [mappings, setMappings] = useState<SchemaMapping[]>([]);
  const [rules, setRules] = useState<DeidentificationRule[]>([]);
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProject = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get<ApiResponse<Project>>(`/projects/${id}`);
        setProject(res.data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load project');
      } finally {
        setLoading(false);
      }
    };
    fetchProject();
  }, [id]);

  useEffect(() => {
    if (!id) return;
    const fetchTabData = async () => {
      try {
        if (activeTab === 'datasources') {
          const res = await api.get<PaginatedResponse<DataSource>>(`/projects/${id}/data-sources?page=1&pageSize=50`);
          setDataSources(res.data);
        } else if (activeTab === 'mappings') {
          const res = await api.get<PaginatedResponse<SchemaMapping>>(`/projects/${id}/schema-mappings?page=1&pageSize=50`);
          setMappings(res.data);
        } else if (activeTab === 'rules') {
          const res = await api.get<PaginatedResponse<DeidentificationRule>>(`/projects/${id}/deidentification-rules?page=1&pageSize=50`);
          setRules(res.data);
        } else if (activeTab === 'datasets') {
          const res = await api.get<PaginatedResponse<Dataset>>(`/projects/${id}/datasets?page=1&pageSize=50`);
          setDatasets(res.data);
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load tab data');
      }
    };
    if (activeTab !== 'details') {
      fetchTabData();
    }
  }, [id, activeTab]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const statusColor = (status: string) => {
    if (['active', 'completed', 'ready'].includes(status.toLowerCase())) return 'green';
    if (['processing', 'pending'].includes(status.toLowerCase())) return 'yellow';
    if (['error', 'failed'].includes(status.toLowerCase())) return 'red';
    return 'gray';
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

        {error && <div style={{ ...errorBox, marginTop: '1rem' }}>{error}</div>}

        {loading ? (
          <p style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>Loading project...</p>
        ) : project ? (
          <>
            <h1 style={{ margin: '1rem 0 0.25rem', fontSize: '1.75rem' }}>{project.name}</h1>
            <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>{project.description || 'No description'}</p>

            <div style={tabBar}>
              {(['details', 'datasources', 'mappings', 'rules', 'datasets'] as Tab[]).map((tab) => (
                <button key={tab} style={tabStyle(activeTab === tab)} onClick={() => setActiveTab(tab)}>
                  {tab === 'details' ? 'Details' : tab === 'datasources' ? 'Data Sources' : tab === 'mappings' ? 'Mappings' : tab === 'rules' ? 'Rules' : 'Datasets'}
                </button>
              ))}
            </div>

            {activeTab === 'details' && (
              <div style={card}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div><strong style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase' }}>ID</strong><p style={{ margin: '0.25rem 0 0' }}>{project.id}</p></div>
                  <div><strong style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase' }}>Owner ID</strong><p style={{ margin: '0.25rem 0 0' }}>{project.ownerId}</p></div>
                  <div><strong style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase' }}>Target Schema</strong><p style={{ margin: '0.25rem 0 0' }}>{project.targetSchema}</p></div>
                  <div><strong style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase' }}>Created</strong><p style={{ margin: '0.25rem 0 0' }}>{new Date(project.createdAt).toLocaleString()}</p></div>
                  <div><strong style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase' }}>Updated</strong><p style={{ margin: '0.25rem 0 0' }}>{new Date(project.updatedAt).toLocaleString()}</p></div>
                </div>
              </div>
            )}

            {activeTab === 'datasources' && (
              <div style={card}>
                {dataSources.length === 0 ? (
                  <p style={{ color: '#64748b', textAlign: 'center' }}>No data sources found</p>
                ) : (
                  <table style={table}>
                    <thead>
                      <tr>
                        <th style={th}>Name</th>
                        <th style={th}>Type</th>
                        <th style={th}>Status</th>
                        <th style={th}>Records</th>
                        <th style={th}>Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dataSources.map((ds) => (
                        <tr key={ds.id}>
                          <td style={{ ...td, fontWeight: 600 }}>{ds.name}</td>
                          <td style={td}>{ds.type}</td>
                          <td style={td}><span style={badge(statusColor(ds.status))}>{ds.status}</span></td>
                          <td style={td}>{ds.recordCount ?? '-'}</td>
                          <td style={td}>{new Date(ds.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {activeTab === 'mappings' && (
              <div style={card}>
                {mappings.length === 0 ? (
                  <p style={{ color: '#64748b', textAlign: 'center' }}>No schema mappings found</p>
                ) : (
                  <table style={table}>
                    <thead>
                      <tr>
                        <th style={th}>ID</th>
                        <th style={th}>Source Schema</th>
                        <th style={th}>Target Schema</th>
                        <th style={th}>Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mappings.map((m) => (
                        <tr key={m.id}>
                          <td style={td}>{m.id}</td>
                          <td style={td}>{m.sourceSchema}</td>
                          <td style={td}>{m.targetSchema}</td>
                          <td style={td}>{new Date(m.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {activeTab === 'rules' && (
              <div style={card}>
                {rules.length === 0 ? (
                  <p style={{ color: '#64748b', textAlign: 'center' }}>No deidentification rules found</p>
                ) : (
                  <table style={table}>
                    <thead>
                      <tr>
                        <th style={th}>Rule Name</th>
                        <th style={th}>PII Type</th>
                        <th style={th}>Detection</th>
                        <th style={th}>Masking</th>
                        <th style={th}>Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rules.map((r) => (
                        <tr key={r.id}>
                          <td style={{ ...td, fontWeight: 600 }}>{r.ruleName}</td>
                          <td style={td}>{r.piiType}</td>
                          <td style={td}>{r.detectionMethod}</td>
                          <td style={td}>{r.maskingStrategy}</td>
                          <td style={td}>{new Date(r.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {activeTab === 'datasets' && (
              <div style={card}>
                {datasets.length === 0 ? (
                  <p style={{ color: '#64748b', textAlign: 'center' }}>No datasets found</p>
                ) : (
                  <table style={table}>
                    <thead>
                      <tr>
                        <th style={th}>Name</th>
                        <th style={th}>Format</th>
                        <th style={th}>Records</th>
                        <th style={th}>Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      {datasets.map((d) => (
                        <tr key={d.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/datasets/${d.id}`)}>
                          <td style={{ ...td, fontWeight: 600, color: '#2563eb' }}>{d.name}</td>
                          <td style={td}>{d.format}</td>
                          <td style={td}>{d.recordCount}</td>
                          <td style={td}>{new Date(d.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
