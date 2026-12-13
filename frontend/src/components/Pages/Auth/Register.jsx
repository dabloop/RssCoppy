import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Register() {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);
        try {
            await axios.post('http://localhost:3001/auth/register',
                { username, displayName, email, password }
            );
            setSuccess('Account created! Redirecting to login...');
            setTimeout(() => navigate('/login'), 1200);
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const styles = {
        page: { minHeight: '100vh', background: '#0f0f0f', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' },
        card: { width: '100%', maxWidth: '400px', background: '#161616', border: '0.5px solid #252525', borderRadius: '12px', padding: '32px' },
        logo: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '28px' },
        logoIcon: { width: '36px', height: '36px', background: '#1a1e2e', border: '0.5px solid #2a2e4e', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
        title: { fontSize: '20px', fontWeight: '500', color: '#ddd', marginBottom: '6px' },
        sub: { fontSize: '13px', color: '#555', marginBottom: '24px' },
        field: { marginBottom: '16px' },
        label: { display: 'block', fontSize: '12px', color: '#666', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '.06em' },
        input: { width: '100%', background: '#1e1e1e', border: '0.5px solid #2a2a2a', borderRadius: '8px', padding: '9px 12px', color: '#ccc', fontSize: '13px', outline: 'none' },
        btn: { width: '100%', background: '#1a1e2e', border: '0.5px solid #2a2e4e', borderRadius: '8px', padding: '10px', color: '#7a8aff', fontSize: '13px', fontWeight: '500', cursor: 'pointer', marginTop: '8px' },
        error: { fontSize: '12px', color: '#aa4444', marginTop: '8px', padding: '8px 10px', background: '#1a0f0f', border: '0.5px solid #2a1515', borderRadius: '8px' },
        success: { fontSize: '12px', color: '#4aaa6a', marginTop: '8px', padding: '8px 10px', background: '#0f1a0f', border: '0.5px solid #1a2e1a', borderRadius: '8px' },
        divider: { height: '0.5px', background: '#1e1e1e', margin: '20px 0' },
        footer: { textAlign: 'center', fontSize: '12px', color: '#444' },
        link: { color: '#7a8aff', textDecoration: 'none' },
    };

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <div style={styles.logo}>
                    <div style={styles.logoIcon}>
                        <span style={{ color: '#7a8aff', fontSize: '18px' }}>⚡</span>
                    </div>
                    <span style={{ fontSize: '18px', fontWeight: '500', color: '#ddd' }}>Yoav Tracker :)</span>
                </div>
                <div style={styles.title}>Create your account</div>
                <div style={styles.sub}>Start tracking your favorite feeds instantly</div>
                <form onSubmit={handleSubmit}>
                    <div style={styles.field}>
                        <label style={styles.label}>Username</label>
                        <input style={styles.input} type="text" placeholder="yoav" value={username} onChange={(e) => setUsername(e.target.value)} required />
                    </div>
                    <div style={styles.field}>
                        <label style={styles.label}>Display name</label>
                        <input style={styles.input} type="text" placeholder="yoav hagever" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
                    </div>
                    <div style={styles.field}>
                        <label style={styles.label}>Email address</label>
                        <input style={styles.input} type="email" placeholder="yoavzrihen@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>
                    <div style={styles.field}>
                        <label style={styles.label}>Password</label>
                        <input style={styles.input} type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    </div>
                    {error && <div style={styles.error}>{error}</div>}
                    {success && <div style={styles.success}>{success}</div>}
                    <button style={styles.btn} type="submit" disabled={loading}>
                        {loading ? 'Creating account...' : 'Create account'}
                    </button>
                </form>
                <div style={styles.divider} />
                <div style={styles.footer}>
                    Already have an account?{' '}
                    <Link to="/login" style={styles.link}>Sign in</Link>
                </div>
            </div>
        </div>
    );
}