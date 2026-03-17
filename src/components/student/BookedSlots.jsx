import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ChatWindow from './ChatWindow';
import './BookedSlots.css';

const BookedSlots = () => {
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showChat, setShowChat] = useState(false);

  // Base URL for server images
  const BASE_URL = 'http://localhost:5000';

  useEffect(() => {
    fetchBookedSlots();
  }, []);

  const fetchBookedSlots = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/student/booked-slots');
      console.log(response.data);
      setBookedSlots(response.data);
    } catch (error) {
      console.error('Error fetching booked slots:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChatOpen = (slot) => {
    setSelectedSlot(slot);
    setShowChat(true);
  };

  const handleCancelBooking = async (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        await axios.delete(`http://localhost:5000/api/slot/cancel/${bookingId}`);
        
        // Refresh the booked slots list
        fetchBookedSlots();
        alert('Booking cancelled successfully!');
      } catch (error) {
        console.error('Error cancelling booking:', error);
        alert(error.response?.data?.message || 'Failed to cancel booking');
      }
    }
  };

  const handleVideoCall = (slot) => {
    const now = new Date();
    const startTime = new Date(slot.startTime);
    const endTime = new Date(slot.endTime);

    if (now >= startTime && now <= endTime) {
      alert('Video call feature will be implemented later');
    } else {
      alert('Video call is only available during the scheduled slot time');
    }
  };

  const isSlotActive = (startTime, endTime) => {
    const now = new Date();
    return now >= new Date(startTime) && now <= new Date(endTime);
  };

  const formatDateTime = (dateTimeString) => {
    const date = new Date(dateTimeString);
    return date.toLocaleString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <div className="loading">Loading your booked slots...</div>;
  }

  return (
    <div className="booked-slots">
      <h2>My Booked Slots</h2>
      
      {bookedSlots.length === 0 ? (
        <div className="no-slots">
          <p>You haven't booked any slots yet.</p>
          <p>Go to the "Book Slot" tab to schedule a meeting with faculty.</p>
        </div>
      ) : (
        <div className="slots-grid">
          {bookedSlots.map((booking, index) => (
            <div key={index} className="booking-card">
              <div className="booking-header">
                <h3>{booking.slotId?.purpose || 'Meeting'}</h3>
                <span className={`status ${isSlotActive(booking.startTime, booking.endTime) ? 'active' : 'upcoming'}`}>
                  {isSlotActive(booking.startTime, booking.endTime) ? 'Active Now' : 'Upcoming'}
                </span>
                {!isSlotActive(booking.startTime, booking.endTime) && (
                  <span className="cancellable">Can be cancelled</span>
                )}
              </div>
              
              <div className="booking-time">
                <div className="time-item">
                  <strong>From:</strong> {formatDateTime(booking.startTime)}
                </div>
                <div className="time-item">
                  <strong>To:</strong> {formatDateTime(booking.endTime)}
                </div>
              </div>

              {booking.slotId?.description && (
                <div className="booking-description">
                  <strong>Description:</strong> {booking.slotId.description}
                </div>
              )}

              <div className="faculty-info">
                <h4>Faculty Information</h4>
                <div className="faculty-details">
                  <div className="faculty-avatar">
                    {booking.facultyId?.profilePicture ? (
                      <img src={`${BASE_URL}${booking.facultyId.profilePicture}`} alt={booking.facultyId.name} />
                    ) : (
                      <div className="avatar-placeholder">
                        {booking.facultyId?.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="faculty-contact">
                    <p><strong>Name:</strong> {booking.facultyId?.name}</p>
                    <p><strong>Email:</strong> {booking.facultyId?.email}</p>
                    <p><strong>Department:</strong> {booking.facultyId?.department}</p>
                    <p><strong>Cabin:</strong> {booking.facultyId?.cabinNumber || 'N/A'}</p>
                    <p><strong>Block:</strong> {booking.facultyId?.academicBlock || 'N/A'}</p>
                  </div>
                </div>
              </div>

              <div className="booking-actions">
                <button
                  className="cancel-btn"
                  onClick={() => handleCancelBooking(booking._id)}
                  disabled={isSlotActive(booking.startTime, booking.endTime)}
                >
                  {isSlotActive(booking.startTime, booking.endTime) ? 'Cannot Cancel (Active)' : 'Cancel Booking'}
                </button>
                
                <button
                  className="chat-btn"
                  onClick={() => handleChatOpen(booking)}
                  disabled={!isSlotActive(booking.startTime, booking.endTime)}
                >
                  {isSlotActive(booking.startTime, booking.endTime) ? 'Open Chat' : 'Chat (Available during slot)'}
                </button>
                
                <button
                  className="video-btn"
                  onClick={() => handleVideoCall(booking)}
                  disabled={!isSlotActive(booking.startTime, booking.endTime)}
                >
                  {isSlotActive(booking.startTime, booking.endTime) ? 'Start Video Call' : 'Video (Available during slot)'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showChat && selectedSlot && (
        <ChatWindow
          slot={selectedSlot}
          onClose={() => setShowChat(false)}
        />
      )}
    </div>
  );
};

export default BookedSlots;
