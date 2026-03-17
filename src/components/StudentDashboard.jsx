import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import SlotBooking from './student/SlotBooking';
import BookedSlots from './student/BookedSlots';
import FacultyInfo from './student/FacultyInfo';
import ProfileCompletion from './student/ProfileCompletion';
import './StudentDashboard.css';

const StudentDashboard = () => {
  const { user, logout, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('booking');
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

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'booking':
        return <SlotBooking />;
      case 'booked':
        return <BookedSlots />;
      case 'faculty':
        return <FacultyInfo />;
      default:
        return <SlotBooking />;
    }
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>WeMeet</h1>
          <div className="user-info">
            <span>Welcome, {user.name}</span>
            <button onClick={logout} className="logout-btn">
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="dashboard-content">
        <nav className="tab-navigation">
          <button
            className={`tab-btn ${activeTab === 'booking' ? 'active' : ''}`}
            onClick={() => setActiveTab('booking')}
          >
            Book Slot
          </button>
          <button
            className={`tab-btn ${activeTab === 'booked' ? 'active' : ''}`}
            onClick={() => setActiveTab('booked')}
          >
            My Bookings
          </button>
          <button
            className={`tab-btn ${activeTab === 'faculty' ? 'active' : ''}`}
            onClick={() => setActiveTab('faculty')}
          >
            Faculty Info
          </button>
        </nav>

        <main className="tab-content">
          {renderActiveTab()}
        </main>
      </div>
    </div>
  );
};

export default StudentDashboard;
