import { useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f7f8fa' } as React.CSSProperties,
  card: { background: '#fff', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', padding: '2.5rem', width: '100%', maxWidth: '400px' } as React.CSSProperties,
  title: { margin: '0 0 0.5rem', fontSize: '1.5rem', fontWeight: 600 } as React.CSSProperties,
  subtitle: { margin: '0 0 1.5rem', color: '#666', fontSize: '0.9rem' } as React.CSSProperties,
  label: { display: 'block', marginBottom: '0.25rem', fontWeight: 500, fontSize: '0.875rem' } as React.CSSProperties,
  input: { width: '100%', padding: '0.6rem 0.75rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.95rem', marginBottom: '1rem', boxSizing: 'border-box' as const },
  button: { width: '100%', padding: '0.7rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '1rem', fontWeight: 600, cursor: 'pointer' } as React.CSSProperties,
  buttonDisabled: { opacity: 0.6, cursor: 'not-allowed' } as React.CSSProperties,
  error: { background: '#fef2f2', color: '#dc2626', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.875rem' } as React.CSSProperties,
  success: { background: '#f0fdf4', color: '#16a34a', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.875rem' } as React.CSSProperties,
  links: { marginTop: '1.25rem', textAlign: 'center' as const, fontSize: '0.875rem' },
  link: { color: '#2563eb', textDecoration: 'none' },
};

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSuccess('If an account with that email exists, a password reset link has been sent.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Reset your password</h1>
        <p style={styles.subtitle}>Enter your email and we will send you a reset link</p>

        {error && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>{success}</div>}

        <form onSubmit={handleSubmit}>
          <label style={styles.label} htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            style={styles.input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />

          <button
            type="submit"
            style={{ ...styles.button, ...(submitting ? styles.buttonDisabled : {}) }}
            disabled={submitting}
          >
            {submitting ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        <div style={styles.links}>
          <Link to="/login" style={styles.link}>Back to sign in</Link>
        </div>
      </div>
    </div>
  );
}
