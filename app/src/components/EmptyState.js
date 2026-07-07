import React from 'react';

function EmptyState({ type }) {
  if (type === 'search') {
    return (
      <div className="empty-state">
        <div className="empty-icon-wrapper">
          <span className="empty-emoji">🔍</span>
        </div>
        <h3>No messages found</h3>
        <p>Try another keyword.</p>
      </div>
    );
  }

  return (
    <div className="empty-state">
      <div className="empty-icon-wrapper">
        <span className="empty-emoji">💬</span>
      </div>
      <h3>No messages yet</h3>
      <p>Start the conversation.</p>
    </div>
  );
}

export default EmptyState;
