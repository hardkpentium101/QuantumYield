import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ReferralTree from '../components/ReferralTree';
import { Copy, Check, Users, DollarSign, ArrowUpRight, Award, RefreshCw } from 'lucide-react';

const Referrals = () => {
  const { user } = useAuth();
  const [tree, setTree] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const fetchReferralData = async () => {
    try {
      setLoading(true);
      const [treeRes, logsRes] = await Promise.all([
        api.get('/referrals/tree'),
        api.get('/referrals/income')
      ]);
      setTree(treeRes.data);
      setLogs(logsRes.data);
      setError('');
    } catch (err) {
      console.error('Fetch referrals error:', err);
      setError('Failed to fetch referral tree or logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReferralData();
  }, []);

  const getReferralLink = () => {
    return `${window.location.origin}?ref=${user?.referralCode}`;
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(getReferralLink());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading && !tree) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: '16px' }}>
        <RefreshCw className="animate-spin" size={48} style={{ color: 'var(--color-primary)' }} />
        <span style={{ color: 'var(--text-muted)' }}>Loading referral structure...</span>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Title */}
      <div>
        <h2 style={{ fontSize: '28px', color: '#FFFFFF', marginBottom: '8px' }}>Referral Network</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
          Invite others, build your team, and earn level-based commissions up to any depth of the network.
        </p>
      </div>

      {error && (
        <div style={{ padding: '16px', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '12px', fontSize: '14px' }}>
          {error}
        </div>
      )}

      {/* Share Box & Quick Stats */}
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: '1fr', 
          gap: '24px' 
        }}
        className="referral-top-row"
      >
        <style>{`
          @media (min-width: 900px) {
            .referral-top-row {
              grid-template-columns: 1.8fr 1.2fr !important;
            }
          }
        `}</style>

        {/* Share Link Card */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '18px', color: '#FFFFFF' }}>Share Referral Invitation</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            Give this link to your friends. When they register, they will be registered under your downline, and you will earn commissions from all their future active plans.
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <input 
              type="text" 
              className="form-input" 
              readOnly 
              value={getReferralLink()} 
              style={{ flex: 1, minWidth: '220px', fontFamily: 'monospace', fontSize: '13px', backgroundColor: 'rgba(15, 23, 42, 0.8)' }}
            />
            <button onClick={handleCopyLink} className="btn btn-primary" style={{ gap: '8px' }}>
              {copied ? (
                <>
                  <Check size={16} /> Copied!
                </>
              ) : (
                <>
                  <Copy size={16} /> Copy Link
                </>
              )}
            </button>
          </div>
        </div>

        {/* Downline Quick Stats */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '18px', color: '#FFFFFF' }}>Downline Summary</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
            <span style={{ fontSize: '14px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={16} /> Total Downline Size
            </span>
            <span style={{ fontSize: '16px', fontWeight: 700, color: '#FFFFFF' }}>
              {tree ? tree.length + tree.reduce((acc, node) => acc + (node.children?.length || 0), 0) : 0} Members
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '14px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <DollarSign size={16} /> Total Commission Earned
            </span>
            <span style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-success)' }}>
              ${logs.reduce((sum, log) => sum + parseFloat(log.amount), 0).toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Main Referral Content Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }} className="referral-main-row">
        <style>{`
          @media (min-width: 1024px) {
            .referral-main-row {
              grid-template-columns: 1.8fr 1.2fr !important;
            }
          }
        `}</style>

        {/* Tree visualizer */}
        <ReferralTree tree={tree} />

        {/* Level Commission Ledger logs */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxHeight: '600px', overflowY: 'auto' }}>
          <h3 style={{ fontSize: '18px', color: '#FFFFFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ArrowUpRight size={18} style={{ color: 'var(--color-success)' }} /> Referral Commissions Ledger
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {logs.length > 0 ? (
              logs.map((log) => {
                const dateStr = new Date(log.processedAt).toLocaleDateString();
                const timeStr = new Date(log.processedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                
                return (
                  <div 
                    key={log._id} 
                    style={{ 
                      padding: '12px',
                      background: 'rgba(255, 255, 255, 0.02)',
                      border: '1px solid rgba(255, 255, 255, 0.04)',
                      borderRadius: '8px',
                      fontSize: '13px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontWeight: 600, color: '#FFFFFF' }}>
                        {log.sourceUserId?.fullName || 'User'}
                      </span>
                      <span style={{ color: 'var(--color-success)', fontWeight: 700 }}>
                        +${parseFloat(log.amount).toFixed(4)}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '11px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Award size={12} /> Level {log.level} Commission
                      </span>
                      <span>
                        {dateStr} {timeStr}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                No commission history found.
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

export default Referrals;
