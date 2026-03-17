import React, { useState } from 'react';
import axios from 'axios';
import './HostSlot.css';

const HostSlot = () => {
  const [formData, setFormData] = useState({
    startTime: '',
    endTime: '',
    purpose: '',
    description: '',
    maxStudents: 1
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await axios.post('http://localhost:5000/api/slot/create', {
        startTime: formData.startTime,
        endTime: formData.endTime,
        purpose: formData.purpose,
        description: formData.description,
        maxStudents: parseInt(formData.maxStudents)
      });

      setMessage('Slot created successfully!');
      setFormData({
        startTime: '',
        endTime: '',
        purpose: '',
        description: '',
        maxStudents: 1
      });
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to create slot');
    } finally {
      setLoading(false);
    }
  };

  const getMinDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  };

  return (
    <div className="host-slot">
      <h2>Create a New Slot</h2>
      <p>Schedule a time slot for student consultations</p>

      {message && (
        <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="slot-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="startTime">Start Time *</label>
            <input
              type="datetime-local"
              id="startTime"
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
              min={getMinDateTime()}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="endTime">End Time *</label>
            <input
              type="datetime-local"
              id="endTime"
              name="endTime"
              value={formData.endTime}
              onChange={handleChange}
              min={formData.startTime || getMinDateTime()}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="purpose">Purpose *</label>
          <input
            type="text"
            id="purpose"
            name="purpose"
            placeholder="e.g., Project Discussion, Doubt Clearing, Lab Guidance"
            value={formData.purpose}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            placeholder="Provide more details about what this slot is for..."
            value={formData.description}
            onChange={handleChange}
            rows="4"
          />
        </div>

        <div className="form-group">
          <label htmlFor="maxStudents">Maximum Students *</label>
          <select
            id="maxStudents"
            name="maxStudents"
            value={formData.maxStudents}
            onChange={handleChange}
            required
          >
            <option value={1}>1 Student (Individual)</option>
            <option value={2}>2 Students</option>
            <option value={3}>3 Students</option>
            <option value={4}>4 Students</option>
            <option value={5}>5 Students (Small Group)</option>
            <option value={10}>10 Students (Group)</option>
          </select>
        </div>

        <button
          type="submit"
          className="submit-btn"
          disabled={loading}
        >
          {loading ? 'Creating Slot...' : 'Create Slot'}
        </button>
      </form>

      <div className="slot-guidelines">
        <h3>Guidelines for Creating Slots</h3>
        <ul>
          <li>Slots should be created at least 1 hour in advance</li>
          <li>Minimum duration should be 30 minutes</li>
          <li>Be specific about the purpose to help students choose appropriate slots</li>
          <li>Slots will be automatically deleted after the end time</li>
          <li>Students can book slots until they are full or the start time is reached</li>
        </ul>
      </div>
    </div>
  );
};

export default HostSlot;
