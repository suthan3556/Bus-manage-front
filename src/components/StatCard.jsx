import React from 'react';

const StatCard = ({ label, value, helper, icon: Icon, tone = 'purple' }) => {
  return (
    <div className="stat-card">
      <div style={{ minWidth: 0 }}>
        <p className="stat-label">{label}</p>
        <p className="stat-value">{value}</p>
        {helper ? <p className="stat-helper">{helper}</p> : null}
      </div>
      {Icon ? (
        <div className={`stat-icon ${tone}`}>
          <Icon size={22} />
        </div>
      ) : null}
    </div>
  );
};

export default StatCard;
