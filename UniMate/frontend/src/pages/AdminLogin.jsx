import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Auth.css';

const AdminLogin = () => {
  const [formData, setFormData] = useState({
    email: 'admin@unimatelk.com',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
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

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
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
      const result = await login(formData);
      
      if (result.success) {
        // Check if user is admin
        if (result.data.role === 'ADMIN') {
          navigate('/admin/dashboard');
        } else {
          setMessage('Access denied. Admin credentials required.');
        }
      } else {
        setMessage(result.message);
      }
    } catch (error) {
      setMessage('An error occurred during login');
    } finally {
      setLoading(false);
    }
  };


//   const [username, setUsername] = useState('');
//   const [password, setPassword] = useState('');
//   const [error, setError] = useState('');
 

//   const navigate = useNavigate();

//   function handleLogin(e){
//     e.preventDefault();

//     if (username =='admin' && password == 'admin123'){
//       navigate('/admin/dashboard');  
//     }else {
//         setError('Invalid username or password');
//     }
//   }



  return (
    <div className="auth-page">
      <div className="container">
        <div className="auth-container">
          <div className="auth-card">
            <div className="auth-header">
              <h2>Admin Login</h2>
              <p>Access the UniMateLK administration panel</p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              {message && (
                <div className="alert alert-danger">
                  {message}
                </div>
              )}

              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Admin Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`form-control ${errors.email ? 'error' : ''}`}
                  placeholder="Enter admin email"
                  disabled={loading}
                />
                {errors.email && (
                  <span className="error-message">{errors.email}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`form-control ${errors.password ? 'error' : ''}`}
                  placeholder="Enter admin password"
                  disabled={loading}
                />
                {errors.password && (
                  <span className="error-message">{errors.password}</span>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary auth-submit-btn"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login as Admin'}
              </button>
            </form>

             {/* <form onSubmit={handleLogin}>
                              <div className="mb-3">
                                <label className="form-label">Username</label>
                                <input
                                  type="text"
                                  className="form-control"
                                  value={username}
                                  onChange={(e) => setUsername(e.target.value)}
                                  required
                                />
                              </div>
                              <div className="mb-3">
                                <label className="form-label">Password</label>
                                <input
                                  type="password"
                                  className="form-control"
                                  value={password}
                                  onChange={(e) => setPassword(e.target.value)}
                                  required
                                />
                              </div>
                              
                          
                              <button type="submit" className="btn btn-dark w-100">
                                Login
                              </button>
                      </form> */}
                      

            <div className="auth-footer">
              <p>
                Not an admin?{' '}
                <Link to="/login" className="auth-link">
                  Student Login
                </Link>
              </p>
              <p>
                <Link to="/" className="auth-link">
                  Back to Home
                </Link>
              </p>
            </div>
          </div>

          <div className="auth-info">
            <h3>Admin Access</h3>
            <p>
              Welcome to the UniMateLK administration panel. As an admin, you can:
            </p>
            <ul>
              <li> Create and manage events</li>
              <li> View event registrations</li>
              <li> Manage universities</li>
              <li> Monitor system statistics</li>
              <li> Oversee user activities</li>
            </ul>
            <div className="admin-credentials">
              <h4>Default Credentials:</h4>
              <p><strong>Email:</strong> admin@unimatelk.com</p>
              <p><strong>Password:</strong> password</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;