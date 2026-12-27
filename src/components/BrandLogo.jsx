import React from 'react';
import { BusFront } from 'lucide-react';

const BrandLogo = ({ light = false, compact = false }) => {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
      <div
        style={{
          width: compact ? 36 : 42,
          height: compact ? 36 : 42,
          borderRadius: 12,
          background: light
            ? 'linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)'
            : 'linear-gradient(135deg, #7c3aed 0%, #4c1d95 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          boxShadow: '0 6px 16px rgba(109, 40, 217, 0.35)',
          flexShrink: 0,
        }}
      >
        <BusFront size={compact ? 19 : 22} />
      </div>
      <div style={{ lineHeight: 1.15 }}>
        <div
          style={{
            fontWeight: 800,
            fontSize: compact ? 15 : 16.5,
            letterSpacing: '-0.02em',
            color: light ? '#fff' : '#1f1235',
          }}
        >
          VCET Bus
        </div>
        <div
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: light ? '#c4b5fd' : '#6d28d9',
            letterSpacing: '0.03em',
          }}
        >
          E46 Attendance
        </div>
      </div>
    </div>
  );
};

export default BrandLogo;
