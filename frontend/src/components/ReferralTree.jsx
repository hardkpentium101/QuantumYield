import React, { useState } from 'react';
import { ChevronDown, ChevronRight, User, Calendar, DollarSign, Award } from 'lucide-react';

const TreeNode = ({ node }) => {
  const hasChildren = node.children && node.children.length > 0;
  // Collapse by default for depth >= 3
  const [isExpanded, setIsExpanded] = useState(node.depth < 3);

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div style={{ marginLeft: node.depth > 1 ? '24px' : '0px', marginTop: '12px' }}>
      <div 
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px 16px',
          background: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid rgba(255, 255, 255, 0.05)',
          borderRadius: '10px',
          width: 'fit-content',
          minWidth: '320px',
          maxWidth: '100%',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          transition: 'all 0.2s ease',
        }}
        className="tree-node"
      >
        {hasChildren ? (
          <button 
            onClick={toggleExpand}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              padding: '2px'
            }}
          >
            {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
        ) : (
          <div style={{ width: '20px' }} />
        )}

        <div 
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            backgroundColor: `rgba(139, 92, 246, ${1 / (node.depth + 1)})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#A78BFA',
            border: '1px solid rgba(139, 92, 246, 0.2)'
          }}
        >
          <User size={16} />
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, color: '#FFFFFF', fontSize: '14px' }}>
            {node.fullName}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            Code: {node.referralCode}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
          <span 
            style={{ 
              fontSize: '11px', 
              color: 'var(--color-success)', 
              fontWeight: 600,
              padding: '2px 6px',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '2px'
            }}
          >
            <DollarSign size={10} /> {node.totalInvested.toFixed(2)}
          </span>
          <span 
            style={{ 
              fontSize: '10px', 
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Calendar size={10} /> {formatDate(node.createdAt)}
          </span>
        </div>

        <span 
          style={{
            fontSize: '10px',
            fontWeight: 700,
            color: 'var(--color-primary-hover)',
            border: '1px solid rgba(139, 92, 246, 0.3)',
            padding: '2px 6px',
            borderRadius: '8px',
            backgroundColor: 'rgba(139, 92, 246, 0.05)',
            marginLeft: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '2px'
          }}
        >
          <Award size={10} /> L{node.depth}
        </span>
      </div>

      {hasChildren && isExpanded && (
        <div 
          style={{ 
            borderLeft: '1px dashed rgba(255, 255, 255, 0.1)', 
            marginLeft: '15px', 
            paddingLeft: '15px' 
          }}
        >
          {node.children.map(child => (
            <TreeNode key={child._id} node={child} />
          ))}
        </div>
      )}
      <style>{`
        .tree-node:hover {
          background-color: rgba(255, 255, 255, 0.05) !important;
          border-color: rgba(139, 92, 246, 0.2) !important;
          transform: translateX(4px);
        }
      `}</style>
    </div>
  );
};

const ReferralTree = ({ tree }) => {
  if (!tree || tree.length === 0) {
    return (
      <div 
        className="glass-card" 
        style={{ 
          padding: '40px', 
          textAlign: 'center', 
          color: 'var(--text-muted)' 
        }}
      >
        You do not have any referrals yet. Invite others using your referral code!
      </div>
    );
  }

  return (
    <div className="glass-card" style={{ overflowX: 'auto', padding: '24px' }}>
      <h3 style={{ fontSize: '18px', color: '#FFFFFF', marginBottom: '16px' }}>Interactive Referral Tree</h3>
      <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '24px' }}>
        Showing your downline organization. Click on parent nodes to collapse or expand branches.
      </p>
      <div style={{ minWidth: '400px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {tree.map(node => (
          <TreeNode key={node._id} node={node} />
        ))}
      </div>
    </div>
  );
};

export default ReferralTree;
