import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './ChatWindow.css';

const FacultyChatWindow = () => {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  // Base URL for server images
  const BASE_URL = 'http://localhost:5000';

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchConversations = async () => {
    try {
      // Mock data - in real implementation, this would fetch from API
      const mockConversations = [
        {
          id: 1,
          studentName: 'John Doe',
          studentAvatar: null,
          slotPurpose: 'Project Discussion',
          lastMessage: 'Thank you for the guidance!',
          timestamp: new Date(Date.now() - 300000),
          unread: 2
        },
        {
          id: 2,
          studentName: 'Jane Smith',
          studentAvatar: null,
          slotPurpose: 'Doubt Clearing',
          lastMessage: 'Can you explain the algorithm again?',
          timestamp: new Date(Date.now() - 600000),
          unread: 0
        }
      ];
      setConversations(mockConversations);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConversationSelect = (conversation) => {
    setSelectedConversation(conversation);
    // Mock messages for this conversation
    setMessages([
      {
        id: 1,
        sender: 'student',
        text: 'Hello Professor, I have some doubts about the project.',
        timestamp: new Date(Date.now() - 600000)
      },
      {
        id: 2,
        sender: 'faculty',
        text: 'Hello! I\'m here to help. What specific doubts do you have?',
        timestamp: new Date(Date.now() - 500000)
      },
      {
        id: 3,
        sender: 'student',
        text: 'Thank you for the guidance!',
        timestamp: new Date(Date.now() - 300000)
      }
    ]);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    
    if (newMessage.trim() && selectedConversation) {
      const message = {
        id: messages.length + 1,
        sender: 'faculty',
        text: newMessage.trim(),
        timestamp: new Date()
      };
      
      setMessages([...messages, message]);
      setNewMessage('');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatTimestamp = (date) => {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  if (loading) {
    return <div className="loading">Loading conversations...</div>;
  }

  return (
    <div className="faculty-chat">
      <h2>Messages</h2>
      
      <div className="chat-container">
        <div className="conversations-list">
          <h3>Conversations</h3>
          {conversations.length === 0 ? (
            <div className="no-conversations">
              <p>No conversations yet.</p>
              <p>Students will appear here when they message you.</p>
            </div>
          ) : (
            conversations.map((conversation) => (
              <div
                key={conversation.id}
                className={`conversation-item ${selectedConversation?.id === conversation.id ? 'active' : ''}`}
                onClick={() => handleConversationSelect(conversation)}
              >
                <div className="conversation-avatar">
                  {conversation.studentAvatar ? (
                    <img src={`${BASE_URL}${conversation.studentAvatar}`} alt={conversation.studentName} />
                  ) : (
                    <div className="avatar-placeholder">
                      {conversation.studentName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  {conversation.unread > 0 && (
                    <span className="unread-badge">{conversation.unread}</span>
                  )}
                </div>
                <div className="conversation-info">
                  <h4>{conversation.studentName}</h4>
                  <p className="slot-purpose">{conversation.slotPurpose}</p>
                  <p className="last-message">{conversation.lastMessage}</p>
                  <span className="timestamp">{formatTimestamp(conversation.timestamp)}</span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="chat-area">
          {selectedConversation ? (
            <>
              <div className="chat-header">
                <div className="header-info">
                  <h3>{selectedConversation.studentName}</h3>
                  <p className="slot-info">{selectedConversation.slotPurpose}</p>
                </div>
                <div className="header-actions">
                  <button className="video-call-btn">
                    📹 Video Call
                  </button>
                </div>
              </div>

              <div className="chat-messages">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`message ${message.sender === 'faculty' ? 'faculty' : 'student'}`}
                  >
                    <div className="message-content">
                      <p>{message.text}</p>
                      <span className="message-time">
                        {formatTime(message.timestamp)}
                      </span>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSendMessage} className="message-input">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                />
                <button type="submit" disabled={!newMessage.trim()}>
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="no-chat-selected">
              <div className="placeholder-icon">💬</div>
              <h3>Select a conversation</h3>
              <p>Choose a conversation from the list to start messaging</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FacultyChatWindow;
