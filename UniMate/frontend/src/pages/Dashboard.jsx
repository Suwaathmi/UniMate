import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { eventsAPI } from '../services/api';
import EventCard from '../components/EventCard';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    sameUniEvents: 0,
    otherUniEvents: 0,
    myRegistrations: 0,
  });
  const [recentEvents, setRecentEvents] = useState([]);
  const [myRecentRegistrations, setMyRecentRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch events from same university
      const sameUniResponse = await eventsAPI.getSameUniversity();
      const sameUniEvents = sameUniResponse.data.success ? sameUniResponse.data.data : [];
      
      // Fetch events from other universities
      const otherUniResponse = await eventsAPI.getOtherUniversities();
      const otherUniEvents = otherUniResponse.data.success ? otherUniResponse.data.data : [];
      
      // Fetch user's registrations
      const registrationsResponse = await eventsAPI.getMyRegistrations();
      const registrations = registrationsResponse.data.success ? registrationsResponse.data.data : [];

      // Update stats
      setStats({
        sameUniEvents: sameUniEvents.length,
        otherUniEvents: otherUniEvents.length,
        myRegistrations: registrations.length,
      });

      // Set recent events (combine and limit to 6)
      const allEvents = [...sameUniEvents, ...otherUniEvents]
        .sort((a, b) => new Date(a.eventDate) - new Date(b.eventDate))
        .slice(0, 6);
      setRecentEvents(allEvents);

      // Set recent registrations (limit to 3)
      setMyRecentRegistrations(registrations.slice(0, 3));

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>Welcome back, {user?.firstName}!</h1>
          <p className="dashboard-subtitle">
            Here's what's happening at <strong>{user?.university?.name}</strong> and other universities
          </p>
        </div>

        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-number">{stats.sameUniEvents}</div>
            <div className="stat-label">Events at Your University</div>
            <Link to="/same-uni-events" className="stat-link">View All</Link>
          </div>
          
          <div className="stat-card">
            <div className="stat-number">{stats.otherUniEvents}</div>
            <div className="stat-label">Events at Other Universities</div>
            <Link to="/other-uni-events" className="stat-link">Explore</Link>
          </div>
          
          <div className="stat-card">
            <div className="stat-number">{stats.myRegistrations}</div>
            <div className="stat-label">Your Registrations</div>
            <Link to="/my-registrations" className="stat-link">Manage</Link>
          </div>
        </div>

        <div className="dashboard-content">
          <div className="dashboard-section">
            <div className="section-header">
              <h2>Upcoming Events</h2>
              <Link to="/same-uni-events" className="btn btn-outline">View All Events</Link>
            </div>
            
            {recentEvents.length > 0 ? (
              <div className="events-grid">
                {recentEvents.map(event => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onRegistrationChange={fetchDashboardData}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <p>No upcoming events available</p>
                <Link to="/other-uni-events" className="btn btn-primary">
                  Explore Other Universities
                </Link>
              </div>
            )}
          </div>

          {myRecentRegistrations.length > 0 && (
            <div className="dashboard-section">
              <div className="section-header">
                <h2>Your Recent Registrations</h2>
                <Link to="/my-registrations" className="btn btn-outline">View All</Link>
              </div>
              
              <div className="registrations-list">
                {myRecentRegistrations.map(registration => (
                  <div key={registration.id} className="registration-item">
                    <div className="registration-info">
                      <h4>{registration.event.title}</h4>
                      <p className="registration-details">
                        <span className="event-type">{registration.event.eventType}</span>
                        <span className="event-date">
                          {new Date(registration.event.eventDate).toLocaleDateString()}
                        </span>
                        <span className="event-university">
                          {registration.event.university?.name}
                        </span>
                      </p>
                    </div>
                    <div className="registration-status">
                      <span className={`status-badge ${registration.status.toLowerCase()}`}>
                        {registration.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="dashboard-actions">
            <div className="action-card">
              <h3>Quick Actions</h3>
              <div className="action-buttons">
                <Link to="/same-uni-events" className="btn btn-primary">
                  Browse My University Events
                </Link>
                <Link to="/other-uni-events" className="btn btn-secondary">
                  Explore Other Universities
                </Link>
                <Link to="/my-registrations" className="btn btn-outline">
                  Manage Registrations
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;