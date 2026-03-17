import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './SlotBooking.css';

const SlotBooking = () => {
  const [faculty, setFaculty] = useState([]);
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [searchFilters, setSearchFilters] = useState({
    department: '',
    name: '',
    email: '',
    cabinNumber: ''
  });
  const [message, setMessage] = useState('');

  // Base URL for server images
  const BASE_URL = 'http://localhost:5000';

  useEffect(() => {
    searchFaculty();
  }, [searchFilters]);

  const searchFaculty = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:5000/api/student/search-faculty', {
        params: searchFilters
      });
      
      setFaculty(response.data);
    } catch (error) {
      setMessage('Error searching faculty');
    } finally {
      setLoading(false);
    }
  };

  const handleFacultySelect = async (facultyMember) => {
    setSelectedFaculty(facultyMember);
    setLoading(true);
    try {
      console.log("finding slots faculty id : "+facultyMember._id);
      const response = await axios.get(`http://localhost:5000/api/slot/available/${facultyMember._id}`);
      console.log(response.data);
      setAvailableSlots(response.data);
    } catch (error) {
      setMessage('Error fetching available slots');
      setAvailableSlots([]);
    } finally {
      setLoading(false);
    }
  };

  const handleBookSlot = async (slotIndex) => {
    setBookingLoading(true);
    setMessage('');
    
    try {
      const slot = availableSlots[slotIndex];
      await axios.post(`http://localhost:5000/api/slot/book/${selectedFaculty._id}/${slotIndex}`, {
        startTime: slot.startTime,
        endTime: slot.endTime
      });
      
      setMessage('Slot booked successfully!');
      
      // Refresh available slots
      handleFacultySelect(selectedFaculty);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to book slot');
    } finally {
      setBookingLoading(false);
    }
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

  return (
    <div className="slot-booking">
      <h2>Book a Slot</h2>
      
      {message && (
        <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      <div className="search-section">
        <h3>Search Faculty</h3>
        <div className="search-filters">
          <input
            type="text"
            placeholder="Search by name..."
            value={searchFilters.name}
            onChange={(e) => setSearchFilters({...searchFilters, name: e.target.value})}
            className="search-input"
          />
          <input
            type="email"
            placeholder="Search by email..."
            value={searchFilters.email}
            onChange={(e) => setSearchFilters({...searchFilters, email: e.target.value})}
            className="search-input"
          />
          <input
            type="text"
            placeholder="Search by cabin number..."
            value={searchFilters.cabinNumber}
            onChange={(e) => setSearchFilters({...searchFilters, cabinNumber: e.target.value})}
            className="search-input"
          />
          <select
            value={searchFilters.department}
            onChange={(e) => setSearchFilters({...searchFilters, department: e.target.value})}
            className="filter-select"
          >
            <option value="">All Departments</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Electrical Engineering">Electrical Engineering</option>
            <option value="Mechanical Engineering">Mechanical Engineering</option>
            <option value="Civil Engineering">Civil Engineering</option>
            <option value="Electronics">Electronics</option>
          </select>
        </div>
      </div>

      <div className="faculty-list">
        {loading ? (
          <div className="loading">Loading faculty...</div>
        ) : (
          faculty.map((facultyMember) => (
            <div
              key={facultyMember._id}
              className={`faculty-card ${selectedFaculty?._id === facultyMember._id ? 'selected' : ''}`}
              onClick={() => handleFacultySelect(facultyMember)}
            >
              <div className="faculty-info">
                <h4>{facultyMember.name}</h4>
                <p>{facultyMember.department}</p>
                <p>Cabin: {facultyMember.cabinNumber || 'N/A'}</p>
                <p>Block: {facultyMember.academicBlock || 'N/A'}</p>
              </div>
              <div className="faculty-avatar">
                {facultyMember.profilePicture ? (
                  <img src={`${BASE_URL}${facultyMember.profilePicture}`} alt={facultyMember.name} />
                ) : (
                  <div className="avatar-placeholder">
                    {facultyMember.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {selectedFaculty && (
        <div className="slots-section">
          <h3>Available Slots for {selectedFaculty.name}</h3>
          {loading ? (
            <div className="loading">Loading slots...</div>
          ) : availableSlots.length === 0 ? (
            <p>No available slots found</p>
          ) : (
            <div className="slots-grid">
              {availableSlots.map((slot, index) => (
                <div key={index} className="slot-card">
                  <div className="slot-time">
                    <strong>From:</strong> {formatDateTime(slot.startTime)}
                  </div>
                  <div className="slot-time">
                    <strong>To:</strong> {formatDateTime(slot.endTime)}
                  </div>
                  <div className="slot-purpose">
                    <strong>Purpose:</strong> {slot.purpose}
                  </div>
                  {slot.description && (
                    <div className="slot-description">
                      <strong>Description:</strong> {slot.description}
                    </div>
                  )}
                  <div className="slot-capacity">
                    <strong>Capacity:</strong> {slot.enrolledStudents.length}/{slot.maxStudents}
                  </div>
                  <button
                    className="book-btn"
                    onClick={() => handleBookSlot(index)}
                    disabled={bookingLoading || slot.isFull}
                  >
                    {bookingLoading ? 'Booking...' : 'Book Slot'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SlotBooking;
