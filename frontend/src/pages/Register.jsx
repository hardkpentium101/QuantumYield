import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserPlus, User, Mail, Lock, Key } from 'lucide-react';

const Register = ({ onToggleView }) => {
  const { register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Automatically check URL query params for a referral code
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) {
      setReferralCode(ref.trim().toUpperCase());
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName || !email || !password) {
      setError('Please fill in all required fields');
      return;
    }
    setError('');
    setSubmitting(true);

    const result = await register(fullName, email, password, referralCode || null);
    if (!result.success) {
      setError(result.message);
      setSubmitting(false);
    }
  };

  return (
    <div 
      style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '85vh',
        padding: '20px'
      }}
    >
      <div 
        className="glass-card animate-fade-in" 
        style={{ 
          width: '100%', 
          maxWidth: '460px',
          padding: '40px 32px'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '32px', color: '#FFFFFF', marginBottom: '8px' }}>Create Account</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            Join the automated high-yield referral network
          </p>
        </div>

        {error && (
          <div 
            style={{ 
              padding: '12px 16px', 
              backgroundColor: 'rgba(239, 68, 68, 0.1)', 
              border: '1px solid rgba(239, 68, 68, 0.2)', 
              borderRadius: '8px', 
              color: '#EF4444', 
              fontSize: '14px',
              marginBottom: '20px'
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <User size={14} /> Full Name *
              </span>
            </label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="John Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Mail size={14} /> Email Address *
              </span>
            </label>
            <input 
              type="email" 
              className="form-input" 
              placeholder="name@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Lock size={14} /> Password *
              </span>
            </label>
            <input 
              type="password" 
              className="form-input" 
              placeholder="Min 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Key size={14} /> Sponsor Referral Code (Optional)
              </span>
            </label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. ABCD1234"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value)}
              style={{ textTransform: 'uppercase' }}
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '12px' }}
            disabled={submitting}
          >
            {submitting ? 'Registering...' : (
              <>
                <UserPlus size={18} /> Sign Up
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px' }}>
          <span style={{ color: 'var(--text-muted)' }}>Already have an account? </span>
          <button 
            onClick={onToggleView}
            style={{ 
              background: 'none', 
              border: 'none', 
              color: 'var(--color-primary-hover)', 
              fontWeight: 600, 
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
};

export default Register;
