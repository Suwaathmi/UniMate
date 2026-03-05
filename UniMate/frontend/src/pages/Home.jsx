import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Home.css';

const Home = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="home">
      <div className="hero-section">
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">
              Welcome to <span className="brand-highlight">UniMateLK</span>
            </h1>
            <p className="hero-subtitle">
              Your gateway to university events across Sri Lanka
            </p>
            <p className="hero-description">
              Connect with events, workshops, competitions, and sports activities 
              from your university and other universities across Sri Lanka.
            </p>
            
            {isAuthenticated ? (
              <div className="hero-actions">
                <h3>Welcome back, {user?.firstName}!</h3>
                <p className="user-university">
                  <strong>{user?.university?.name}</strong>
                </p>
                <div className="action-buttons">
                  <Link to="/dashboard" className="btn btn-primary">
                    Go to Dashboard
                  </Link>
                  <Link to="/same-uni-events" className="btn btn-outline">
                    Browse Events
                  </Link>
                </div>
              </div>
            ) : (
              <div className="hero-actions">
                <Link to="/register" className="btn btn-primary">
                  Get Started
                </Link>
                <Link to="/login" className="btn btn-outline">
                  Login
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="features-section">
        <div className="container">
          <h2 className="section-title">Why Choose UniMateLK?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🎓</div>
              <h3>University Events</h3>
              <p>Access events from your own university and discover opportunities at other institutions.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🏆</div>
              <h3>Competitions</h3>
              <p>Participate in academic competitions, hackathons, and inter-university challenges.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">⚽</div>
              <h3>Sports Events</h3>
              <p>Join sports tournaments, matches, and fitness activities across universities.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🔬</div>
              <h3>Workshops</h3>
              <p>Enhance your skills through workshops, seminars, and educational programs.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🎭</div>
              <h3>Cultural Events</h3>
              <p>Experience diverse cultural programs, festivals, and artistic performances.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🤝</div>
              <h3>Networking</h3>
              <p>Connect with students from different universities and build lasting relationships.</p>
            </div>
          </div>
        </div>
      </div>

      {!isAuthenticated && (
        <div className="cta-section">
          <div className="container">
            <div className="cta-content">
              <h2>Ready to Get Started?</h2>
              <p>Join thousands of university students across Sri Lanka</p>
              <Link to="/register" className="btn btn-primary btn-large">
                Register Now
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;