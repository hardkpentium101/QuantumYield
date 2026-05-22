import React from 'react';

const InvestmentTable = ({ investments }) => {
  if (!investments || investments.length === 0) {
    return (
      <div 
        className="glass-card" 
        style={{ 
          padding: '40px', 
          textAlign: 'center', 
          color: 'var(--text-muted)' 
        }}
      >
        You have no investments yet. Go to the "Invest" tab to purchase a plan!
      </div>
    );
  }

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'active':
        return {
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          color: '#10B981',
          border: '1px solid rgba(16, 185, 129, 0.2)'
        };
      case 'completed':
        return {
          backgroundColor: 'rgba(139, 92, 246, 0.1)',
          color: '#A78BFA',
          border: '1px solid rgba(139, 92, 246, 0.2)'
        };
      default:
        return {
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          color: '#EF4444',
          border: '1px solid rgba(239, 68, 68, 0.2)'
        };
    }
  };

  return (
    <div className="glass-card" style={{ overflowX: 'auto', padding: '0px' }}>
      <div style={{ padding: '24px 24px 16px 24px' }}>
        <h3 style={{ fontSize: '18px', color: '#FFFFFF' }}>Active & Completed Investments</h3>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '13px' }}>
            <th style={{ padding: '16px 24px' }}>Plan</th>
            <th style={{ padding: '16px 24px' }}>Amount</th>
            <th style={{ padding: '16px 24px' }}>Daily ROI Rate</th>
            <th style={{ padding: '16px 24px' }}>Earned So Far</th>
            <th style={{ padding: '16px 24px' }}>Duration</th>
            <th style={{ padding: '16px 24px' }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {investments.map((inv) => {
            const startDateStr = new Date(inv.startDate).toLocaleDateString();
            const endDateStr = new Date(inv.endDate).toLocaleDateString();
            const dailyRoiPercentage = (parseFloat(inv.dailyRoiRate) * 100).toFixed(1);

            return (
              <tr 
                key={inv._id} 
                style={{ 
                  borderBottom: '1px solid rgba(255, 255, 255, 0.03)', 
                  fontSize: '14px',
                  color: 'var(--text-main)',
                  transition: 'background-color 0.2s ease'
                }}
                className="table-row-hover"
              >
                <td style={{ padding: '18px 24px', fontWeight: 600, textTransform: 'capitalize' }}>
                  {inv.plan}
                </td>
                <td style={{ padding: '18px 24px', fontWeight: 500 }}>
                  ${parseFloat(inv.amount).toFixed(2)}
                </td>
                <td style={{ padding: '18px 24px', color: 'var(--color-success)' }}>
                  {dailyRoiPercentage}%
                </td>
                <td style={{ padding: '18px 24px', fontWeight: 500, color: 'var(--color-success)' }}>
                  ${parseFloat(inv.totalEarned).toFixed(2)}
                </td>
                <td style={{ padding: '18px 24px', fontSize: '13px', color: 'var(--text-muted)' }}>
                  {startDateStr} - {endDateStr}
                </td>
                <td style={{ padding: '18px 24px' }}>
                  <span 
                    style={{ 
                      padding: '4px 10px', 
                      borderRadius: '12px', 
                      fontSize: '12px', 
                      fontWeight: 600,
                      textTransform: 'capitalize',
                      display: 'inline-block',
                      ...getStatusBadgeStyle(inv.status)
                    }}
                  >
                    {inv.status}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <style>{`
        .table-row-hover:hover {
          background-color: rgba(255, 255, 255, 0.02);
        }
      `}</style>
    </div>
  );
};

export default InvestmentTable;
