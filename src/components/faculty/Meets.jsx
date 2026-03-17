import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Meets.css';

const Meets = () => {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showEnrolledStudents, setShowEnrolledStudents] = useState(false);

  // Base URL for server images
  const BASE_URL = 'http://localhost:5000';

  useEffect(() => {
    fetchSlots();
  }, []);

  const fetchSlots = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/faculty/slots');
      setSlots(response.data);
    } catch (error) {
      console.error('Error fetching slots:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSlotClick = (slot) => {
    setSelectedSlot(selectedSlot?._id === slot._id ? null : slot);
    setShowEnrolledStudents(false);
  };

  const handleViewStudents = (slot) => {
    setSelectedSlot(slot);
    setShowEnrolledStudents(true);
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

  const isSlotActive = (startTime, endTime) => {
    const now = new Date();
    return now >= new Date(startTime) && now <= new Date(endTime);
  };

  const isSlotUpcoming = (startTime) => {
    const now = new Date();
    return now < new Date(startTime);
  };

  const isSlotExpired = (endTime) => {
    const now = new Date();
    return now > new Date(endTime);
  };

  const getSlotStatus = (slot) => {
    if (isSlotActive(slot.startTime, slot.endTime)) {
      return { text: 'Active Now', class: 'active' };
    } else if (isSlotExpired(slot.endTime)) {
      return { text: 'Expired', class: 'expired' };
    } else if (isSlotUpcoming(slot.startTime)) {
      return { text: 'Upcoming', class: 'upcoming' };
    }
    return { text: 'Completed', class: 'completed' };
  };

  if (loading) {
    return <div className="loading">Loading your slots...</div>;
  }

  return (
    <div className="meets">
      <h2>My Meets</h2>
      
      {slots.length === 0 ? (
        <div className="no-slots">
          <p>You haven't created any slots yet.</p>
          <p>Go to the "Host Slot" tab to create your first consultation slot.</p>
        </div>
      ) : (
        <div className="slots-container">
          {slots.map((slot) => {
            const status = getSlotStatus(slot);
            return (
              <div key={slot._id} className="slot-card">
                <div className="slot-header">
                  <h3>{slot.purpose}</h3>
                  <span className={`status ${status.class}`}>{status.text}</span>
                </div>

                <div className="slot-time">
                  <div className="time-item">
                    <strong>From:</strong> {formatDateTime(slot.startTime)}
                  </div>
                  <div className="time-item">
                    <strong>To:</strong> {formatDateTime(slot.endTime)}
                  </div>
                </div>

                {slot.description && (
                  <div className="slot-description">
                    <strong>Description:</strong> {slot.description}
                  </div>
                )}

                <div className="slot-capacity">
                  <strong>Enrollment:</strong> {slot.enrolledStudents?.length || 0}/{slot.maxStudents} students
                  {slot.isFull && <span className="full-badge">Full</span>}
                </div>

                <div className="slot-actions">
                  <button
                    className="view-students-btn"
                    onClick={() => handleViewStudents(slot)}
                    disabled={!slot.enrolledStudents || slot.enrolledStudents.length === 0}
                  >
                    View Enrolled Students ({slot.enrolledStudents?.length || 0})
                  </button>
                  
                  {isSlotActive(slot.startTime, slot.endTime) && slot.enrolledStudents?.length > 0 && (
                    <button className="start-chat-btn">
                      Start Chat
                    </button>
                  )}
                </div>

                {selectedSlot?._id === slot._id && showEnrolledStudents && (
                  <div className="enrolled-students">
                    <h4>Enrolled Students</h4>
                    {slot.enrolledStudents?.length === 0 ? (
                      <p>No students have enrolled yet.</p>
                    ) : (
                      <div className="students-list">
                        {slot.enrolledStudents.map((student, index) => (
                          <div key={index} className="student-card">
                            <div className="student-avatar">
                              {student.profilePicture ? (
                                <img src={`${BASE_URL}${student.profilePicture}`} alt={student.name} />
                              ) : (
                                <div className="avatar-placeholder">
                                  {student.name?.charAt(0).toUpperCase()}
                                </div>
                              )}
                            </div>
                            <div className="student-info">
                              <p className="student-name">{student.name}</p>
                              <p className="student-details">
                                {student.branch} - Semester {student.semester}
                              </p>
                            </div>
                            <div className="student-actions">
                              <button className="message-btn">
                                Message
                              </button>
                              {isSlotActive(slot.startTime, slot.endTime) && (
                                <button className="video-btn">
                                  Video Call
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Meets;
