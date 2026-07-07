import React from 'react';

function LoadingSkeleton() {
  return (
    <div className="skeleton-list">
      {[1, 2, 3].map((n) => (
        <div key={n} className="skeleton-card">
          <div className="skeleton-avatar"></div>
          <div className="skeleton-content">
            <div className="skeleton-header">
              <div className="skeleton-username"></div>
              <div className="skeleton-time"></div>
            </div>
            <div className="skeleton-text-line line-1"></div>
            <div className="skeleton-text-line line-2"></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default LoadingSkeleton;
