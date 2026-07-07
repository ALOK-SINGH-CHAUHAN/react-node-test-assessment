import React from 'react';
import { usePusher } from '../context/PusherContext';

function Header() {
  const { connectionStatus } = usePusher();

  const getStatusBadge = () => {
    switch (connectionStatus) {
      case 'connected':
        return { className: 'badge-connected', label: '🟢 Live' };
      case 'connecting':
        return { className: 'badge-connecting', label: '⚪ Connecting...' };
      default:
        return { className: 'badge-offline', label: '🔴 Offline' };
    }
  };

  const status = getStatusBadge();

  return (
    <header className="App-header">
      <div className="header-brand">
        <span className="logo-icon">💬</span>
        <h1>Chat App</h1>
      </div>
      <div className="header-status">
        <span className={`status-badge ${status.className}`}>
          {status.label}
        </span>
      </div>
    </header>
  );
}

export default Header;
