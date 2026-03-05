// // import { useState } from 'react'
// // import reactLogo from './assets/react.svg'
// // import viteLogo from '/vite.svg'
// // import './App.css'

// // function App() {
// //   const [count, setCount] = useState(0)

// //   return (
// //     <>
// //       <div>
// //         <a href="https://vite.dev" target="_blank">
// //           <img src={viteLogo} className="logo" alt="Vite logo" />
// //         </a>
// //         <a href="https://react.dev" target="_blank">
// //           <img src={reactLogo} className="logo react" alt="React logo" />
// //         </a>
// //       </div>
// //       <h1>Vite + React</h1>
// //       <div className="card">
// //         <button onClick={() => setCount((count) => count + 1)}>
// //           count is {count}
// //         </button>
// //         <p>
// //           Edit <code>src/App.jsx</code> and save to test HMR
// //         </p>
// //       </div>
// //       <p className="read-the-docs">
// //         Click on the Vite and React logos to learn more
// //       </p>
// //     </>
// //   )
// // }

// // export default App


// import React from 'react';
// import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
// import { AuthProvider } from './context/AuthContext';
// import ProtectedRoute from './components/ProtectedRoute';
// import Navbar from './components/Navbar';
// import Home from './pages/Home';
// import Login from './pages/Login';
// import Register from './pages/Register';
// import Dashboard from './pages/Dashboard';
// import SameUniEvents from './pages/SameUniEvents';
// import OtherUniEvents from './pages/OtherUniEvents';
// import MyRegistrations from './pages/MyRegistrations';
// import './styles/App.css';

// function App() {
//   return (
//     <AuthProvider>
//       <Router>
//         <div className="App">
//           <Navbar />
//           <main className="main-content">
//             <Routes>
//               <Route path="/" element={<Home />} />
//               <Route path="/login" element={<Login />} />
//               <Route path="/register" element={<Register />} />
//               <Route
//                 path="/dashboard"
//                 element={
//                   <ProtectedRoute>
//                     <Dashboard />
//                   </ProtectedRoute>
//                 }
//               />
//               <Route
//                 path="/same-uni-events"
//                 element={
//                   <ProtectedRoute>
//                     <SameUniEvents />
//                   </ProtectedRoute>
//                 }
//               />
//               <Route
//                 path="/other-uni-events"
//                 element={
//                   <ProtectedRoute>
//                     <OtherUniEvents />
//                   </ProtectedRoute>
//                 }
//               />
//               <Route
//                 path="/my-registrations"
//                 element={
//                   <ProtectedRoute>
//                     <MyRegistrations />
//                   </ProtectedRoute>
//                 }
//               />
//             </Routes>
//           </main>
//         </div>
//       </Router>
//     </AuthProvider>
//   );
// }

// export default App;
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import AdminNavbar from './components/AdminNavbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SameUniEvents from './pages/SameUniEvents';
import OtherUniEvents from './pages/OtherUniEvents';
import MyRegistrations from './pages/MyRegistrations';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard ';
import AdminEventsList from './pages/AdminEventsList';
import CreateEditEvent from './pages/CreateEditEvent';
import './styles/App.css';

// Component to conditionally render navbar based on user role
const ConditionalNavbar = () => {
  const { user } = useAuth();
  
  if (user && user.role === 'ADMIN') {
    return <AdminNavbar />;
  }
  
  return <Navbar />;
};

// Admin Route Protection Component
const AdminRoute = ({ children }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return <AdminLogin />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <ConditionalNavbar />
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Student Protected Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/same-uni-events"
                element={
                  <ProtectedRoute>
                    <SameUniEvents />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/other-uni-events"
                element={
                  <ProtectedRoute>
                    <OtherUniEvents />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-registrations"
                element={
                  <ProtectedRoute>
                    <MyRegistrations />
                  </ProtectedRoute>
                }
              />

              {/* Admin Protected Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/events"
                element={
                  <AdminRoute>
                    <AdminEventsList />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/events/create"
                element={
                  <AdminRoute>
                    <CreateEditEvent />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/events/edit/:eventId"
                element={
                  <AdminRoute>
                    <CreateEditEvent />
                  </AdminRoute>
                }
              />
              
              {/* Fallback route for unmatched admin routes */}
              <Route
                path="/admin/*"
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                }
              />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;