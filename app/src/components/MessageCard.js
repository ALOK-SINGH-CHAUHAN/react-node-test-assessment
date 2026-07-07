import React, { useState, useEffect } from 'react';
import { useToast } from '../context/ToastContext';

function MessageCard({ msg, onDelete, API_BASE_URL }) {
  const { showToast } = useToast();

  const getRelativeTime = (timestamp) => {
    const now = new Date();
    const date = new Date(timestamp);
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 10) {
      return 'Just now';
    }
    if (diffInSeconds < 60) {
      return `${diffInSeconds}s ago`;
    }
    
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    }

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    }

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) {
      return 'Yesterday';
    }
    if (diffInDays < 7) {
      return `${diffInDays}d ago`;
    }

    return date.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' + date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };

  const [relativeTime, setRelativeTime] = useState(getRelativeTime(msg.created_at));

  useEffect(() => {
    setRelativeTime(getRelativeTime(msg.created_at));

    const interval = setInterval(() => {
      setRelativeTime(getRelativeTime(msg.created_at));
    }, 30000); // update every 30s

    return () => clearInterval(interval);
  }, [msg.created_at]);

  const getAvatarColor = (name) => {
    if (!name) return '#a5b4fc';
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash) % 360;
    return `hsl(${hue}, 60%, 55%)`;
  };

  const handleCopy = () => {
    if (msg.message) {
      navigator.clipboard.writeText(msg.message)
        .then(() => {
          showToast('Message copied', 'success');
        })
        .catch((err) => {
          console.error('Failed to copy text:', err);
          showToast('Failed to copy message', 'error');
        });
    }
  };

  return (
    <div className="message-item">
      <div
        className="avatar"
        style={{ backgroundColor: getAvatarColor(msg.username) }}
      >
        {msg.username ? msg.username.charAt(0).toUpperCase() : '?'}
      </div>
      <div className="message-content">
        <div className="message-header">
          <span className="message-username">{msg.username}</span>
          <span className="message-time" title={new Date(msg.created_at).toLocaleString()}>
            {relativeTime}
          </span>
        </div>
        {msg.image_url && (
          <div className="message-image">
            <img
              src={`${API_BASE_URL}${msg.image_url}`}
              alt="Shared attachment"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>
        )}
        {msg.message && <div className="message-text">{msg.message}</div>}
      </div>
      
      {/* Hover action button panel */}
      <div className="message-hover-actions">
        {msg.message && (
          <button
            className="card-action-btn copy-btn"
            onClick={handleCopy}
            aria-label="Copy message"
            title="Copy message"
          >
            📋
          </button>
        )}
        <button
          className="card-action-btn delete-btn"
          onClick={() => onDelete(msg.id)}
          aria-label="Delete message"
          title="Delete message"
        >
          🗑
        </button>
      </div>
    </div>
  );
}

export default MessageCard;
