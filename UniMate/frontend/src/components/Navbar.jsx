// import React, { useState } from 'react';
// import { Link, useNavigate, useLocation } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';

// const Navbar = () => {
//   const { user, isAuthenticated, logout } = useAuth();
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [isMenuOpen, setIsMenuOpen] = useState(false);

//   const handleLogout = () => {
//     logout();
//     navigate('/');
//     setIsMenuOpen(false);
//   };

//   const toggleMenu = () => {
//     setIsMenuOpen(!isMenuOpen);
//   };

//   const isActivePage = (path) => {
//     return location.pathname === path;
//   };

//   return (
//     <nav className="navbar">
//       <div className="container">
//         <div className="navbar-content">
//           <Link to="/" className="navbar-brand">
//             <h2>UniMateLK</h2>
//           </Link>

//           <div className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
//             {isAuthenticated ? (
//               <>
//                 <Link
//                   to="/dashboard"
//                   className={`navbar-link ${isActivePage('/dashboard') ? 'active' : ''}`}
//                   onClick={() => setIsMenuOpen(false)}
//                 >
//                   Dashboard
//                 </Link>
//                 <Link
//                   to="/same-uni-events"
//                   className={`navbar-link ${isActivePage('/same-uni-events') ? 'active' : ''}`}
//                   onClick={() => setIsMenuOpen(false)}
//                 >
//                   My University Events
//                 </Link>
//                 <Link
//                   to="/other-uni-events"
//                   className={`navbar-link ${isActivePage('/other-uni-events') ? 'active' : ''}`}
//                   onClick={() => setIsMenuOpen(false)}
//                 >
//                   Other Universities
//                 </Link>
//                 <Link
//                   to="/my-registrations"
//                   className={`navbar-link ${isActivePage('/my-registrations') ? 'active' : ''}`}
//                   onClick={() => setIsMenuOpen(false)}
//                 >
//                   My Registrations
//                 </Link>
//                 <div className="navbar-user">
//                   <span className="user-name">
//                     {user?.firstName} {user?.lastName}
//                   </span>
//                   <span className="user-university">
//                     {user?.university?.name}
//                   </span>
//                   <button className="btn btn-outline logout-btn" onClick={handleLogout}>
//                     Logout
//                   </button>
//                 </div>
//               </>
//             ) : (
//               <>
//                 <Link
//                   to="/login"
//                   className={`navbar-link ${isActivePage('/login') ? 'active' : ''}`}
//                   onClick={() => setIsMenuOpen(false)}
//                 >
//                   Login
//                 </Link>
//                 <Link
//                   to="/register"
//                   className="btn btn-primary"
//                   onClick={() => setIsMenuOpen(false)}
//                 >
//                   Register
//                 </Link>
//               </>
//             )}
//           </div>

//           <button
//             className="navbar-toggle"
//             onClick={toggleMenu}
//             aria-label="Toggle navigation"
//           >
//             <span></span>
//             <span></span>
//             <span></span>
//           </button>
//         </div>
//       </div>
//     </nav>
//   );
// };

// export default Navbar;

import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const isActivePage = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/" className="navbar-brand">
            <h2>UniMateLK</h2>
          </Link>

          <div className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className={`navbar-link ${isActivePage('/dashboard') ? 'active' : ''}`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  to="/same-uni-events"
                  className={`navbar-link ${isActivePage('/same-uni-events') ? 'active' : ''}`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  My University Events
                </Link>
                <Link
                  to="/other-uni-events"
                  className={`navbar-link ${isActivePage('/other-uni-events') ? 'active' : ''}`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Other Universities
                </Link>
                <Link
                  to="/my-registrations"
                  className={`navbar-link ${isActivePage('/my-registrations') ? 'active' : ''}`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  My Registrations
                </Link>
                <div className="navbar-user">
                  <span className="user-name">
                    {user?.firstName} {user?.lastName}
                  </span>
                  <span className="user-university">
                    {user?.university?.name}
                  </span>
                  <button className="btn btn-outline logout-btn" onClick={handleLogout}>
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`navbar-link ${isActivePage('/login') ? 'active' : ''}`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/admin/login"
                  className={`navbar-link admin-login-link ${isActivePage('/admin/login') ? 'active' : ''}`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Admin
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            className="navbar-toggle"
            onClick={toggleMenu}
            aria-label="Toggle navigation"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;