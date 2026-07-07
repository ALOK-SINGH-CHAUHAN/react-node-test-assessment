import React from 'react';

function Composer({
  username,
  setUsername,
  messageText,
  setMessageText,
  selectedImage,
  imagePreview,
  handleImageSelect,
  removeImage,
  handleSendMessage,
  loading,
  fileInputRef,
}) {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const isSendDisabled = loading || (!messageText.trim() && !selectedImage) || messageText.length > 500;

  return (
    <div className="composer-wrapper">
      {imagePreview && (
        <div className="upload-card">
          <div className="upload-preview-wrapper">
            <img src={imagePreview} alt="Upload preview" className="upload-preview" />
            <button type="button" onClick={removeImage} className="remove-upload-btn" aria-label="Remove image">
              ×
            </button>
          </div>
          <div className="upload-meta">
            <span className="upload-filename">
              📷 {selectedImage ? selectedImage.name : 'Image'} <span className="upload-success-badge">✓ Ready to upload</span>
            </span>
            <span className="upload-size">{(selectedImage?.size / 1024).toFixed(1)} KB</span>
          </div>
        </div>
      )}

      <div className="composer">
        <div className="composer-input-section">
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="username-input"
            disabled={loading}
          />
          <textarea
            placeholder="Write a message..."
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyDown={handleKeyDown}
            className="message-textarea"
            disabled={loading}
            maxLength={600}
          />
        </div>

        <div className="composer-actions">
          <div className="composer-left-actions">
            <label className="image-upload-label" title="Attach an image">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                disabled={loading}
                style={{ display: 'none' }}
              />
              <svg className="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              <span>Attach Image</span>
            </label>
            {messageText.length > 0 && (
              <span className={`char-counter ${messageText.length > 500 ? 'char-over-limit' : ''}`}>
                {messageText.length} / 500
              </span>
            )}
          </div>
          
          <button
            type="button"
            onClick={handleSendMessage}
            className="send-button"
            disabled={isSendDisabled}
          >
            {loading ? (
              <span className="btn-spinner"></span>
            ) : (
              <>
                <span>Send</span>
                <svg className="send-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Composer;
