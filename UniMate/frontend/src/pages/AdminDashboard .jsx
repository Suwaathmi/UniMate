import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { eventsAPI, universitiesAPI } from '../services/api';
import '../styles/AdminDashboard.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalUniversities: 0,
    totalRegistrations: 0,
    upcomingEvents: 0,
  });
  const [recentEvents, setRecentEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all events
      const eventsResponse = await eventsAPI.getAll();
      const allEvents = eventsResponse.data.success ? eventsResponse.data.data : [];
      
      // Fetch universities
      const universitiesResponse = await universitiesAPI.getAll();
      const universities = universitiesResponse.data.success ? universitiesResponse.data.data : [];

      // Calculate stats
      const now = new Date();
      const upcomingEvents = allEvents.filter(event => new Date(event.eventDate) > now);
      const totalRegistrations = allEvents.reduce((sum, event) => sum + (event.currentParticipants || 0), 0);

      setStats({
        totalEvents: allEvents.length,
        totalUniversities: universities.length,
        totalRegistrations: totalRegistrations,
        upcomingEvents: upcomingEvents.length,
      });

      // Set recent events (last 5)
      const sortedEvents = allEvents
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
      setRecentEvents(sortedEvents);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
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

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="container">
        <div className="admin-header">
          <h1>Admin Dashboard</h1>
          <p className="admin-subtitle">
            Welcome, {user?.firstName}! Manage events and monitor system activity.
          </p>
        </div>

        <div className="admin-stats">
          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <div className="stat-content">
              <div className="stat-number">{stats.totalEvents}</div>
              <div className="stat-label">Total Events</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">🎓</div>
            <div className="stat-content">
              <div className="stat-number">{stats.totalUniversities}</div>
              <div className="stat-label">Universities</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <div className="stat-number">{stats.totalRegistrations}</div>
              <div className="stat-label">Total Registrations</div>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">⏰</div>
            <div className="stat-content">
              <div className="stat-number">{stats.upcomingEvents}</div>
              <div className="stat-label">Upcoming Events</div>
            </div>
          </div>
        </div>

        <div className="admin-content">
          <div className="admin-section">
            <div className="section-header">
              <h2>Quick Actions</h2>
            </div>
            
            <div className="action-grid">
              <Link to="/admin/events/create" className="action-card">
                <div className="action-icon">➕</div>
                <h3>Create Event</h3>
                <p>Add a new event to the system</p>
              </Link>
              
              <Link to="/admin/events" className="action-card">
                <div className="action-icon">📝</div>
                <h3>Manage Events</h3>
                <p>Edit, delete, and view all events</p>
              </Link>
              
              <Link to="/admin/universities" className="action-card">
                <div className="action-icon">🏛️</div>
                <h3>Manage Universities</h3>
                <p>Add and manage university information</p>
              </Link>
              
              <Link to="/admin/registrations" className="action-card">
                <div className="action-icon">📊</div>
                <h3>View Registrations</h3>
                <p>Monitor event registrations and participants</p>
              </Link>
            </div>
          </div>

          <div className="admin-section">
            <div className="section-header">
              <h2>Recent Events</h2>
              <Link to="/admin/events" className="btn btn-outline">View All</Link>
            </div>
            
            {recentEvents.length > 0 ? (
              <div className="recent-events">
                {recentEvents.map(event => (
                  <div key={event.id} className="event-summary">
                    <div className="event-summary-header">
                      <h4>{event.title}</h4>
                      <span
                        className="event-type-badge"
                        style={{ backgroundColor: getEventTypeColor(event.eventType) }}
                      >
                        {event.eventType}
                      </span>
                    </div>
                    <div className="event-summary-details">
                      <span className="event-date">
                        📅 {formatDate(event.eventDate)}
                      </span>
                      <span className="event-university">
                        🏛️ {event.university?.name}
                      </span>
                      <span className="event-participants">
                        👥 {event.currentParticipants}/{event.maxParticipants}
                      </span>
                    </div>
                    <div className="event-summary-actions">
                      <Link to={`/admin/events/edit/${event.id}`} className="btn btn-sm btn-primary">
                        Edit
                      </Link>
                      <Link to={`/admin/events/${event.id}/registrations`} className="btn btn-sm btn-outline">
                        Registrations
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <p>No events created yet.</p>
                <Link to="/admin/events/create" className="btn btn-primary">
                  Create First Event
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;