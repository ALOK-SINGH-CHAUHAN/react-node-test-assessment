import React from 'react';

function SearchBar({ searchQuery, setSearchQuery, searchLoading }) {
  return (
    <div className="search-bar-wrapper">
      <div className="search-bar">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder="Search previous messages..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
        {searchLoading && <span className="search-spinner"></span>}
        {searchQuery && (
          <button
            type="button"
            className="clear-search-btn"
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>
      {searchQuery && (
        <div className="search-status-text">
          {searchLoading ? '⏳ Searching...' : 'Loading results...'}
        </div>
      )}
    </div>
  );
}

export default SearchBar;
