import React from 'react';

const StatCard = ({ title, value, icon: Icon, colorClass = 'violet', subtext }) => {
  const colorMap = {
    violet: {
      bg: 'rgba(139, 92, 246, 0.1)',
      border: 'rgba(139, 92, 246, 0.2)',
      text: '#A78BFA'
    },
    emerald: {
      bg: 'rgba(16, 185, 129, 0.1)',
      border: 'rgba(16, 185, 129, 0.2)',
      text: '#34D399'
    },
    amber: {
      bg: 'rgba(245, 158, 11, 0.1)',
      border: 'rgba(245, 158, 11, 0.2)',
      text: '#FBBF24'
    },
    rose: {
      bg: 'rgba(239, 68, 68, 0.1)',
      border: 'rgba(239, 68, 68, 0.2)',
      text: '#F87171'
    }
  };

  const selectedColor = colorMap[colorClass] || colorMap.violet;

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-muted)' }}>{title}</span>
        <div 
          style={{ 
            width: '40px', 
            height: '40px', 
            borderRadius: '10px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            backgroundColor: selectedColor.bg,
            border: `1px solid ${selectedColor.border}`,
            color: selectedColor.text
          }}
        >
          {Icon && <Icon size={20} />}
        </div>
      </div>
      <div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 700, color: '#FFFFFF' }}>
          {value}
        </div>
        {subtext && (
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {subtext}
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
