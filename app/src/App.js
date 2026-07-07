import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { ToastProvider, useToast } from './context/ToastContext';
import { PusherProvider, usePusher } from './context/PusherContext';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import EmptyState from './components/EmptyState';
import MessageCard from './components/MessageCard';
import Composer from './components/Composer';
import LoadingSkeleton from './components/LoadingSkeleton';
import './App.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

function AppContent() {
  const [messages, setMessages] = useState([]);
  const [username, setUsername] = useState('');
  const [messageText, setMessageText] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Auto-scroll & New Message states
  const [unreadCount, setUnreadCount] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  
  const { showToast } = useToast();
  const { pusher } = usePusher();

  const messagesContainerRef = useRef(null);
  const fileInputRef = useRef(null);

  // Initial fetch of messages
  useEffect(() => {
    fetchMessages();
  }, []);

  // Bind Pusher events
  useEffect(() => {
    if (!pusher) return;

    const channel = pusher.subscribe('messages');

    channel.bind('new-message', (data) => {
      setMessages((prev) => {
        if (prev.some((msg) => msg.id === data.id)) return prev;

        // Auto-scroll / unread indicator logic
        if (messagesContainerRef.current) {
          const scrollTop = messagesContainerRef.current.scrollTop;
          // Since newest is at top, scrollTop === 0 is the top (newest)
          // If user is scrolled near the top (< 100px), auto-scroll to top
          if (scrollTop < 100) {
            setTimeout(() => {
              scrollToTop();
              setUnreadCount(0);
            }, 50);
          } else {
            // User is scrolled down, increment unread banner count
            setUnreadCount((c) => c + 1);
          }
        }
        return [data, ...prev]; // Prepend (newest first)
      });
    });

    channel.bind('message-deleted', (data) => {
      setMessages((prev) => prev.filter((msg) => msg.id !== data.id));
      setSearchResults((prev) => prev.filter((msg) => msg.id !== data.id));
    });

    return () => {
      channel.unbind_all();
      channel.unsubscribe();
    };
  }, [pusher]);

  // Debounced search effect
  useEffect(() => {
    const trimmedQuery = searchQuery.trim();
    
    if (trimmedQuery.length >= 1) {
      setIsSearching(true);
      setSearchLoading(true);
      setError('');

      const delayDebounceFn = setTimeout(async () => {
        try {
          const response = await axios.get(
            `${API_BASE_URL}/api/messages/search?q=${encodeURIComponent(trimmedQuery)}`
          );
          setSearchResults(response.data.messages || []);
        } catch (err) {
          setError('Failed to search messages');
          showToast('Failed to load search results', 'error');
          console.error('Error searching messages:', err);
        } finally {
          setSearchLoading(false);
        }
      }, 300);

      return () => clearTimeout(delayDebounceFn);
    } else {
      setIsSearching(false);
      setSearchResults([]);
      setSearchLoading(false);
    }
  }, [searchQuery]);

  const scrollToTop = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleScroll = () => {
    if (messagesContainerRef.current) {
      const scrollTop = messagesContainerRef.current.scrollTop;
      // Clear unread count when user scrolls to top
      if (scrollTop < 20) {
        setUnreadCount(0);
      }
    }
  };

  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await axios.get(`${API_BASE_URL}/api/messages`);
      setMessages(response.data.messages || []);
    } catch (err) {
      setError('Failed to load messages');
      showToast('Failed to load message feed', 'error');
      console.error('Error fetching messages:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      showToast('Failed to upload', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB');
      showToast('Failed to upload', 'error');
      return;
    }

    setSelectedImage(file);
    setError('');

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
    showToast('Image attached', 'success');
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    showToast('Image removed', 'success');
  };

  const handleSendMessage = async () => {
    if (!username.trim()) {
      setError('Please enter your username');
      showToast('Username is required', 'error');
      return;
    }

    if (!messageText.trim() && !selectedImage) {
      setError('Please enter a message or select an image');
      showToast('Cannot send empty message', 'error');
      return;
    }

    if (messageText.length > 500) {
      setError('Message exceeds 500 character limit');
      showToast('Message over limit', 'error');
      return;
    }

    try {
      setLoading(true);
      setError('');

      let createdMessage = null;

      if (selectedImage) {
        const formData = new FormData();
        formData.append('username', username.trim());
        formData.append('message', messageText.trim());
        formData.append('image', selectedImage);

        const response = await axios.post(`${API_BASE_URL}/api/messages/with-image`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        createdMessage = response.data?.message;
        removeImage();
      } else {
        const response = await axios.post(`${API_BASE_URL}/api/messages`, {
          username: username.trim(),
          message: messageText.trim(),
        });
        createdMessage = response.data?.message;
      }

      setMessageText('');
      showToast('Message sent', 'success');
      setUnreadCount(0);

      // Optimistically insert and scroll to top (newest first)
      if (createdMessage) {
        setMessages((prev) => {
          if (prev.some((msg) => msg.id === createdMessage.id)) return prev;
          return [createdMessage, ...prev];
        });
        setTimeout(scrollToTop, 50);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send message');
      showToast('Failed to send message', 'error');
      console.error('Error sending message:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    try {
      // Optimistic delete for seamless realtime UX
      setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
      setSearchResults((prev) => prev.filter((msg) => msg.id !== messageId));
      showToast('Message deleted', 'success');

      await axios.delete(`${API_BASE_URL}/api/messages/${messageId}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete message');
      showToast('Failed to delete message', 'error');
      console.error('Error deleting message:', err);
      fetchMessages();
    }
  };

  // Drag & Drop event handlers
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.types.includes('Files')) {
      setIsDragging(true);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.types.includes('Files')) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    // Only leave if exiting the drag overlay itself
    if (e.currentTarget === e.target || e.target.classList.contains('drag-overlay')) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      processFile(file);
    }
  };

  const activeMessages = isSearching ? searchResults : messages;

  return (
    <div className="App">
      <Header />

      <main 
        className="chat-container"
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
      >
        {/* Drag & Drop Visual Overlay */}
        {isDragging && (
          <div 
            className="drag-overlay"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="drag-overlay-content">
              <span className="drag-icon">📥</span>
              <h2>Drop image here to attach</h2>
              <p>Supports JPG, PNG, GIF, WEBP up to 5MB</p>
            </div>
          </div>
        )}

        <SearchBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          searchLoading={searchLoading}
        />

        {/* Message List Component */}
        <div 
          className="chat-messages" 
          ref={messagesContainerRef} 
          id="messages-container"
          onScroll={handleScroll}
        >
          {error && <div className="error-message">{error}</div>}

          {/* Floating Unread Messages Indicator */}
          {unreadCount > 0 && (
            <div 
              className="unread-banner" 
              onClick={() => { scrollToTop(); setUnreadCount(0); }}
            >
              ↑ {unreadCount} {unreadCount === 1 ? 'New Message' : 'New Messages'} (Click to view)
            </div>
          )}

          {/* Message Count Header Banner */}
          {!loading && !searchLoading && (
            <div className="message-count-header">
              {isSearching ? (
                <span>Showing {searchResults.length} search results</span>
              ) : (
                <span>Messages: {messages.length} total</span>
              )}
            </div>
          )}

          {/* Loading, Empty, and Search States */}
          {loading && !isSearching && messages.length === 0 ? (
            <LoadingSkeleton />
          ) : isSearching && searchLoading && searchResults.length === 0 ? (
            <LoadingSkeleton />
          ) : activeMessages.length === 0 ? (
            <EmptyState type={isSearching ? 'search' : 'live'} />
          ) : (
            <div className="messages-list">
              {activeMessages.map((msg) => (
                <MessageCard
                  key={msg.id}
                  msg={msg}
                  onDelete={handleDeleteMessage}
                  API_BASE_URL={API_BASE_URL}
                />
              ))}
            </div>
          )}
        </div>

        <Composer
          username={username}
          setUsername={setUsername}
          messageText={messageText}
          setMessageText={setMessageText}
          selectedImage={selectedImage}
          imagePreview={imagePreview}
          handleImageSelect={handleImageSelect}
          removeImage={removeImage}
          handleSendMessage={handleSendMessage}
          loading={loading}
          fileInputRef={fileInputRef}
        />
      </main>
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <PusherProvider>
        <AppContent />
      </PusherProvider>
    </ToastProvider>
  );
}

export default App;
