import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { eventsAPI } from '../services/api';
import '../styles/AdminEventList.css';

const AdminEventsList = () => {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  const eventTypes = ['ALL', 'WORKSHOP', 'COMPETITION', 'SPORTS', 'SEMINAR', 'CULTURAL'];
  const eventStatuses = ['ALL', 'UPCOMING', 'ONGOING', 'PAST'];

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    filterEvents();
  }, [events, searchTerm, selectedType, selectedStatus]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await eventsAPI.getAll();
      if (response.data.success) {
        const sortedEvents = response.data.data.sort((a, b) => 
          new Date(b.createdAt) - new Date(a.createdAt)
        );
        setEvents(sortedEvents);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterEvents = () => {
    let filtered = events;
    const now = new Date();

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(event =>
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.university?.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by event type
    if (selectedType !== 'ALL') {
      filtered = filtered.filter(event => event.eventType === selectedType);
    }

    // Filter by status
    if (selectedStatus !== 'ALL') {
      filtered = filtered.filter(event => {
        const eventDate = new Date(event.eventDate);
        const eventEndDate = new Date(eventDate.getTime() + 4 * 60 * 60 * 1000); // Assume 4 hours duration
        
        switch (selectedStatus) {
          case 'UPCOMING':
            return eventDate > now;
          case 'ONGOING':
            return eventDate <= now && eventEndDate > now;
          case 'PAST':
            return eventEndDate <= now;
          default:
            return true;
        }
      });
    }

    setFilteredEvents(filtered);
  };

  const handleDelete = async (eventId, eventTitle) => {
    if (window.confirm(`Are you sure you want to delete "${eventTitle}"? This action cannot be undone.`)) {
      try {
        const response = await eventsAPI.delete(eventId);
        if (response.data.success) {
          setEvents(events.filter(event => event.id !== eventId));
          alert('Event deleted successfully!');
        }
      } catch (error) {
        const message = error.response?.data?.message || 'Failed to delete event';
        alert(message);
      }
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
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

  const getEventStatus = (eventDate) => {
    const now = new Date();
    const event = new Date(eventDate);
    const eventEnd = new Date(event.getTime() + 4 * 60 * 60 * 1000);
    
    if (event > now) return { status: 'UPCOMING', color: '#28a745' };
    if (event <= now && eventEnd > now) return { status: 'ONGOING', color: '#ffc107' };
    return { status: 'PAST', color: '#6c757d' };
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="admin-events">
      <div className="container">
        <div className="admin-events-header">
          <h1>Manage Events</h1>
          <Link to="/admin/events/create" className="btn btn-primary">
            Create New Event
          </Link>
        </div>

        <div className="admin-events-filters">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search events..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control search-input"
            />
          </div>
          
          <div className="filter-box">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="form-select filter-select"
            >
              {eventTypes.map(type => (
                <option key={type} value={type}>
                  {type === 'ALL' ? 'All Types' : type}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-box">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="form-select filter-select"
            >
              {eventStatuses.map(status => (
                <option key={status} value={status}>
                  {status === 'ALL' ? 'All Status' : status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="admin-events-stats">
          <div className="stats-item">
            <span className="stats-number">{events.length}</span>
            <span className="stats-label">Total Events</span>
          </div>
          <div className="stats-item">
            <span className="stats-number">{filteredEvents.length}</span>
            <span className="stats-label">Showing</span>
          </div>
          <div className="stats-item">
            <span className="stats-number">
              {events.filter(e => new Date(e.eventDate) > new Date()).length}
            </span>
            <span className="stats-label">Upcoming</span>
          </div>
        </div>

        <div className="admin-events-list">
          {filteredEvents.length > 0 ? (
            <div className="events-table">
              <div className="table-header">
                <div className="col-title">Event</div>
                <div className="col-type">Type</div>
                <div className="col-date">Date</div>
                <div className="col-university">University</div>
                <div className="col-participants">Participants</div>
                <div className="col-status">Status</div>
                <div className="col-actions">Actions</div>
              </div>

              {filteredEvents.map(event => {
                const { status, color } = getEventStatus(event.eventDate);
                
                return (
                  <div key={event.id} className="table-row">
                    <div className="col-title">
                      <h4>{event.title}</h4>
                      <p>{event.description?.substring(0, 100)}...</p>
                    </div>
                    
                    <div className="col-type">
                      <span
                        className="event-type-badge"
                        style={{ backgroundColor: getEventTypeColor(event.eventType) }}
                      >
                        {event.eventType}
                      </span>
                    </div>
                    
                    <div className="col-date">
                      <div className="date-info">
                        <span>{formatDate(event.eventDate)}</span>
                        <small>{event.location}</small>
                      </div>
                    </div>
                    
                    <div className="col-university">
                      {event.university?.name}
                    </div>
                    
                    <div className="col-participants">
                      <div className="participants-info">
                        <span className="count">
                          {event.currentParticipants || 0}/{event.maxParticipants}
                        </span>
                        <div className="progress-bar">
                          <div
                            className="progress"
                            style={{
                              width: `${((event.currentParticipants || 0) / event.maxParticipants) * 100}%`
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="col-status">
                      <span
                        className="status-badge"
                        style={{ backgroundColor: color }}
                      >
                        {status}
                      </span>
                    </div>
                    
                    <div className="col-actions">
                      <div className="action-buttons">
                        <Link
                          to={`/admin/events/edit/${event.id}`}
                          className="btn btn-sm btn-primary"
                        >
                          Edit
                        </Link>
                        <Link
                          to={`/admin/events/${event.id}/registrations`}
                          className="btn btn-sm btn-primary"
                        >
                          Registrations
                        </Link>
                        <button
                          onClick={() => handleDelete(event.id, event.title)}
                          className="btn btn-sm btn-primary"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">📅</div>
              <h3>No Events Found</h3>
              {searchTerm || selectedType !== 'ALL' || selectedStatus !== 'ALL' ? (
                <p>
                  No events match your current filters.
                  <button 
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedType('ALL');
                      setSelectedStatus('ALL');
                    }}
                    className="btn btn-link"
                  >
                    Clear filters
                  </button>
                </p>
              ) : (
                <div>
                  <p>No events have been created yet.</p>
                  <Link to="/admin/events/create" className="btn btn-primary">
                    Create First Event
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminEventsList;