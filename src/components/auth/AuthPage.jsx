import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth.jsx';

const inputSx = {
  width: '100%', padding: '11px 14px',
  background: '#fff', border: '1.5px solid #E2D9EB',
  borderRadius: '10px', color: '#2D1535',
  fontSize: '14px', outline: 'none', boxSizing: 'border-box',
  fontFamily: "'Poppins', sans-serif",
};

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ email: '', password: '', fullName: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();

  const handle = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      if (mode === 'login') {
        const { error } = await signIn(form.email, form.password);
        if (error) setError(error.message);
      } else {
        const { error } = await signUp(form.email, form.password, form.fullName);
        if (error) setError(error.message);
        else setError('Account created! An admin will assign your role. You can now log in.');
      }
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: '100vh', background: '#F7F5FA',
      display: 'flex', fontFamily: "'Poppins', sans-serif",
    }}>
      {/* Left panel - brand */}
      <div style={{
        width: '420px', flexShrink: 0,
        background: '#5C2D6E',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '48px', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: '300px', height: '300px', background: 'rgba(155,47,160,0.25)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: '-60px', left: '-60px', width: '250px', height: '250px', background: 'rgba(155,47,160,0.15)', borderRadius: '50%' }} />
        <div style={{ position: 'relative', textAlign: 'center' }}>
          <div style={{ marginBottom: '32px' }}>
            <div style={{ color: '#fff', fontWeight: '800', fontSize: '42px', letterSpacing: '-1px', lineHeight: 1.1 }}>casers</div>
            <div style={{ color: '#C98FD4', fontWeight: '800', fontSize: '42px', letterSpacing: '-1px', lineHeight: 1.1 }}>group</div>
          </div>
          <div style={{ width: '40px', height: '2px', background: 'rgba(255,255,255,0.3)', margin: '0 auto 24px' }} />
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px', margin: 0, lineHeight: 1.7, maxWidth: '260px' }}>
            Your agency's central workspace — projects, finance, pipeline and more.
          </p>
        </div>
      </div>

      {/* Right panel - form */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px' }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>
          <h1 style={{ color: '#5C2D6E', fontSize: '26px', fontWeight: '700', margin: '0 0 6px' }}>
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </h1>
          <p style={{ color: '#A896B8', fontSize: '14px', margin: '0 0 32px' }}>
            {mode === 'login' ? 'Sign in to your workspace' : 'Join the Casers workspace'}
          </p>

          <form onSubmit={handle}>
            {mode === 'signup' && (
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', color: '#7A6885', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '7px' }}>Full Name</label>
                <input type="text" required placeholder="John Doe" value={form.fullName}
                  onChange={e => setForm({ ...form, fullName: e.target.value })} style={inputSx} />
              </div>
            )}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', color: '#7A6885', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '7px' }}>Email</label>
              <input type="email" required placeholder="you@casersgroup.com" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} style={inputSx} />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', color: '#7A6885', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '7px' }}>Password</label>
              <input type="password" required placeholder="••••••••" value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })} style={inputSx} />
            </div>

            {error && (
              <div style={{
                background: error.includes('created') ? '#EDFBF1' : '#FEF0EE',
                border: `1px solid ${error.includes('created') ? '#A8E6BF' : '#F5B7B1'}`,
                borderRadius: '10px', padding: '12px 14px', marginBottom: '16px',
                color: error.includes('created') ? '#1A7F45' : '#C0392B', fontSize: '13px',
              }}>{error}</div>
            )}

            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '13px',
              background: loading ? '#7A3D91' : '#5C2D6E',
              border: 'none', borderRadius: '12px', color: '#fff',
              fontWeight: '600', fontSize: '14px', cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: "'Poppins', sans-serif", boxShadow: '0 4px 14px rgba(92,45,110,0.35)',
              letterSpacing: '0.02em',
            }}>
              {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', color: '#A896B8', fontSize: '13px', marginTop: '24px' }}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}
              style={{ background: 'none', border: 'none', color: '#9B2FA0', cursor: 'pointer', fontWeight: '600', fontSize: '13px', padding: 0 }}>
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
