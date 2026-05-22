import React, { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Landmark, Shield, Zap, Coins, CheckCircle, ArrowRight } from 'lucide-react';

const Invest = () => {
  const { user, refreshUser } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState('basic');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const plans = {
    basic: {
      name: 'Basic Plan',
      icon: Shield,
      roi: '0.5%',
      duration: '30 Days',
      totalReturn: '15%',
      minInvest: '$100',
      description: 'Ideal for beginners seeking stable, low-risk daily returns with short lock-up periods.',
      color: '#34D399',
      border: 'rgba(16, 185, 129, 0.2)',
      bg: 'rgba(16, 185, 129, 0.05)'
    },
    standard: {
      name: 'Standard Plan',
      icon: Landmark,
      roi: '0.8%',
      duration: '60 Days',
      totalReturn: '48%',
      minInvest: '$500',
      description: 'Optimized yield rate balancing medium-term maturity and increased performance incentives.',
      color: '#FBBF24',
      border: 'rgba(245, 158, 11, 0.2)',
      bg: 'rgba(245, 158, 11, 0.05)'
    },
    premium: {
      name: 'Premium Plan',
      icon: Zap,
      roi: '1.2%',
      duration: '90 Days',
      totalReturn: '108%',
      minInvest: '$1,000',
      description: 'High-yield growth strategy designed for long-term compounding and maximum asset multiplier.',
      color: '#A78BFA',
      border: 'rgba(139, 92, 246, 0.2)',
      bg: 'rgba(139, 92, 246, 0.05)'
    }
  };

  const handleInvest = async (e) => {
    e.preventDefault();
    const investAmount = parseFloat(amount);

    if (isNaN(investAmount) || investAmount <= 0) {
      setError('Please enter a valid investment amount');
      return;
    }

    const minAmount = selectedPlan === 'basic' ? 100 : selectedPlan === 'standard' ? 500 : 1000;
    if (investAmount < minAmount) {
      setError(`Minimum investment for the ${plans[selectedPlan].name} is $${minAmount}`);
      return;
    }

    if (parseFloat(user?.walletBalance || 0) < investAmount) {
      setError('Insufficient wallet balance. Please add funds on your dashboard first.');
      return;
    }

    setError('');
    setLoading(true);
    setSuccess('');

    try {
      const response = await api.post('/investments', {
        plan: selectedPlan,
        amount: investAmount
      });
      
      setSuccess(`Successfully invested $${investAmount.toFixed(2)} in the ${plans[selectedPlan].name}!`);
      setAmount('');
      await refreshUser(); // Update the header wallet balance
    } catch (err) {
      setError(err.response?.data?.message || 'Investment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Title */}
      <div>
        <h2 style={{ fontSize: '28px', color: '#FFFFFF', marginBottom: '8px' }}>Purchase Investment Plans</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
          Select a dynamic yield rate. All contracts snapshot rates at purchase to hedge against future adjustments.
        </p>
      </div>

      {/* Plan Card Grid */}
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
          gap: '24px' 
        }}
      >
        {Object.entries(plans).map(([key, plan]) => {
          const PlanIcon = plan.icon;
          const isSelected = selectedPlan === key;
          
          return (
            <div 
              key={key}
              onClick={() => {
                setSelectedPlan(key);
                setError('');
                setSuccess('');
              }}
              style={{
                cursor: 'pointer',
                background: isSelected ? plan.bg : 'var(--bg-card)',
                borderColor: isSelected ? plan.color : 'var(--border-color)',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderRadius: 'var(--radius-lg)',
                padding: '32px 24px',
                boxShadow: isSelected ? `0 10px 30px -10px ${plan.color}33` : 'var(--shadow-premium)',
                transform: isSelected ? 'translateY(-4px)' : 'none',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                display: 'flex',
                flexDirection: 'column',
                gap: '20px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div 
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    backgroundColor: `rgba(255,255,255,0.03)`,
                    border: `1px solid ${plan.border}`,
                    color: plan.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <PlanIcon size={24} />
                </div>
                <span 
                  style={{ 
                    fontSize: '11px', 
                    fontWeight: 700, 
                    color: plan.color,
                    borderColor: plan.border,
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    padding: '2px 8px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.02)'
                  }}
                >
                  {plan.duration} LOCK
                </span>
              </div>

              <div>
                <h3 style={{ fontSize: '22px', color: '#FFFFFF', marginBottom: '8px' }}>{plan.name}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', minHeight: '60px' }}>{plan.description}</p>
              </div>

              <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>DAILY ROI</div>
                  <div style={{ fontSize: '20px', fontWeight: 700, color: plan.color }}>{plan.roi}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>TOTAL PROFIT</div>
                  <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color-success)' }}>+{plan.totalReturn}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>MIN DEPOSIT</div>
                  <div style={{ fontSize: '20px', fontWeight: 700, color: '#FFFFFF' }}>{plan.minInvest}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Checkout Form */}
      <div className="glass-card" style={{ maxWidth: '600px', margin: '0 auto', width: '100%' }}>
        <h3 style={{ fontSize: '18px', color: '#FFFFFF', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Coins size={18} style={{ color: 'var(--color-primary-hover)' }} /> Confirm Investment
        </h3>

        {error && (
          <div style={{ padding: '12px 16px', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{ padding: '12px 16px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '8px', fontSize: '13px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle size={16} /> {success}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 16px', backgroundColor: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.04)', borderRadius: '8px', marginBottom: '24px', fontSize: '14px' }}>
          <span>Your Wallet Balance:</span>
          <span style={{ fontWeight: 700, color: '#FFFFFF' }}>
            ${parseFloat(user?.walletBalance || 0).toFixed(2)}
          </span>
        </div>

        <form onSubmit={handleInvest} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="form-group">
            <label className="form-label">
              Investment Amount for {plans[selectedPlan].name} (USD)
            </label>
            <input 
              type="number"
              className="form-input"
              placeholder={`Min ${selectedPlan === 'basic' ? '100' : selectedPlan === 'standard' ? '500' : '1000'}`}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Initializing portfolio...' : (
              <>
                Invest Now <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
      </div>

    </div>
  );
};

export default Invest;
