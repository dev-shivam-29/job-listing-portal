import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/" className="navbar-logo">
            JobPortal
          </Link>
          <div className="navbar-links">
            <Link to="/jobs">Find Jobs</Link>
            {isAuthenticated && user?.userType === 'recruiter' && (
              <Link to="/dashboard">Recruiter Panel</Link>
            )}
            {isAuthenticated && (user?.userType === 'employer' || user?.userType === 'recruiter') && (
              <Link to="/jobs">Find Talent</Link>
            )}
            {isAuthenticated && (user?.userType === 'employer' || user?.userType === 'recruiter') && (
              <Link to="/jobs/create" className="btn-create-job">
                Upload Job
              </Link>
            )}
            <Link to="/">About Us</Link>
            {isAuthenticated ? (
              <>
                <Link to="/dashboard">Dashboard</Link>
                <Link to="/profile">Profile</Link>
                <span className="navbar-user">Welcome, {user?.name}</span>
                <button onClick={handleLogout} className="btn-logout">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <Link to="/register" className="btn-register">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

