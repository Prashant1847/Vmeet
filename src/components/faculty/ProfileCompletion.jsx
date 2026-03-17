import React, { useState } from 'react';
import axios from 'axios';
import './ProfileCompletion.css';

const FacultyProfileCompletion = ({ onComplete, onSkip }) => {
  const [formData, setFormData] = useState({
    department: '',
    cabinNumber: '',
    academicBlock: '',
    profilePicture: null
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    setFormData({
      ...formData,
      profilePicture: e.target.files[0]
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('department', formData.department);
      formDataToSend.append('cabinNumber', formData.cabinNumber);
      formDataToSend.append('academicBlock', formData.academicBlock);
      
      if (formData.profilePicture) {
        formDataToSend.append('profilePicture', formData.profilePicture);
      }

      const response = await axios.put('http://localhost:5000/api/faculty/profile', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      onComplete(response.data);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-completion-container">
      <div className="profile-completion-card">
        <h2>Complete Your Faculty Profile</h2>
        <p>Please provide your professional information to help students find you</p>

        <form onSubmit={handleSubmit} className="profile-form">
          <div className="form-group">
            <label htmlFor="department">Department</label>
            <select
              id="department"
              name="department"
              value={formData.department}
              onChange={handleChange}
              required
            >
              <option value="">Select Department</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Electrical Engineering">Electrical Engineering</option>
              <option value="Mechanical Engineering">Mechanical Engineering</option>
              <option value="Civil Engineering">Civil Engineering</option>
              <option value="Electronics">Electronics</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="cabinNumber">Cabin Number</label>
            <input
              type="text"
              id="cabinNumber"
              name="cabinNumber"
              placeholder="e.g., CS-201, EE-305"
              value={formData.cabinNumber}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="academicBlock">Academic Block</label>
            <input
              type="text"
              id="academicBlock"
              name="academicBlock"
              placeholder="e.g., Block A, Block B"
              value={formData.academicBlock}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="profilePicture">Profile Picture (Optional)</label>
            <input
              type="file"
              id="profilePicture"
              name="profilePicture"
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="form-actions">
            <button
              type="submit"
              className="submit-btn"
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Complete Profile'}
            </button>
            
          </div>
        </form>
      </div>
    </div>
  );
};

export default FacultyProfileCompletion;
