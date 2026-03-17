import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './FacultyInfo.css';

const FacultyInfo = () => {
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchFilters, setSearchFilters] = useState({
    department: '',
    name: '',
    email: '',
    cabinNumber: ''
  });
  const [selectedFaculty, setSelectedFaculty] = useState(null);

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
      console.error('Error searching faculty:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFacultySelect = (facultyMember) => {
    setSelectedFaculty(selectedFaculty?._id === facultyMember._id ? null : facultyMember);
  };

  return (
    <div className="faculty-info">
      <h2>Faculty Information</h2>
      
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
              <div className="faculty-header">
                <div className="faculty-avatar">
                  {facultyMember.profilePicture ? (
                    <img src={`${BASE_URL}${facultyMember.profilePicture}`} alt={facultyMember.name} />
                  ) : (
                    <div className="avatar-placeholder">
                      {facultyMember.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="faculty-basic-info">
                  <h3>{facultyMember.name}</h3>
                  <p className="department">{facultyMember.department}</p>
                  <p className="email">{facultyMember.email}</p>
                </div>
              </div>

              {selectedFaculty?._id === facultyMember._id && (
                <div className="faculty-details">
                  <div className="detail-section">
                    <h4>Contact Information</h4>
                    <div className="detail-grid">
                      <div className="detail-item">
                        <span className="label">Email:</span>
                        <span className="value">{facultyMember.email}</span>
                      </div>
                      <div className="detail-item">
                        <span className="label">Department:</span>
                        <span className="value">{facultyMember.department}</span>
                      </div>
                      <div className="detail-item">
                        <span className="label">Cabin Number:</span>
                        <span className="value">{facultyMember.cabinNumber || 'Not specified'}</span>
                      </div>
                      <div className="detail-item">
                        <span className="label">Academic Block:</span>
                        <span className="value">{facultyMember.academicBlock || 'Not specified'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="detail-section">
                    <h4>Available Slots</h4>
                    {facultyMember.slots && facultyMember.slots.length > 0 ? (
                      <div className="slots-preview">
                        {facultyMember.slots.slice(0, 3).map((slot, index) => (
                          <div key={index} className="slot-preview">
                            <div className="slot-purpose">{slot.purpose}</div>
                            <div className="slot-time">
                              {new Date(slot.startTime).toLocaleString()} - {new Date(slot.endTime).toLocaleString()}
                            </div>
                            <div className="slot-capacity">
                              {slot.enrolledStudents?.length || 0}/{slot.maxStudents} students
                            </div>
                          </div>
                        ))}
                        {facultyMember.slots.length > 3 && (
                          <p className="more-slots">
                            +{facultyMember.slots.length - 3} more slots
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="no-slots">No available slots at the moment</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default FacultyInfo;
