import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { eventsAPI } from '../services/api';
import EventCard from '../components/EventCard';
import '../styles/Events.css';

const OtherUniEvents = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedUniversity, setSelectedUniversity] = useState('ALL');

  const eventTypes = ['ALL', 'WORKSHOP', 'COMPETITION', 'SPORTS', 'SEMINAR', 'CULTURAL'];

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    filterEvents();
  }, [events, searchTerm, selectedType, selectedUniversity]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await eventsAPI.getOtherUniversities();
      if (response.data.success) {
        setEvents(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterEvents = () => {
    let filtered = events;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(event =>
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.university?.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by event type
    if (selectedType !== 'ALL') {
      filtered = filtered.filter(event => event.eventType === selectedType);
    }

    // Filter by university
    if (selectedUniversity !== 'ALL') {
      filtered = filtered.filter(event => event.university?.name === selectedUniversity);
    }

    setFilteredEvents(filtered);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleTypeChange = (e) => {
    setSelectedType(e.target.value);
  };

  const handleUniversityChange = (e) => {
    setSelectedUniversity(e.target.value);
  };

  // Get unique universities from events
  const universities = ['ALL', ...new Set(events.map(event => event.university?.name))];

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="events-page">
      <div className="container">
        <div className="events-header">
          <h1>Events from Other Universities</h1>
          <p className="events-subtitle">
            Explore events from universities across Sri Lanka and expand your horizons
          </p>
        </div>

        <div className="events-filters">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search events or universities..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="form-control search-input"
            />
          </div>
          
          <div className="filter-box">
            <select
              value={selectedType}
              onChange={handleTypeChange}
              className="form-select filter-select"
            >
              {eventTypes.map(type => (
                <option key={type} value={type}>
                  {type === 'ALL' ? 'All Event Types' : type}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-box">
            <select
              value={selectedUniversity}
              onChange={handleUniversityChange}
              className="form-select filter-select"
            >
              {universities.map(university => (
                <option key={university} value={university}>
                  {university === 'ALL' ? 'All Universities' : university}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="events-stats">
          <div className="stats-item">
            <span className="stats-number">{events.length}</span>
            <span className="stats-label">Total Events</span>
          </div>
          <div className="stats-item">
            <span className="stats-number">{filteredEvents.length}</span>
            <span className="stats-label">Showing</span>
          </div>
          <div className="stats-item">
            <span className="stats-number">{universities.length - 1}</span>
            <span className="stats-label">Universities</span>
          </div>
        </div>

        <div className="events-content">
          {filteredEvents.length > 0 ? (
            <div className="events-grid">
              {filteredEvents.map(event => (
                <EventCard
                  key={event.id}
                  event={event}
                  onRegistrationChange={fetchEvents}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">🎓</div>
              <h3>No Events Found</h3>
              {searchTerm || selectedType !== 'ALL' || selectedUniversity !== 'ALL' ? (
                <p>
                  No events match your current filters. 
                  <button 
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedType('ALL');
                      setSelectedUniversity('ALL');
                    }}
                    className="btn btn-link"
                  >
                    Clear filters
                  </button>
                </p>
              ) : (
                <p>There are no events available from other universities at the moment.</p>
              )}
            </div>
          )}
        </div>

        {filteredEvents.length > 0 && (
          <div className="events-info">
            <div className="info-card">
              <h3>💡 Tips for Inter-University Events</h3>
              <ul>
                <li>Check event requirements and eligibility criteria</li>
                <li>Plan your travel and accommodation in advance</li>
                <li>Network with students from other universities</li>
                <li>Bring your student ID and university credentials</li>
                <li>Follow the host university's guidelines and rules</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OtherUniEvents;