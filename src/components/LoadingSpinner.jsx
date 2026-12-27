import React from 'react';

const LoadingSpinner = ({ label = 'Loading data...' }) => {
  return (
    <div className="loading-wrap" role="status">
      <div className="spinner" />
      <span>{label}</span>
    </div>
  );
};

export default LoadingSpinner;
