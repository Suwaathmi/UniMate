import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { eventsAPI } from '../services/api';
import EventCard from '../components/EventCard';
import '../styles/Events.css';

const MyRegistrations = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [filteredRegistrations, setFilteredRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // ALL, UPCOMING, PAST
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchRegistrations();
  }, []);

  useEffect(() => {
    filterRegistrations();
  }, [registrations, filter, searchTerm]);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const response = await eventsAPI.getMyRegistrations();
      if (response.data.success) {
        // Sort by event date
        const sortedRegistrations = response.data.data.sort((a, b) => 
          new Date(a.event.eventDate) - new Date(b.event.eventDate)
        );
        setRegistrations(sortedRegistrations);
      }
    } catch (error) {
      console.error('Error fetching registrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterRegistrations = () => {
    let filtered = registrations;

    // Filter by status (upcoming/past)
    if (filter === 'UPCOMING') {
      filtered = filtered.filter(reg => 
        new Date(reg.event.eventDate) > new Date() && reg.status === 'REGISTERED'
      );
    } else if (filter === 'PAST') {
      filtered = filtered.filter(reg => 
        new Date(reg.event.eventDate) < new Date() || reg.status === 'CANCELLED'
      );
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(reg =>
        reg.event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reg.event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        reg.event.university?.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredRegistrations(filtered);
  };

  const handleFilterChange = (e) => {
    setFilter(e.target.value);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const getRegistrationStats = () => {
    const now = new Date();
    const upcoming = registrations.filter(reg => 
      new Date(reg.event.eventDate) > now && reg.status === 'REGISTERED'
    ).length;
    const past = registrations.filter(reg => 
      new Date(reg.event.eventDate) < now
    ).length;
    const cancelled = registrations.filter(reg => 
      reg.status === 'CANCELLED'
    ).length;

    return { total: registrations.length, upcoming, past, cancelled };
  };

  const formatRegistrationDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  const stats = getRegistrationStats();

  return (
    <div className="events-page">
      <div className="container">
        <div className="events-header">
          <h1>My Event Registrations</h1>
          <p className="events-subtitle">
            Manage all your event registrations in one place
          </p>
        </div>

        <div className="registrations-stats">
          <div className="stats-card">
            <div className="stats-number">{stats.total}</div>
            <div className="stats-label">Total Registrations</div>
          </div>
          <div className="stats-card">
            <div className="stats-number">{stats.upcoming}</div>
            <div className="stats-label">Upcoming Events</div>
          </div>
          <div className="stats-card">
            <div className="stats-number">{stats.past}</div>
            <div className="stats-label">Past Events</div>
          </div>
          <div className="stats-card">
            <div className="stats-number">{stats.cancelled}</div>
            <div className="stats-label">Cancelled</div>
          </div>
        </div>

        <div className="events-filters">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search your registrations..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="form-control search-input"
            />
          </div>
          
          <div className="filter-box">
            <select
              value={filter}
              onChange={handleFilterChange}
              className="form-select filter-select"
            >
              <option value="ALL">All Registrations</option>
              <option value="UPCOMING">Upcoming Events</option>
              <option value="PAST">Past Events</option>
            </select>
          </div>
        </div>

        <div className="events-content">
          {filteredRegistrations.length > 0 ? (
            <div className="registrations-list">
              {filteredRegistrations.map(registration => (
                <div key={registration.id} className="registration-card">
                  <div className="registration-header">
                    <div className="registration-status">
                      <span className={`status-badge ${registration.status.toLowerCase()}`}>
                        {registration.status}
                      </span>
                      <span className="registration-date">
                        Registered on {formatRegistrationDate(registration.registrationDate)}
                      </span>
                    </div>
                  </div>
                  
                  <EventCard
                    event={registration.event}
                    onRegistrationChange={fetchRegistrations}
                    showRegistrationButton={registration.status === 'REGISTERED'}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No Registrations Found</h3>
              {searchTerm || filter !== 'ALL' ? (
                <p>
                  No registrations match your current filters. 
                  <button 
                    onClick={() => {
                      setSearchTerm('');
                      setFilter('ALL');
                    }}
                    className="btn btn-link"
                  >
                    Clear filters
                  </button>
                </p>
              ) : (
                <div>
                  <p>You haven't registered for any events yet.</p>
                  <div className="empty-actions">
                    <a href="/same-uni-events" className="btn btn-primary">
                      Browse University Events
                    </a>
                    <a href="/other-uni-events" className="btn btn-outline">
                      Explore Other Universities
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {filteredRegistrations.length > 0 && (
          <div className="events-info">
            <div className="info-card">
              <h3>📌 Registration Tips</h3>
              <ul>
                <li>Check your email for event updates and reminders</li>
                <li>Arrive early to events to ensure a smooth check-in</li>
                <li>Bring your student ID and any required materials</li>
                <li>You can unregister from events before they start</li>
                <li>Contact event organizers if you have any questions</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyRegistrations;