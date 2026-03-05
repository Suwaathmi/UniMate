import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { eventsAPI } from '../services/api';
import EventCard from '../components/EventCard';
import '../styles/Events.css';

const SameUniEvents = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');

  const eventTypes = ['ALL', 'WORKSHOP', 'COMPETITION', 'SPORTS', 'SEMINAR', 'CULTURAL'];

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    filterEvents();
  }, [events, searchTerm, selectedType]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await eventsAPI.getSameUniversity();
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
        event.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by event type
    if (selectedType !== 'ALL') {
      filtered = filtered.filter(event => event.eventType === selectedType);
    }

    setFilteredEvents(filtered);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleTypeChange = (e) => {
    setSelectedType(e.target.value);
  };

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
          <h1>Events at {user?.university?.name}</h1>
          <p className="events-subtitle">
            Discover and register for exciting events happening at your university
          </p>
        </div>

        <div className="events-filters">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search events..."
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
            <span className="stats-number">{events.filter(e => new Date(e.eventDate) > new Date()).length}</span>
            <span className="stats-label">Upcoming</span>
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
              <div className="empty-icon">📅</div>
              <h3>No Events Found</h3>
              {searchTerm || selectedType !== 'ALL' ? (
                <p>
                  No events match your current filters. 
                  <button 
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedType('ALL');
                    }}
                    className="btn btn-link"
                  >
                    Clear filters
                  </button>
                </p>
              ) : (
                <p>There are no events scheduled at your university yet.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SameUniEvents;