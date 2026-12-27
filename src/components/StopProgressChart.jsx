import React from 'react';

const StopProgressChart = ({ stops = [] }) => {
  if (!stops.length) {
    return <p className="cell-secondary">No bus stops available.</p>;
  }

  return (
    <div className="stop-bar-list">
      {stops.map((stop) => {
        const total = stop.studentCount ?? stop.totalStudents ?? 0;
        const present = stop.presentCount ?? 0;
        const pct = total > 0 ? Math.round((present / total) * 100) : 0;
        return (
          <div key={stop._id || stop.name}>
            <div className="stop-bar-item-head">
              <span style={{ fontWeight: 600, color: '#1f1235' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: '#ede9fe',
                    color: '#6d28d9',
                    fontSize: 11.5,
                    fontWeight: 700,
                    marginRight: 8,
                  }}
                >
                  {stop.sequence}
                </span>
                {stop.name}
              </span>
              <span style={{ color: '#5a4b75', fontSize: 12.5, fontWeight: 600 }}>
                {present} / {total} present ({pct}%)
              </span>
            </div>
            <div className="progress-track">
              <div
                className={`progress-fill ${pct >= 75 ? 'green' : ''}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StopProgressChart;
