import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import HostSlot from './faculty/HostSlot';
import Meets from './faculty/Meets';
import ChatWindow from './faculty/ChatWindow';
import ProfileCompletion from './faculty/ProfileCompletion';
import './FacultyDashboard.css';

const FacultyDashboard = () => {
  const { user, logout, updateProfile } = useAuth();
  const [activeView, setActiveView] = useState('host');
  const [showProfileModal, setShowProfileModal] = useState(false);

  if (!user?.isProfileComplete) {
    return (
      <div className="dashboard-container">
        <ProfileCompletion
          onComplete={updateProfile}
          onSkip={() => {}}
        />
      </div>
    );
  }

  const renderActiveView = () => {
    switch (activeView) {
      case 'host':
        return <HostSlot />;
      case 'meets':
        return <Meets />;
      case 'chat':
        return <ChatWindow />;
      default:
        return <HostSlot />;
    }
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>WeMeet - Faculty Portal</h1>
          <div className="user-info">
            <span>Welcome, Prof. {user.name}</span>
            <button onClick={logout} className="logout-btn">
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="dashboard-content">
        <nav className="view-navigation">
          <button
            className={`view-btn ${activeView === 'host' ? 'active' : ''}`}
            onClick={() => setActiveView('host')}
          >
            Host Slot
          </button>
          <button
            className={`view-btn ${activeView === 'meets' ? 'active' : ''}`}
            onClick={() => setActiveView('meets')}
          >
            My Meets
          </button>
          <button
            className={`view-btn ${activeView === 'chat' ? 'active' : ''}`}
            onClick={() => setActiveView('chat')}
          >
            Messages
          </button>
        </nav>

        <main className="view-content">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
};

export default FacultyDashboard;
