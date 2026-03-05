import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { eventsAPI, universitiesAPI } from '../services/api';
import '../styles/AdminEventList.css';

const CreateEditEvent = () => {
  const navigate = useNavigate();
  const { eventId } = useParams();
  const isEditing = !!eventId;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    eventType: 'WORKSHOP',
    eventDate: '',
    location: '',
    maxParticipants: 100,
    universityId: '',
  });

  const [universities, setUniversities] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const eventTypes = ['WORKSHOP', 'COMPETITION', 'SPORTS', 'SEMINAR', 'CULTURAL'];

  useEffect(() => {
    fetchUniversities();
    if (isEditing) {
      fetchEvent();
    }
  }, [isEditing, eventId]);

  const fetchUniversities = async () => {
    try {
      const response = await universitiesAPI.getAll();
      if (response.data.success) {
        setUniversities(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching universities:', error);
    }
  };

  const fetchEvent = async () => {
    try {
      const response = await eventsAPI.getById(eventId);
      if (response.data.success) {
        const event = response.data.data;
        
        // Format date for input field
        const eventDate = new Date(event.eventDate);
        const formattedDate = eventDate.toISOString().slice(0, 16);
        
        setFormData({
          title: event.title || '',
          description: event.description || '',
          eventType: event.eventType || 'WORKSHOP',
          eventDate: formattedDate,
          location: event.location || '',
          maxParticipants: event.maxParticipants || 100,
          universityId: event.university?.id || '',
        });
      }
    } catch (error) {
      console.error('Error fetching event:', error);
      setMessage('Error loading event details');
      setMessageType('error');
    }
  };

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    const processedValue = type === 'number' ? parseInt(value) || 0 : value;
    
    setFormData(prev => ({
      ...prev,
      [name]: processedValue
    }));

    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Event title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Event description is required';
    }

    if (!formData.eventDate) {
      newErrors.eventDate = 'Event date and time is required';
    } else {
      const eventDate = new Date(formData.eventDate);
      const now = new Date();
      if (eventDate <= now) {
        newErrors.eventDate = 'Event date must be in the future';
      }
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Event location is required';
    }

    if (!formData.maxParticipants || formData.maxParticipants < 1) {
      newErrors.maxParticipants = 'Maximum participants must be at least 1';
    } else if (formData.maxParticipants > 1000) {
      newErrors.maxParticipants = 'Maximum participants cannot exceed 1000';
    }

    if (!formData.universityId) {
      newErrors.universityId = 'Please select a university';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setMessage('');
    setErrors({});

    try {
      const eventData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        eventType: formData.eventType,
        eventDate: new Date(formData.eventDate).toISOString(),
        location: formData.location.trim(),
        maxParticipants: formData.maxParticipants,
        universityId: parseInt(formData.universityId),
      };

      let response;
      if (isEditing) {
        response = await eventsAPI.update(eventId, eventData);
      } else {
        response = await eventsAPI.create(eventData);
      }

      if (response.data.success) {
        setMessage(`Event ${isEditing ? 'updated' : 'created'} successfully!`);
        setMessageType('success');
        
        // Redirect after 2 seconds
        setTimeout(() => {
          navigate('/admin/events');
        }, 2000);
      } else {
        setMessage(response.data.message);
        setMessageType('error');
      }
    } catch (error) {
      const message = error.response?.data?.message || `Failed to ${isEditing ? 'update' : 'create'} event`;
      setMessage(message);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/admin/events');
  };

  return (
    <div className="admin-create-event">
      <div className="container">
        <div className="create-event-header">
          <h1>{isEditing ? 'Edit Event' : 'Create New Event'}</h1>
          <p className="create-event-subtitle">
            {isEditing ? 'Update event information' : 'Fill in the details to create a new event'}
          </p>
        </div>

        <div className="create-event-form-container">
          <form onSubmit={handleSubmit} className="create-event-form">
            {message && (
              <div className={`alert ${messageType === 'success' ? 'alert-success' : 'alert-danger'}`}>
                {message}
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="title" className="form-label">
                  Event Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className={`form-control ${errors.title ? 'error' : ''}`}
                  placeholder="Enter event title"
                  disabled={loading}
                />
                {errors.title && (
                  <span className="error-message">{errors.title}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="eventType" className="form-label">
                  Event Type *
                </label>
                <select
                  id="eventType"
                  name="eventType"
                  value={formData.eventType}
                  onChange={handleChange}
                  className="form-select"
                  disabled={loading}
                >
                  {eventTypes.map(type => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description" className="form-label">
                Event Description *
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className={`form-control ${errors.description ? 'error' : ''}`}
                placeholder="Describe the event, its objectives, and what participants can expect"
                rows="4"
                disabled={loading}
              />
              {errors.description && (
                <span className="error-message">{errors.description}</span>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="eventDate" className="form-label">
                  Event Date & Time *
                </label>
                <input
                  type="datetime-local"
                  id="eventDate"
                  name="eventDate"
                  value={formData.eventDate}
                  onChange={handleChange}
                  className={`form-control ${errors.eventDate ? 'error' : ''}`}
                  disabled={loading}
                />
                {errors.eventDate && (
                  <span className="error-message">{errors.eventDate}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="maxParticipants" className="form-label">
                  Maximum Participants *
                </label>
                <input
                  type="number"
                  id="maxParticipants"
                  name="maxParticipants"
                  value={formData.maxParticipants}
                  onChange={handleChange}
                  className={`form-control ${errors.maxParticipants ? 'error' : ''}`}
                  placeholder="100"
                  min="1"
                  max="1000"
                  disabled={loading}
                />
                {errors.maxParticipants && (
                  <span className="error-message">{errors.maxParticipants}</span>
                )}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="location" className="form-label">
                  Event Location *
                </label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className={`form-control ${errors.location ? 'error' : ''}`}
                  placeholder="e.g., Main Auditorium, Computer Lab 1"
                  disabled={loading}
                />
                {errors.location && (
                  <span className="error-message">{errors.location}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="universityId" className="form-label">
                  Host University *
                </label>
                <select
                  id="universityId"
                  name="universityId"
                  value={formData.universityId}
                  onChange={handleChange}
                  className={`form-select ${errors.universityId ? 'error' : ''}`}
                  disabled={loading}
                >
                  <option value="">Select hosting university</option>
                  {universities.map(university => (
                    <option key={university.id} value={university.id}>
                      {university.name} - {university.location}
                    </option>
                  ))}
                </select>
                {errors.universityId && (
                  <span className="error-message">{errors.universityId}</span>
                )}
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={handleCancel}
                className="btn btn-secondary"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  isEditing ? 'Updating...' : 'Creating...'
                ) : (
                  isEditing ? 'Update Event' : 'Create Event'
                )}
              </button>
            </div>
          </form>

          <div className="form-help">
            <h3>💡 Tips for Creating Great Events</h3>
            <ul>
              <li>Write clear, descriptive titles that explain what the event is about</li>
              <li>Include detailed descriptions with objectives, prerequisites, and expectations</li>
              <li>Set realistic participant limits based on venue capacity</li>
              <li>Schedule events at least one week in advance for better participation</li>
              <li>Specify the exact location including building and room numbers</li>
              <li>Consider time zones and university schedules when setting dates</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateEditEvent;