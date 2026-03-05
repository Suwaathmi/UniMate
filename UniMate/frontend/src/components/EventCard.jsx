import React, { useState } from 'react';
import { eventsAPI } from '../services/api';

const EventCard = ({ event, onRegistrationChange, showRegistrationButton = true }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [registrationChecked, setRegistrationChecked] = useState(false);

  React.useEffect(() => {
    if (showRegistrationButton && !registrationChecked) {
      checkRegistrationStatus();
    }
  }, [event.id, showRegistrationButton]);

  const checkRegistrationStatus = async () => {
    try {
      const response = await eventsAPI.isRegistered(event.id);
      if (response.data.success) {
        setIsRegistered(response.data.data);
      }
    } catch (error) {
      console.error('Error checking registration status:', error);
    } finally {
      setRegistrationChecked(true);
    }
  };

  const handleRegistration = async () => {
    setIsRegistering(true);
    try {
      let response;
      if (isRegistered) {
        response = await eventsAPI.unregister(event.id);
      } else {
        response = await eventsAPI.register(event.id);
      }

      if (response.data.success) {
        setIsRegistered(!isRegistered);
        if (onRegistrationChange) {
          onRegistrationChange();
        }
      } else {
        alert(response.data.message);
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      alert(message);
    } finally {
      setIsRegistering(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getEventTypeColor = (type) => {
    const colors = {
      WORKSHOP: '#007bff',
      COMPETITION: '#dc3545',
      SPORTS: '#28a745',
      SEMINAR: '#ffc107',
      CULTURAL: '#6f42c1',
    };
    return colors[type] || '#6c757d';
  };

  const isEventPast = () => {
    return new Date(event.eventDate) < new Date();
  };

  const isEventFull = () => {
    return event.currentParticipants >= event.maxParticipants;
  };

  return (
    <div className="event-card">
      <div className="event-header">
        <h3 className="event-title">{event.title}</h3>
        <span
          className="event-type"
          style={{ backgroundColor: getEventTypeColor(event.eventType) }}
        >
          {event.eventType}
        </span>
      </div>

      <div className="event-details">
        <p className="event-description">{event.description}</p>
        
        <div className="event-info">
          <div className="info-item">
            <strong>Date & Time:</strong>
            <span>{formatDate(event.eventDate)}</span>
          </div>
          
          <div className="info-item">
            <strong>Location:</strong>
            <span>{event.location}</span>
          </div>
          
          <div className="info-item">
            <strong>University:</strong>
            <span>{event.university?.name}</span>
          </div>
          
          <div className="info-item">
            <strong>Participants:</strong>
            <span>
              {event.currentParticipants} / {event.maxParticipants}
              {isEventFull() && <span className="text-danger"> (Full)</span>}
            </span>
          </div>
        </div>
      </div>

      {showRegistrationButton && (
        <div className="event-actions">
          {isEventPast() ? (
            <span className="text-muted">Event has ended</span>
          ) : (
            <button
              className={`btn ${isRegistered ? 'btn-danger' : 'btn-primary'}`}
              onClick={handleRegistration}
              disabled={isRegistering || (!isRegistered && isEventFull())}
            >
              {isRegistering ? (
                'Processing...'
              ) : isRegistered ? (
                'Unregister'
              ) : isEventFull() ? (
                'Event Full'
              ) : (
                'Register'
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default EventCard;