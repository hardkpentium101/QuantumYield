import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Invest from './pages/Invest';
import Referrals from './pages/Referrals';
import { Landmark, TrendingUp, LogOut, LayoutDashboard, Share2, Wallet, User } from 'lucide-react';

const AppContent = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [authView, setAuthView] = useState('login'); // 'login' or 'register'

  if (!isAuthenticated) {
    return authView === 'login' ? (
      <Login onToggleView={() => setAuthView('register')} />
    ) : (
      <Register onToggleView={() => setAuthView('login')} />
    );
  }

  const renderActivePage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'invest':
        return <Invest />;
      case 'referrals':
        return <Referrals />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      
      {/* Premium Navigation Header */}
      <header 
        style={{
          background: 'rgba(11, 15, 25, 0.8)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid var(--border-color)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
          padding: '16px 24px'
        }}
      >
        <div 
          style={{
            maxWidth: '1280px',
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px'
          }}
        >
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }} onClick={() => setActiveTab('dashboard')}>
            <TrendingUp size={24} style={{ color: 'var(--color-primary-hover)' }} />
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 800, letterSpacing: '-0.03em', background: 'linear-gradient(to right, #FFF, #A78BFA)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              QUANTUM YIELD
            </span>
          </div>

          {/* Navigation Tabs */}
          <nav style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button 
              onClick={() => setActiveTab('dashboard')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'var(--font-display)',
                fontWeight: 600,
                fontSize: '14px',
                backgroundColor: activeTab === 'dashboard' ? 'rgba(139, 92, 246, 0.1)' : 'transparent',
                color: activeTab === 'dashboard' ? '#A78BFA' : 'var(--text-muted)',
                transition: 'all 0.2s ease'
              }}
            >
              <LayoutDashboard size={16} /> Dashboard
            </button>
            <button 
              onClick={() => setActiveTab('invest')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'var(--font-display)',
                fontWeight: 600,
                fontSize: '14px',
                backgroundColor: activeTab === 'invest' ? 'rgba(139, 92, 246, 0.1)' : 'transparent',
                color: activeTab === 'invest' ? '#A78BFA' : 'var(--text-muted)',
                transition: 'all 0.2s ease'
              }}
            >
              <Landmark size={16} /> Invest
            </button>
            <button 
              onClick={() => setActiveTab('referrals')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'var(--font-display)',
                fontWeight: 600,
                fontSize: '14px',
                backgroundColor: activeTab === 'referrals' ? 'rgba(139, 92, 246, 0.1)' : 'transparent',
                color: activeTab === 'referrals' ? '#A78BFA' : 'var(--text-muted)',
                transition: 'all 0.2s ease'
              }}
            >
              <Share2 size={16} /> Referrals
            </button>
          </nav>

          {/* User Info & Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            
            {/* Wallet Balance widget */}
            <div 
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 14px',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--border-color)',
                borderRadius: '20px',
                fontSize: '14px',
                fontWeight: 500
              }}
            >
              <Wallet size={14} style={{ color: 'var(--color-success)' }} />
              <span style={{ color: 'var(--text-muted)' }}>Wallet: </span>
              <span style={{ color: '#FFFFFF', fontWeight: 600 }}>
                ${parseFloat(user?.walletBalance || 0).toFixed(2)}
              </span>
            </div>

            {/* Profile trigger */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
              <User size={14} />
              <span>{user?.fullName.split(' ')[0]}</span>
            </div>

            {/* Logout button */}
            <button 
              onClick={logout}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: '6px'
              }}
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>

        </div>
      </header>

      {/* Main Page Content */}
      <main 
        style={{
          flex: 1,
          maxWidth: '1280px',
          width: '100%',
          margin: '0 auto',
          padding: '40px 24px'
        }}
      >
        {renderActivePage()}
      </main>

      {/* Footer */}
      <footer 
        style={{ 
          borderTop: '1px solid var(--border-color)', 
          padding: '24px', 
          textAlign: 'center', 
          fontSize: '12px',
          color: 'var(--text-muted)',
          marginTop: 'auto'
        }}
      >
        &copy; {new Date().getFullYear()} Quantum Yield MERN Platform. Idempotent daily ledger calculations.
      </footer>
    </div>
  );
};

const App = () => {
  return (
    <React.StrictMode>
      <AppContent />
    </React.StrictMode>
  );
};

export default App;
