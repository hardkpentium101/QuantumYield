import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import ROIChart from '../components/ROIChart';
import InvestmentTable from '../components/InvestmentTable';
import { Wallet, Landmark, PiggyBank, Share2, Play, Plus, RefreshCw, Layers } from 'lucide-react';

const Dashboard = () => {
  const { user, deposit, refreshUser } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Deposit state
  const [depositAmount, setDepositAmount] = useState('');
  const [depositLoading, setDepositLoading] = useState(false);
  const [depositSuccess, setDepositSuccess] = useState('');
  
  // ROI Trigger state
  const [roiDate, setRoiDate] = useState(new Date().toISOString().slice(0, 10));
  const [roiLoading, setRoiLoading] = useState(false);
  const [roiSuccess, setRoiSuccess] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/dashboard');
      setData(response.data);
      setError('');
    } catch (err) {
      console.error('Fetch dashboard error:', err);
      setError('Failed to fetch dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleDeposit = async (e) => {
    e.preventDefault();
    const amt = parseFloat(depositAmount);
    if (isNaN(amt) || amt <= 0) {
      setError('Please enter a valid deposit amount');
      return;
    }
    
    setDepositLoading(true);
    setDepositSuccess('');
    const result = await deposit(amt);
    setDepositLoading(false);
    
    if (result.success) {
      setDepositSuccess(`Successfully funded wallet with $${amt.toFixed(2)}`);
      setDepositAmount('');
      // Refresh dashboard data
      fetchDashboardData();
    } else {
      setError(result.message);
    }
  };

  const handleTriggerROI = async (e) => {
    e.preventDefault();
    setRoiLoading(true);
    setRoiSuccess('');
    
    try {
      const response = await api.post('/admin/run-roi', { dateStr: roiDate });
      setRoiSuccess(response.data.message);
      
      // Fetch latest updates and update user context
      await refreshUser();
      await fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to trigger daily ROI.');
    } finally {
      setRoiLoading(false);
    }
  };

  if (loading && !data) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: '16px' }}>
        <RefreshCw className="animate-spin" size={48} style={{ color: 'var(--color-primary)' }} />
        <span style={{ color: 'var(--text-muted)' }}>Loading your dashboard...</span>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
          .animate-spin {
            animation: spin 1s linear infinite;
          }
        `}</style>
      </div>
    );
  }

  const stats = data?.stats || { walletBalance: 0, totalROI: 0, todayROI: 0, totalLevelIncome: 0 };
  const levelIncomeBreakdown = data?.levelIncomeBreakdown || {};

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Top Banner */}
      <div 
        className="glass-card" 
        style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          flexWrap: 'wrap',
          gap: '20px',
          background: 'linear-gradient(135deg, rgba(22, 28, 45, 0.7) 0%, rgba(139, 92, 246, 0.05) 100%)'
        }}
      >
        <div>
          <h2 style={{ fontSize: '28px', color: '#FFFFFF', marginBottom: '4px' }}>
            Welcome, {user?.fullName}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            Keep track of your investment income and level commissions
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>YOUR REFERRAL CODE</div>
            <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary-hover)', letterSpacing: '1px' }}>
              {user?.referralCode}
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div 
          style={{ 
            padding: '16px', 
            backgroundColor: 'rgba(239, 68, 68, 0.1)', 
            border: '1px solid rgba(239, 68, 68, 0.2)', 
            borderRadius: '12px', 
            color: '#EF4444',
            fontSize: '14px'
          }}
        >
          {error}
        </div>
      )}

      {/* Stats Cards Grid */}
      <div className="dashboard-grid">
        <StatCard 
          title="Wallet Balance" 
          value={`$${stats.walletBalance.toFixed(2)}`} 
          icon={Wallet} 
          colorClass="violet"
        />
        <StatCard 
          title="Active Investments" 
          value={`$${(data?.investments?.filter(i => i.status === 'active').reduce((acc, i) => acc + parseFloat(i.amount), 0) || 0).toFixed(2)}`} 
          icon={Landmark} 
          colorClass="amber"
          subtext={`${data?.investments?.filter(i => i.status === 'active').length || 0} active plans`}
        />
        <StatCard 
          title="Total ROI Earned" 
          value={`$${stats.totalROI.toFixed(2)}`} 
          icon={PiggyBank} 
          colorClass="emerald"
          subtext={`+$${stats.todayROI.toFixed(2)} credited today`}
        />
        <StatCard 
          title="Referral Income" 
          value={`$${stats.totalLevelIncome.toFixed(2)}`} 
          icon={Share2} 
          colorClass="violet"
          subtext="Commissions up to depth 5"
        />
      </div>

      {/* Level Income breakdown and Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }} className="responsive-row">
        <style>{`
          @media (min-width: 1024px) {
            .responsive-row {
              grid-template-columns: 2.2fr 1.2fr !important;
            }
          }
        `}</style>
        
        {/* Earnings Chart */}
        <ROIChart data={data?.chartData} />

        {/* Level Breakdown Grid */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '18px', color: '#FFFFFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layers size={18} style={{ color: 'var(--color-primary-hover)' }} /> Level Income Breakdown
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {Object.keys(levelIncomeBreakdown).length > 0 ? (
              Object.entries(levelIncomeBreakdown).map(([level, amount]) => (
                <div 
                  key={level} 
                  style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    padding: '12px 16px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(255, 255, 255, 0.04)',
                    borderRadius: '8px'
                  }}
                >
                  <span style={{ fontSize: '14px', fontWeight: 600 }}>Level {level} Commission</span>
                  <span style={{ fontSize: '15px', color: 'var(--color-success)', fontWeight: 700 }}>
                    ${amount.toFixed(2)}
                  </span>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: '13px' }}>
                No referral commissions earned yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action forms and Investment Table */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }} className="responsive-bottom-row">
        <style>{`
          @media (min-width: 900px) {
            .responsive-bottom-row {
              grid-template-columns: 1fr 1fr !important;
            }
          }
        `}</style>

        {/* Fund Wallet Card */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '18px', color: '#FFFFFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={18} style={{ color: 'var(--color-success)' }} /> Mock Deposit Funds
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            Instantly top up your balance. This simulates external bank card deposits.
          </p>
          {depositSuccess && (
            <div style={{ padding: '8px 12px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '6px', fontSize: '13px' }}>
              {depositSuccess}
            </div>
          )}
          <form onSubmit={handleDeposit} style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
            <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label className="form-label">Deposit Amount ($)</label>
              <input 
                type="number" 
                className="form-input" 
                placeholder="e.g. 500"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                min="1"
                required
              />
            </div>
            <button type="submit" className="btn btn-success" disabled={depositLoading} style={{ height: '45px' }}>
              {depositLoading ? 'Depositing...' : 'Deposit'}
            </button>
          </form>
        </div>

        {/* Admin ROI Trigger Card */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '18px', color: '#FFFFFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Play size={18} style={{ color: 'var(--color-primary-hover)' }} /> Developer Tools — Trigger ROI
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            Manually trigger the cron job for any day to credit ROI and referral commissions.
          </p>
          {roiSuccess && (
            <div style={{ padding: '8px 12px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '6px', fontSize: '13px' }}>
              {roiSuccess}
            </div>
          )}
          <form onSubmit={handleTriggerROI} style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
            <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label className="form-label">ROI Calculation Date</label>
              <input 
                type="date" 
                className="form-input" 
                value={roiDate}
                onChange={(e) => setRoiDate(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={roiLoading} style={{ height: '45px' }}>
              {roiLoading ? 'Processing...' : 'Run ROI'}
            </button>
          </form>
        </div>
      </div>

      {/* Investment List */}
      <InvestmentTable investments={data?.investments} />

    </div>
  );
};

export default Dashboard;
